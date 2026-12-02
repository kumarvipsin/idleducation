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
import { getSignedUrl, uploadFileToGCS } from '@/lib/gcs';
import { parseYouTubeUrl } from '@/lib/youtube';
import {
  cleanThumbnailUrl,
  compareNatural,
  DEFAULT_ACADEMIC_YEAR,
  ensureClassCoursesArray,
  extractOrderNumber,
  getSubjectChapterList,
  getTargetSubjectsArray,
  makeNodeId,
  normalizeClassKey,
  normalizeCourseMedium,
  normalizeLibraryClassDoc,
  normalizeLibraryText,
  setSubjectChapterList,
  slugifyLibraryNode,
  sortByOrder,
  syncClassPrimarySubjects,
} from '@/lib/course-library';
import type {
  TFreeLibraryClass,
  TFreeLibraryCourse,
  TFreeLibrarySubject,
} from '@/app/actions/types';

export type LibraryCollectionName = 'freeCourseLibrary' | 'premiumCourseLibrary';

export interface LibraryCoursePayload {
  name: string;
  academicYear?: string;
  medium?: string;
  stream?: string;
  badgeLabel?: string;
  description?: string;
  thumbnailUrl?: string;
  introVideoUrl?: string;
  introVideoTitle?: string;
  validity?: string;
  price?: number;
  originalPrice?: number;
  isFreeAccess?: boolean;
  order?: number;
  status?: 'show' | 'hide';
  targetClassId?: string;
}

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

export function stripGcsSignedQuery(raw?: string | null): string {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  if (trimmed.includes('storage.googleapis.com/')) {
    return trimmed.split('?')[0];
  }
  return trimmed;
}

export async function resolveDisplayThumbnailUrl(url?: string): Promise<string | undefined> {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  if (
    trimmed.includes('storage.googleapis.com/') &&
    !trimmed.includes('GoogleAccessId=') &&
    !trimmed.includes('Signature=') &&
    !trimmed.includes('X-Goog-Signature=')
  ) {
    try {
      return await getSignedUrl(trimmed);
    } catch {
      return trimmed;
    }
  }
  return trimmed;
}

export async function uploadLibraryCoverImage(
  folderPrefix: string,
  formData: FormData
): Promise<{ success: boolean; url?: string; previewUrl?: string; message?: string }> {
  try {
    const file = formData.get('file') as File | null;
    if (!file || file.size === 0) {
      return { success: false, message: 'Please choose an image file.' };
    }
    if (!file.type.startsWith('image/')) {
      return { success: false, message: 'Only JPG, PNG, or WebP images are supported.' };
    }
    const safeExt = (file.name.split('.').pop() || 'png').replace(/[^a-zA-Z0-9]/g, '') || 'png';
    const destination = `${folderPrefix}/covers/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${safeExt}`;
    const publicUrl = await uploadFileToGCS(file, destination);
    const previewUrl = (await resolveDisplayThumbnailUrl(publicUrl)) || publicUrl;
    return { success: true, url: publicUrl, previewUrl };
  } catch (error: any) {
    console.error('Error uploading course cover image:', error);
    return { success: false, message: error?.message || 'Failed to upload course image.' };
  }
}

export async function revalidateLibraryRoutes(routes: string[]) {
  try {
    const { revalidatePath } = await import('next/cache');
    routes.forEach((route) => revalidatePath(route));
  } catch {
    // Non-Next CLI scripts skip ISR cache revalidation
  }
}

function resolveWritableSubjects(cls: TFreeLibraryClass, courseId?: string | null) {
  if (courseId) {
    ensureClassCoursesArray(cls);
  }
  return getTargetSubjectsArray(cls, courseId);
}

function assignWritableSubjects(
  cls: TFreeLibraryClass,
  course: TFreeLibraryCourse | undefined,
  nextSubjects: TFreeLibrarySubject[]
) {
  if (course) course.subjects = nextSubjects;
  else cls.subjects = nextSubjects;
}

export async function listLibraryClasses(collectionName: LibraryCollectionName) {
  try {
    const snap = await getDocs(collection(db, collectionName));
    const classes = snap.docs
      .map((d) => normalizeLibraryClassDoc(d.id, d.data()))
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || compareNatural(a.name, b.name));

    await Promise.all(
      classes.map(async (cls) => {
        if (!Array.isArray(cls.courses)) return;
        await Promise.all(
          cls.courses.map(async (crs) => {
            if (crs.thumbnailUrl) {
              crs.thumbnailUrl = await resolveDisplayThumbnailUrl(crs.thumbnailUrl);
            }
          })
        );
      })
    );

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
    syncClassPrimarySubjects(cls);
    const payload: Record<string, any> = {
      name: cls.name,
      order: cls.order,
      subjects: cls.subjects,
      updatedAt: serverTimestamp(),
    };
    if (Array.isArray(cls.courses)) {
      payload.courses = cls.courses;
    }
    await updateDoc(docRef, payload);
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

export async function createLibraryCourseDoc(
  collectionName: LibraryCollectionName,
  routesToRevalidate: string[],
  classId: string,
  payload: LibraryCoursePayload
) {
  const name = normalizeLibraryText(payload.name);
  const academicYear = normalizeLibraryText(payload.academicYear || DEFAULT_ACADEMIC_YEAR);
  const medium = normalizeCourseMedium(payload.medium);
  const stream = normalizeLibraryText(payload.stream || '');
  const badgeLabel = normalizeLibraryText(payload.badgeLabel || '');
  const description = normalizeLibraryText(payload.description || '');
  const thumbnailUrl = cleanThumbnailUrl(stripGcsSignedQuery(payload.thumbnailUrl));
  const rawIntroVideoUrl = String(payload.introVideoUrl || '').trim();
  const introVideoTitle = normalizeLibraryText(payload.introVideoTitle || '');
  const validity = normalizeLibraryText(payload.validity || '');
  const parsedPrice =
    typeof payload.price === 'number' && Number.isFinite(payload.price) && payload.price >= 0
      ? payload.price
      : 0;
  const parsedOriginalPrice =
    typeof payload.originalPrice === 'number' &&
    Number.isFinite(payload.originalPrice) &&
    payload.originalPrice >= 0
      ? payload.originalPrice
      : 0;
  if (!name) return { success: false, message: 'Course name is required.' };
  let introVideoUrl = '';
  if (rawIntroVideoUrl) {
    const parsedIntro = parseYouTubeUrl(rawIntroVideoUrl);
    if (!parsedIntro.isValid || !parsedIntro.normalizedUrl) {
      return {
        success: false,
        message: 'Please enter a valid YouTube link for the Course Intro / Sample video.',
      };
    }
    introVideoUrl = parsedIntro.normalizedUrl;
  }

  const newCourseId = makeNodeId('crs');
  const res = await mutateCourseLibraryClass(
    collectionName,
    routesToRevalidate,
    classId,
    (cls) => {
      const courses = ensureClassCoursesArray(cls);
      const dup = courses.find(
        (c) =>
          c.name.toLowerCase() === name.toLowerCase() &&
          c.academicYear.toLowerCase() === academicYear.toLowerCase() &&
          normalizeCourseMedium(c.medium) === medium &&
          normalizeLibraryText(c.stream || '').toLowerCase() === stream.toLowerCase()
      );
      if (dup) {
        return `Course "${name} (${academicYear} · ${medium}${stream ? ` · ${stream}` : ''})" already exists in ${cls.name}.`;
      }
      const maxOrder = courses.reduce(
        (max, c) => Math.max(max, typeof c.order === 'number' ? c.order : 0),
        0
      );
      const nextOrder =
        typeof payload.order === 'number' && Number.isFinite(payload.order)
          ? payload.order
          : maxOrder + 1;

      const newCourse: TFreeLibraryCourse = {
        id: newCourseId,
        name,
        academicYear,
        medium,
        price: parsedPrice,
        originalPrice: parsedOriginalPrice,
        isFreeAccess: Boolean(payload.isFreeAccess),
        order: nextOrder,
        status: payload.status === 'hide' ? 'hide' : 'show',
        subjects: [],
      };
      if (stream) newCourse.stream = stream;
      if (badgeLabel) newCourse.badgeLabel = badgeLabel;
      if (description) newCourse.description = description;
      if (thumbnailUrl) newCourse.thumbnailUrl = thumbnailUrl;
      if (introVideoUrl) newCourse.introVideoUrl = introVideoUrl;
      if (introVideoTitle) newCourse.introVideoTitle = introVideoTitle;
      if (validity) newCourse.validity = validity;
      courses.push(newCourse);
      cls.courses = sortByOrder(courses);
    }
  );
  return res.success ? { ...res, id: newCourseId } : res;
}

export async function updateLibraryCourseDoc(
  collectionName: LibraryCollectionName,
  routesToRevalidate: string[],
  classId: string,
  courseId: string,
  payload: LibraryCoursePayload
) {
  const name = normalizeLibraryText(payload.name);
  const academicYear = normalizeLibraryText(payload.academicYear || DEFAULT_ACADEMIC_YEAR);
  const medium = normalizeCourseMedium(payload.medium);
  const stream = normalizeLibraryText(payload.stream || '');
  const badgeLabel = normalizeLibraryText(payload.badgeLabel || '');
  const description = normalizeLibraryText(payload.description || '');
  const thumbnailUrl = cleanThumbnailUrl(stripGcsSignedQuery(payload.thumbnailUrl));
  const rawIntroVideoUrl =
    payload.introVideoUrl !== undefined ? String(payload.introVideoUrl || '').trim() : undefined;
  const introVideoTitle =
    payload.introVideoTitle !== undefined
      ? normalizeLibraryText(payload.introVideoTitle || '')
      : undefined;
  const validity = normalizeLibraryText(payload.validity || '');
  if (!name) return { success: false, message: 'Course name is required.' };
  let introVideoUrl: string | undefined = rawIntroVideoUrl;
  if (rawIntroVideoUrl) {
    const parsedIntro = parseYouTubeUrl(rawIntroVideoUrl);
    if (!parsedIntro.isValid || !parsedIntro.normalizedUrl) {
      return {
        success: false,
        message: 'Please enter a valid YouTube link for the Course Intro / Sample video.',
      };
    }
    introVideoUrl = parsedIntro.normalizedUrl;
  }

  const applyUpdate = (target: TFreeLibraryCourse) => {
    target.name = name;
    target.academicYear = academicYear;
    target.medium = medium;
    if (payload.stream !== undefined) {
      if (stream) target.stream = stream;
      else delete target.stream;
    }
    if (badgeLabel) target.badgeLabel = badgeLabel;
    else delete target.badgeLabel;
    if (payload.description !== undefined) {
      if (description) target.description = description;
      else delete target.description;
    }
    if (payload.thumbnailUrl !== undefined) {
      if (thumbnailUrl) target.thumbnailUrl = thumbnailUrl;
      else delete target.thumbnailUrl;
    }
    if (payload.introVideoUrl !== undefined) {
      if (introVideoUrl) target.introVideoUrl = introVideoUrl;
      else delete target.introVideoUrl;
    }
    if (payload.introVideoTitle !== undefined) {
      if (introVideoTitle) target.introVideoTitle = introVideoTitle;
      else delete target.introVideoTitle;
    }
    if (payload.validity !== undefined) {
      if (validity) target.validity = validity;
      else delete target.validity;
    }
    if (typeof payload.price === 'number' && Number.isFinite(payload.price) && payload.price >= 0) {
      target.price = payload.price;
    }
    if (
      typeof payload.originalPrice === 'number' &&
      Number.isFinite(payload.originalPrice) &&
      payload.originalPrice >= 0
    ) {
      target.originalPrice = payload.originalPrice;
    }
    if (typeof payload.order === 'number' && Number.isFinite(payload.order)) {
      target.order = payload.order;
    }
    if (typeof payload.isFreeAccess === 'boolean') {
      target.isFreeAccess = payload.isFreeAccess;
    }
    if (payload.status === 'show' || payload.status === 'hide') {
      target.status = payload.status;
    }
  };

  if (payload.targetClassId && payload.targetClassId !== classId) {
    try {
      const srcRef = doc(db, collectionName, classId);
      const dstRef = doc(db, collectionName, payload.targetClassId);
      const [srcSnap, dstSnap] = await Promise.all([getDoc(srcRef), getDoc(dstRef)]);
      if (!srcSnap.exists() || !dstSnap.exists()) {
        return { success: false, message: 'Target class not found.' };
      }
      const srcCls = normalizeLibraryClassDoc(srcSnap.id, srcSnap.data());
      const dstCls = normalizeLibraryClassDoc(dstSnap.id, dstSnap.data());
      const srcCourses = ensureClassCoursesArray(srcCls);
      const idx = srcCourses.findIndex((c) => c.id === courseId);
      if (idx === -1) return { success: false, message: 'Course not found.' };
      const [moved] = srcCourses.splice(idx, 1);
      applyUpdate(moved);
      const dstCourses = ensureClassCoursesArray(dstCls);
      dstCourses.push(moved);
      srcCls.courses = sortByOrder(srcCourses);
      dstCls.courses = sortByOrder(dstCourses);
      syncClassPrimarySubjects(srcCls);
      syncClassPrimarySubjects(dstCls);
      await Promise.all([
        updateDoc(srcRef, {
          name: srcCls.name,
          order: srcCls.order,
          subjects: srcCls.subjects,
          courses: srcCls.courses,
          updatedAt: serverTimestamp(),
        }),
        updateDoc(dstRef, {
          name: dstCls.name,
          order: dstCls.order,
          subjects: dstCls.subjects,
          courses: dstCls.courses,
          updatedAt: serverTimestamp(),
        }),
      ]);
      await revalidateLibraryRoutes(routesToRevalidate);
      return { success: true, id: moved.id, message: `Course moved to ${dstCls.name}.` };
    } catch (error: any) {
      return { success: false, message: error?.message || 'Failed to move course.' };
    }
  }

  return mutateCourseLibraryClass(collectionName, routesToRevalidate, classId, (cls) => {
    const courses = ensureClassCoursesArray(cls);
    const target = courses.find((c) => c.id === courseId);
    if (!target) return 'Course not found.';
    applyUpdate(target);
    cls.courses = sortByOrder(courses);
  });
}

export async function toggleLibraryCourseStatusDoc(
  collectionName: LibraryCollectionName,
  routesToRevalidate: string[],
  classId: string,
  courseId: string
) {
  return mutateCourseLibraryClass(collectionName, routesToRevalidate, classId, (cls) => {
    const courses = ensureClassCoursesArray(cls);
    const target = courses.find((c) => c.id === courseId);
    if (!target) return 'Course not found.';
    target.status = target.status === 'hide' ? 'show' : 'hide';
  });
}

/** Toggles whether all lessons in a course batch are unlocked free without purchase or require payment. */
export async function toggleLibraryCourseAccessDoc(
  collectionName: LibraryCollectionName,
  routesToRevalidate: string[],
  classId: string,
  courseId: string
) {
  return mutateCourseLibraryClass(collectionName, routesToRevalidate, classId, (cls) => {
    const courses = ensureClassCoursesArray(cls);
    const target = courses.find((c) => c.id === courseId);
    if (!target) return 'Course not found.';
    target.isFreeAccess = !Boolean(target.isFreeAccess);
  });
}

export async function deleteLibraryCourseDoc(
  collectionName: LibraryCollectionName,
  routesToRevalidate: string[],
  classId: string,
  courseId: string
) {
  return mutateCourseLibraryClass(collectionName, routesToRevalidate, classId, (cls) => {
    const courses = ensureClassCoursesArray(cls);
    cls.courses = courses.filter((c) => c.id !== courseId);
  });
}

function applySubjectMetadata(
  subj: TFreeLibraryClass['subjects'][number],
  meta?: LibrarySubjectMetaPayload
) {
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
  meta?: LibrarySubjectMetaPayload,
  courseId?: string | null
) {
  const name = normalizeLibraryText(rawName);
  if (!name) return { success: false, message: 'Subject name is required.' };
  const newSubjectId = makeNodeId('sub');
  const res = await mutateCourseLibraryClass(
    collectionName,
    routesToRevalidate,
    classId,
    (cls) => {
      const { subjects, course, error } = resolveWritableSubjects(cls, courseId);
      if (error || !subjects) return error || 'Course not found.';
      if (subjects.some((s) => s.name.toLowerCase() === name.toLowerCase())) {
        return `Subject "${name}" already exists in ${course?.name || cls.name}.`;
      }
      const maxOrder = subjects.reduce(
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
      subjects.push(subj);
      assignWritableSubjects(cls, course, sortByOrder(subjects));
    }
  );
  return res.success ? { ...res, id: newSubjectId } : res;
}

export async function updateLibrarySubjectDoc(
  collectionName: LibraryCollectionName,
  routesToRevalidate: string[],
  classId: string,
  subjectId: string,
  rawName: string,
  rawOrder?: number,
  meta?: LibrarySubjectMetaPayload,
  courseId?: string | null
) {
  const name = normalizeLibraryText(rawName);
  if (!name) return { success: false, message: 'Subject name is required.' };
  return mutateCourseLibraryClass(collectionName, routesToRevalidate, classId, (cls) => {
    const { subjects, course, error } = resolveWritableSubjects(cls, courseId);
    if (error || !subjects) return error || 'Course not found.';
    const subj = subjects.find((s) => s.id === subjectId);
    if (!subj) return 'Subject not found.';
    subj.name = name;
    if (typeof rawOrder === 'number' && Number.isFinite(rawOrder)) {
      subj.order = rawOrder;
    }
    applySubjectMetadata(subj, meta);
    assignWritableSubjects(cls, course, sortByOrder(subjects));
  });
}

export async function deleteLibrarySubjectDoc(
  collectionName: LibraryCollectionName,
  routesToRevalidate: string[],
  classId: string,
  subjectId: string,
  courseId?: string | null
) {
  return mutateCourseLibraryClass(collectionName, routesToRevalidate, classId, (cls) => {
    const { subjects, course, error } = resolveWritableSubjects(cls, courseId);
    if (error || !subjects) return error || 'Course not found.';
    assignWritableSubjects(
      cls,
      course,
      subjects.filter((s) => s.id !== subjectId)
    );
  });
}

export async function createLibraryPartDoc(
  collectionName: LibraryCollectionName,
  routesToRevalidate: string[],
  classId: string,
  subjectId: string,
  rawName: string,
  courseId?: string | null
) {
  const name = normalizeLibraryText(rawName);
  if (!name) return { success: false, message: 'Part name is required.' };
  const newPartId = makeNodeId('pt');
  const res = await mutateCourseLibraryClass(
    collectionName,
    routesToRevalidate,
    classId,
    (cls) => {
      const { subjects, error } = resolveWritableSubjects(cls, courseId);
      if (error || !subjects) return error || 'Course not found.';
      const subj = subjects.find((s) => s.id === subjectId);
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
    }
  );
  return res.success ? { ...res, id: newPartId } : res;
}

export async function renameLibraryPartDoc(
  collectionName: LibraryCollectionName,
  routesToRevalidate: string[],
  classId: string,
  subjectId: string,
  partId: string,
  rawName: string,
  courseId?: string | null
) {
  const name = normalizeLibraryText(rawName);
  if (!name) return { success: false, message: 'Part name is required.' };
  return mutateCourseLibraryClass(collectionName, routesToRevalidate, classId, (cls) => {
    const { subjects, error } = resolveWritableSubjects(cls, courseId);
    if (error || !subjects) return error || 'Course not found.';
    const part = subjects.find((s) => s.id === subjectId)?.parts.find((p) => p.id === partId);
    if (!part) return 'Part not found.';
    part.name = name;
  });
}

export async function deleteLibraryPartDoc(
  collectionName: LibraryCollectionName,
  routesToRevalidate: string[],
  classId: string,
  subjectId: string,
  partId: string,
  courseId?: string | null
) {
  return mutateCourseLibraryClass(collectionName, routesToRevalidate, classId, (cls) => {
    const { subjects, error } = resolveWritableSubjects(cls, courseId);
    if (error || !subjects) return error || 'Course not found.';
    const subj = subjects.find((s) => s.id === subjectId);
    if (!subj) return 'Subject not found.';
    subj.parts = subj.parts.filter((p) => p.id !== partId).map((p, i) => ({ ...p, order: i }));
  });
}

export async function createLibraryChapterDoc(
  collectionName: LibraryCollectionName,
  routesToRevalidate: string[],
  classId: string,
  subjectId: string,
  partId: string | null,
  rawName: string,
  courseId?: string | null
) {
  const name = normalizeLibraryText(rawName);
  if (!name) return { success: false, message: 'Chapter name is required.' };
  const newChapterId = makeNodeId('ch');
  const res = await mutateCourseLibraryClass(
    collectionName,
    routesToRevalidate,
    classId,
    (cls) => {
      if (courseId) ensureClassCoursesArray(cls);
      const { container, label, error } = getSubjectChapterList(cls, subjectId, partId, courseId);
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
    }
  );
  return res.success ? { ...res, id: newChapterId } : res;
}

export async function renameLibraryChapterDoc(
  collectionName: LibraryCollectionName,
  routesToRevalidate: string[],
  classId: string,
  subjectId: string,
  partId: string | null,
  chapterId: string,
  rawName: string,
  courseId?: string | null
) {
  const name = normalizeLibraryText(rawName);
  if (!name) return { success: false, message: 'Chapter name is required.' };
  return mutateCourseLibraryClass(collectionName, routesToRevalidate, classId, (cls) => {
    if (courseId) ensureClassCoursesArray(cls);
    const { container, error } = getSubjectChapterList(cls, subjectId, partId, courseId);
    if (error || !container) return error || 'Chapter not found.';
    const ch = container.chapters.find((c) => c.id === chapterId);
    if (!ch) return 'Chapter not found.';
    ch.name = name;
  });
}

export async function toggleLibraryChapterStatusDoc(
  collectionName: LibraryCollectionName,
  routesToRevalidate: string[],
  classId: string,
  subjectId: string,
  partId: string | null,
  chapterId: string,
  courseId?: string | null
) {
  return mutateCourseLibraryClass(collectionName, routesToRevalidate, classId, (cls) => {
    if (courseId) ensureClassCoursesArray(cls);
    const { container, error } = getSubjectChapterList(cls, subjectId, partId, courseId);
    if (error || !container) return error || 'Chapter not found.';
    const ch = container.chapters.find((c) => c.id === chapterId);
    if (!ch) return 'Chapter not found.';
    ch.status = ch.status === 'hide' ? 'show' : 'hide';
  });
}

export async function deleteLibraryChapterDoc(
  collectionName: LibraryCollectionName,
  routesToRevalidate: string[],
  classId: string,
  subjectId: string,
  partId: string | null,
  chapterId: string,
  courseId?: string | null
) {
  return mutateCourseLibraryClass(collectionName, routesToRevalidate, classId, (cls) => {
    if (courseId) ensureClassCoursesArray(cls);
    const { container, error } = getSubjectChapterList(cls, subjectId, partId, courseId);
    if (error || !container) return error || 'Chapter not found.';
    const filtered = container.chapters
      .filter((ch) => ch.id !== chapterId)
      .map((ch, i) => ({ ...ch, order: i }));
    return setSubjectChapterList(cls, subjectId, partId, filtered, courseId);
  });
}

export async function upsertLibraryTopicDoc(
  collectionName: LibraryCollectionName,
  routesToRevalidate: string[],
  path: {
    classId: string;
    courseId?: string | null;
    subjectId: string;
    partId?: string | null;
    chapterId: string;
    topicId?: string;
  },
  payload: LibraryTopicPayload
) {
  const name = normalizeLibraryText(payload.name);
  const rawUrl = (payload.youtubeUrl || '').trim();
  const parsed = parseYouTubeUrl(rawUrl);

  if (!name) return { success: false, message: 'Topic name is required.' };
  if (!parsed.isValid) {
    return { success: false, message: parsed.error || 'Please paste a valid YouTube link.' };
  }

  let createdOrUpdatedTopicId = path.topicId || makeNodeId('tp');
  const res = await mutateCourseLibraryClass(
    collectionName,
    routesToRevalidate,
    path.classId,
    (cls) => {
      if (path.courseId) ensureClassCoursesArray(cls);
      const { container, error } = getSubjectChapterList(
        cls,
        path.subjectId,
        path.partId,
        path.courseId
      );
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

export async function toggleLibraryTopicFreePreviewDoc(
  collectionName: LibraryCollectionName,
  routesToRevalidate: string[],
  classId: string,
  subjectId: string,
  partId: string | null,
  chapterId: string,
  topicId: string,
  courseId?: string | null
) {
  return mutateCourseLibraryClass(collectionName, routesToRevalidate, classId, (cls) => {
    if (courseId) ensureClassCoursesArray(cls);
    const { container, error } = getSubjectChapterList(cls, subjectId, partId, courseId);
    if (error || !container) return error || 'Chapter not found.';
    const ch = container.chapters.find((c) => c.id === chapterId);
    if (!ch) return 'Chapter not found.';
    const tp = ch.topics.find((t) => t.id === topicId);
    if (!tp) return 'Topic not found.';
    tp.isFreePreview = !tp.isFreePreview;
  });
}

export async function deleteLibraryTopicDoc(
  collectionName: LibraryCollectionName,
  routesToRevalidate: string[],
  classId: string,
  subjectId: string,
  partId: string | null,
  chapterId: string,
  topicId: string,
  courseId?: string | null
) {
  return mutateCourseLibraryClass(collectionName, routesToRevalidate, classId, (cls) => {
    if (courseId) ensureClassCoursesArray(cls);
    const { container, error } = getSubjectChapterList(cls, subjectId, partId, courseId);
    if (error || !container) return error || 'Chapter not found.';
    const ch = container.chapters.find((c) => c.id === chapterId);
    if (!ch) return 'Chapter not found.';
    ch.topics = ch.topics.filter((t) => t.id !== topicId).map((t, i) => ({ ...t, order: i }));
  });
}

export async function reorderLibraryNodeDoc(
  collectionName: LibraryCollectionName,
  routesToRevalidate: string[],
  kind: 'class' | 'course' | 'subject' | 'part' | 'chapter' | 'topic',
  path: {
    classId: string;
    courseId?: string | null;
    subjectId?: string;
    partId?: string | null;
    chapterId?: string;
  },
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
    if (kind === 'course') {
      arr = ensureClassCoursesArray(cls);
    } else {
      const { subjects } = resolveWritableSubjects(cls, path.courseId);
      if (!subjects) return 'Course not found.';
      if (kind === 'subject') arr = subjects;
      else if (kind === 'part' && path.subjectId) {
        arr = subjects.find((s) => s.id === path.subjectId)?.parts;
      } else if (kind === 'chapter' && path.subjectId) {
        arr = getSubjectChapterList(cls, path.subjectId, path.partId, path.courseId).container?.chapters;
      } else if (kind === 'topic' && path.subjectId && path.chapterId) {
        arr = getSubjectChapterList(cls, path.subjectId, path.partId, path.courseId).container?.chapters.find(
          (c) => c.id === path.chapterId
        )?.topics;
      }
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
