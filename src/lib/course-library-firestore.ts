import { db } from '@/lib/firebase';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { parseYouTubeUrl } from '@/lib/youtube';
import {
  cleanThumbnailUrl,
  compareNatural,
  extractOrderNumber,
  getSubjectChapterList,
  makeNodeId,
  normalizeClassKey,
  normalizeLibraryClassDoc,
  normalizeLibraryText,
  setSubjectChapterList,
  slugifyLibraryNode,
  sortByOrder,
} from '@/lib/course-library';
import type { TFreeLibraryClass } from '@/app/actions/types';

export type LibraryCollectionName = 'freeCourseLibrary' | 'premiumCourseLibrary';

export interface LibrarySubjectMetaPayload {
  price?: number;
  originalPrice?: number;
  validity?: string;
  batchName?: string;
  medium?: string;
  description?: string;
}

export interface LibraryTopicPayload {
  name: string;
  youtubeUrl: string;
  medium?: string;
  description?: string;
  status?: 'show' | 'hide';
  isFreePreview?: boolean;
}

export async function revalidateLibraryRoutes(routes: string[]) {
  try {
    const { revalidatePath } = await import('next/cache');
    routes.forEach((route) => revalidatePath(route));
  } catch {
    // Non-Next CLI scripts skip ISR cache revalidation
  }
}

export async function listLibraryClasses(collectionName: LibraryCollectionName) {
  try {
    const snap = await getDocs(collection(db, collectionName));
    const classes = snap.docs
      .map((d) => normalizeLibraryClassDoc(d.id, d.data()))
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || compareNatural(a.name, b.name));
    return { success: true, data: classes };
  } catch (error) {
    console.error(`Error fetching ${collectionName}:`, error);
    return {
      success: false,
      message: 'Failed to load structured course library.',
      data: [] as TFreeLibraryClass[],
    };
  }
}

export async function mutateCourseLibraryClass(
  collectionName: LibraryCollectionName,
  routesToRevalidate: string[],
  classId: string,
  mutator: (cls: TFreeLibraryClass) => string | null | void
): Promise<{ success: boolean; message: string }> {
  try {
    const docRef = doc(db, collectionName, classId);
    const snap = await getDoc(docRef);
    if (!snap.exists()) {
      return { success: false, message: 'Class not found.' };
    }
    const cls = normalizeLibraryClassDoc(snap.id, snap.data());
    const errorMsg = mutator(cls);
    if (errorMsg) {
      return { success: false, message: errorMsg };
    }
    await updateDoc(docRef, {
      name: cls.name,
      order: cls.order,
      subjects: cls.subjects,
      updatedAt: serverTimestamp(),
    });
    await revalidateLibraryRoutes(routesToRevalidate);
    return { success: true, message: 'Updated successfully.' };
  } catch (error: any) {
    console.error(`Error updating ${collectionName}:`, error);
    return {
      success: false,
      message: error?.message || 'Failed to update course library.',
    };
  }
}

export async function createLibraryClassDoc(
  collectionName: LibraryCollectionName,
  routesToRevalidate: string[],
  rawName: string
) {
  const name = normalizeLibraryText(rawName);
  if (name.length < 2) return { success: false, message: 'Class name is required.' };
  try {
    const existing = await getDocs(collection(db, collectionName));
    const dup = existing.docs.find(
      (d) => normalizeClassKey(d.data()?.name || d.id) === normalizeClassKey(name)
    );
    if (dup) return { success: false, message: `"${name}" already exists.` };

    const id = slugifyLibraryNode(name);
    const targetRef = doc(db, collectionName, id);
    const snap = await getDoc(targetRef);
    const finalId = snap.exists() ? makeNodeId('cls') : id;

    await setDoc(doc(db, collectionName, finalId), {
      name,
      order: extractOrderNumber(name, existing.docs.length + 1),
      subjects: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await revalidateLibraryRoutes(routesToRevalidate);
    return { success: true, id: finalId, message: `Class "${name}" created.` };
  } catch (error: any) {
    return { success: false, message: error?.message || 'Failed to create class.' };
  }
}

export async function deleteLibraryClassDoc(
  collectionName: LibraryCollectionName,
  routesToRevalidate: string[],
  classId: string
) {
  try {
    await deleteDoc(doc(db, collectionName, classId));
    await revalidateLibraryRoutes(routesToRevalidate);
    return { success: true, message: 'Class deleted.' };
  } catch (error: any) {
    return { success: false, message: error?.message || 'Failed to delete class.' };
  }
}

function applySubjectMetadata(subj: TFreeLibraryClass['subjects'][number], meta?: LibrarySubjectMetaPayload) {
  if (!meta) return;
  if (typeof meta.price === 'number' && Number.isFinite(meta.price) && meta.price >= 0) {
    subj.price = Math.round(meta.price);
  }
  if (
    typeof meta.originalPrice === 'number' &&
    Number.isFinite(meta.originalPrice) &&
    meta.originalPrice >= 0
  ) {
    subj.originalPrice = Math.round(meta.originalPrice);
  }
  if (typeof meta.validity === 'string') {
    const val = normalizeLibraryText(meta.validity);
    if (val) subj.validity = val;
    else delete subj.validity;
  }
  if (typeof meta.batchName === 'string') {
    const b = normalizeLibraryText(meta.batchName);
    if (b) subj.batchName = b;
    else delete subj.batchName;
  }
  if (typeof meta.medium === 'string') {
    const m = normalizeLibraryText(meta.medium);
    if (m) subj.medium = m;
    else delete subj.medium;
  }
  if (typeof meta.description === 'string') {
    const d = normalizeLibraryText(meta.description);
    if (d) subj.description = d;
    else delete subj.description;
  }
}

export async function createLibrarySubjectDoc(
  collectionName: LibraryCollectionName,
  routesToRevalidate: string[],
  classId: string,
  rawName: string,
  rawOrder?: number,
  meta?: LibrarySubjectMetaPayload
) {
  const name = normalizeLibraryText(rawName);
  if (!name) return { success: false, message: 'Subject name is required.' };
  const newSubjectId = makeNodeId('sub');
  const res = await mutateCourseLibraryClass(collectionName, routesToRevalidate, classId, (cls) => {
    if (cls.subjects.some((s) => s.name.toLowerCase() === name.toLowerCase())) {
      return `Subject "${name}" already exists in ${cls.name}.`;
    }
    const maxOrder = cls.subjects.reduce(
      (max, s) => Math.max(max, typeof s.order === 'number' ? s.order : 0),
      0
    );
    const nextOrder =
      typeof rawOrder === 'number' && Number.isFinite(rawOrder) ? rawOrder : maxOrder + 1;
    const subj: TFreeLibraryClass['subjects'][number] = {
      id: newSubjectId,
      name,
      order: nextOrder,
      parts: [],
      chapters: [],
    };
    applySubjectMetadata(subj, meta);
    cls.subjects.push(subj);
    cls.subjects = sortByOrder(cls.subjects);
  });
  return res.success ? { ...res, id: newSubjectId } : res;
}

export async function updateLibrarySubjectDoc(
  collectionName: LibraryCollectionName,
  routesToRevalidate: string[],
  classId: string,
  subjectId: string,
  rawName: string,
  rawOrder?: number,
  meta?: LibrarySubjectMetaPayload
) {
  const name = normalizeLibraryText(rawName);
  if (!name) return { success: false, message: 'Subject name is required.' };
  return mutateCourseLibraryClass(collectionName, routesToRevalidate, classId, (cls) => {
    const subj = cls.subjects.find((s) => s.id === subjectId);
    if (!subj) return 'Subject not found.';
    subj.name = name;
    if (typeof rawOrder === 'number' && Number.isFinite(rawOrder)) {
      subj.order = rawOrder;
    }
    applySubjectMetadata(subj, meta);
    cls.subjects = sortByOrder(cls.subjects);
  });
}

export async function createLibraryPartDoc(
  collectionName: LibraryCollectionName,
  routesToRevalidate: string[],
  classId: string,
  subjectId: string,
  rawName: string
) {
  const name = normalizeLibraryText(rawName);
  if (!name) return { success: false, message: 'Part name is required.' };
  const newPartId = makeNodeId('pt');
  const res = await mutateCourseLibraryClass(collectionName, routesToRevalidate, classId, (cls) => {
    const subj = cls.subjects.find((s) => s.id === subjectId);
    if (!subj) return 'Subject not found.';
    if (subj.parts.some((p) => p.name.toLowerCase() === name.toLowerCase())) {
      return `Part "${name}" already exists.`;
    }
    subj.parts.push({
      id: newPartId,
      name,
      order: subj.parts.length,
      chapters: [],
    });
  });
  return res.success ? { ...res, id: newPartId } : res;
}

export async function createLibraryChapterDoc(
  collectionName: LibraryCollectionName,
  routesToRevalidate: string[],
  classId: string,
  subjectId: string,
  partId: string | null,
  rawName: string
) {
  const name = normalizeLibraryText(rawName);
  if (!name) return { success: false, message: 'Chapter name is required.' };
  const newChapterId = makeNodeId('ch');
  const res = await mutateCourseLibraryClass(collectionName, routesToRevalidate, classId, (cls) => {
    const { container, label, error } = getSubjectChapterList(cls, subjectId, partId);
    if (error || !container) return error || 'Target container not found.';
    if (container.chapters.some((ch) => ch.name.toLowerCase() === name.toLowerCase())) {
      return `Chapter "${name}" already exists in ${label}.`;
    }
    container.chapters.push({
      id: newChapterId,
      name,
      order: container.chapters.length,
      status: 'show',
      topics: [],
    });
  });
  return res.success ? { ...res, id: newChapterId } : res;
}

export async function upsertLibraryTopicDoc(
  collectionName: LibraryCollectionName,
  routesToRevalidate: string[],
  path: { classId: string; subjectId: string; partId?: string | null; chapterId: string; topicId?: string },
  payload: LibraryTopicPayload
) {
  const name = normalizeLibraryText(payload.name);
  const rawUrl = (payload.youtubeUrl || '').trim();
  const parsed = parseYouTubeUrl(rawUrl);

  if (!name) return { success: false, message: 'Topic name is required.' };
  if (!parsed.isValid) return { success: false, message: parsed.error || 'Please paste a valid YouTube link.' };

  let createdOrUpdatedTopicId = path.topicId || makeNodeId('tp');
  const res = await mutateCourseLibraryClass(
    collectionName,
    routesToRevalidate,
    path.classId,
    (cls) => {
      const { container, error } = getSubjectChapterList(cls, path.subjectId, path.partId);
      if (error || !container) return error || 'Chapter not found.';
      const ch = container.chapters.find((c) => c.id === path.chapterId);
      if (!ch) return 'Chapter not found.';

      const nextTopicData = {
        name,
        youtubeUrl: parsed.normalizedUrl || rawUrl,
        youtubeType: parsed.type === 'playlist' ? ('playlist' as const) : ('video' as const),
        youtubeVideoId: parsed.videoId || '',
        youtubePlaylistId: parsed.playlistId || '',
        thumbnailUrl: cleanThumbnailUrl(parsed.thumbnailUrl) || '',
        medium: normalizeLibraryText(payload.medium || 'Hindi / English'),
        description: normalizeLibraryText(payload.description || ''),
        status: payload.status || ('show' as const),
        ...(typeof payload.isFreePreview === 'boolean'
          ? { isFreePreview: payload.isFreePreview }
          : {}),
      };

      if (path.topicId) {
        const idx = ch.topics.findIndex((t) => t.id === path.topicId);
        if (idx === -1) return 'Topic not found.';
        ch.topics[idx] = { ...ch.topics[idx], ...nextTopicData };
        createdOrUpdatedTopicId = ch.topics[idx].id;
      } else {
        ch.topics.push({
          id: createdOrUpdatedTopicId,
          order: ch.topics.length,
          ...nextTopicData,
        });
      }
    }
  );
  return res.success ? { ...res, id: createdOrUpdatedTopicId } : res;
}

export async function reorderLibraryNodeDoc(
  collectionName: LibraryCollectionName,
  routesToRevalidate: string[],
  kind: 'class' | 'subject' | 'part' | 'chapter' | 'topic',
  path: { classId: string; subjectId?: string; partId?: string | null; chapterId?: string },
  itemId: string,
  direction: 'up' | 'down'
) {
  if (kind === 'class') {
    const res = await listLibraryClasses(collectionName);
    if (!res.success || !res.data) return { success: false, message: 'Failed to reorder classes.' };
    const list = res.data;
    const idx = list.findIndex((c) => c.id === itemId);
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (idx < 0 || swapIdx < 0 || swapIdx >= list.length) {
      return { success: false, message: 'Cannot move further.' };
    }
    const [moved] = list.splice(idx, 1);
    list.splice(swapIdx, 0, moved);
    await Promise.all(
      list.map((c, order) =>
        updateDoc(doc(db, collectionName, c.id), { order, updatedAt: serverTimestamp() })
      )
    );
    await revalidateLibraryRoutes(routesToRevalidate);
    return { success: true, message: 'Reordered.' };
  }

  return mutateCourseLibraryClass(collectionName, routesToRevalidate, path.classId, (cls) => {
    let arr: { id: string; order: number }[] | undefined;
    if (kind === 'subject') arr = cls.subjects;
    else if (kind === 'part' && path.subjectId) {
      arr = cls.subjects.find((s) => s.id === path.subjectId)?.parts;
    } else if (kind === 'chapter' && path.subjectId) {
      arr = getSubjectChapterList(cls, path.subjectId, path.partId).container?.chapters;
    } else if (kind === 'topic' && path.subjectId && path.chapterId) {
      arr = getSubjectChapterList(cls, path.subjectId, path.partId).container?.chapters.find(
        (c) => c.id === path.chapterId
      )?.topics;
    }
    if (!arr) return 'Item list not found.';
    const idx = arr.findIndex((x) => x.id === itemId);
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (idx < 0 || swapIdx < 0 || swapIdx >= arr.length) return 'Cannot move further.';
    const tmp = arr[idx];
    const tmpOrder = tmp.order;
    const swapOrder = arr[swapIdx].order;
    arr[idx] = arr[swapIdx];
    arr[swapIdx] = tmp;
    if (tmpOrder !== swapOrder) {
      arr[idx].order = tmpOrder;
      arr[swapIdx].order = swapOrder;
    } else {
      arr.forEach((x, i) => {
        x.order = i + 1;
      });
    }
  });
}

export async function deleteLibraryChapterDoc(
  collectionName: LibraryCollectionName,
  routesToRevalidate: string[],
  classId: string,
  subjectId: string,
  partId: string | null,
  chapterId: string
) {
  return mutateCourseLibraryClass(collectionName, routesToRevalidate, classId, (cls) => {
    const { container, error } = getSubjectChapterList(cls, subjectId, partId);
    if (error || !container) return error || 'Chapter not found.';
    const filtered = container.chapters
      .filter((ch) => ch.id !== chapterId)
      .map((ch, i) => ({ ...ch, order: i }));
    return setSubjectChapterList(cls, subjectId, partId, filtered);
  });
}
