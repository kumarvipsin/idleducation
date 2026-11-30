'use server';
/**
 * @fileOverview Server actions for managing free courses and YouTube educational library.
 */
import { db } from "@/lib/firebase";
import {
  collection,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  getDocs,
  query,
  orderBy,
  getDoc,
} from "firebase/firestore";
import { uploadFileToGCS, getSignedUrl } from '@/lib/gcs';
import { serializeFirestoreData } from './utils';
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
  normalizeLibraryText as normalizeText,
  setSubjectChapterList,
  sortByOrder,
  syncClassPrimarySubjects,
} from '@/lib/course-library';
import type {
  TFreeCourse,
  TFreeLibraryClass,
  TFreeLibraryCourse,
  TFreeLibrarySubject,
  TFreeLibraryPart,
  TFreeLibraryChapter,
  TFreeLibraryTopic,
} from './types';

// Helper to generate URL-safe slugs
function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '') || 'course';
}

/**
 * Normalizes course data ensuring YouTube metadata and backward-compatible fields are present.
 */
function normalizeCourseRecord(id: string, data: any): TFreeCourse {
  const serialized = serializeFirestoreData(data);
  const ytResult = serialized.youtubeUrl ? parseYouTubeUrl(serialized.youtubeUrl) : null;

  const fallbackThumbnail = ytResult?.thumbnailUrl ||
    (serialized.coverImageUrl ? serialized.coverImageUrl : undefined);

  return {
    id,
    title: serialized.title || '',
    slug: serialized.slug || slugify(serialized.title || id),
    class: serialized.class || 'Class 9',
    board: serialized.board || 'CBSE',
    subject: serialized.subject || 'General',
    chapter: serialized.chapter || (serialized.chapters?.[0]?.name ?? ''),
    category: serialized.category || 'Free Course',
    medium: serialized.medium || 'English / Hindi',
    batchName: serialized.batchName || 'Free YouTube Batch',
    validity: serialized.validity || 'Lifetime',
    price: typeof serialized.price === 'number' ? serialized.price : 0,
    originalPrice: typeof serialized.originalPrice === 'number' ? serialized.originalPrice : 0,
    description: serialized.description || '',
    shortDescription: serialized.shortDescription || serialized.description || '',
    youtubeUrl: serialized.youtubeUrl || '',
    youtubeType: serialized.youtubeType || ytResult?.type || 'video',
    youtubeVideoId: serialized.youtubeVideoId || ytResult?.videoId || '',
    youtubePlaylistId: serialized.youtubePlaylistId || ytResult?.playlistId || '',
    thumbnailUrl: serialized.thumbnailUrl || fallbackThumbnail || '',
    coverImageUrl: serialized.coverImageUrl || fallbackThumbnail || '',
    status: serialized.status || (serialized.publishStatus === 'published' ? 'active' : 'active'),
    publishStatus: serialized.publishStatus || (serialized.status === 'inactive' ? 'unpublished' : 'published'),
    displayOrder: typeof serialized.displayOrder === 'number' ? serialized.displayOrder : 0,
    isFeatured: Boolean(serialized.isFeatured),
    publishedAt: serialized.publishedAt || serialized.createdAt || '',
    chapters: Array.isArray(serialized.chapters) ? serialized.chapters : [],
    createdAt: serialized.createdAt || '',
    updatedAt: serialized.updatedAt || '',
  };
}

/**
 * Fetches free courses for the student public UI.
 * Returns only published, active content ordered by displayOrder (asc) then createdAt (desc).
 */
export async function getFreeCourses() {
  try {
    const coursesQuery = query(collection(db, "freeCourses"), orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(coursesQuery);
    
    const allCourses = querySnapshot.docs.map(doc => normalizeCourseRecord(doc.id, doc.data()));

    // Filter for publicly visible courses
    const visibleCourses = allCourses.filter(course => {
      const isArchived = course.publishStatus === 'archived';
      const isDraft = course.publishStatus === 'draft';
      const isUnpublished = course.publishStatus === 'unpublished';
      const isInactive = course.status === 'inactive';
      return !isArchived && !isDraft && !isUnpublished && !isInactive;
    });

    // Sort by displayOrder ascending, then createdAt descending
    visibleCourses.sort((a, b) => {
      const orderDiff = (a.displayOrder ?? 0) - (b.displayOrder ?? 0);
      if (orderDiff !== 0) return orderDiff;
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    });

    return { success: true, data: visibleCourses };
  } catch (error) {
    console.error("Error fetching free courses:", error);
    return { success: false, message: "Failed to fetch free courses." };
  }
}

/**
 * Fetches all courses for the Admin panel (including drafts, unpublished, and archived).
 */
export async function getAdminFreeCourses() {
  try {
    const coursesQuery = query(collection(db, "freeCourses"), orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(coursesQuery);
    
    const courses = querySnapshot.docs.map(doc => normalizeCourseRecord(doc.id, doc.data()));

    courses.sort((a, b) => {
      const orderDiff = (a.displayOrder ?? 0) - (b.displayOrder ?? 0);
      if (orderDiff !== 0) return orderDiff;
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    });

    return { success: true, data: courses };
  } catch (error) {
    console.error("Error fetching admin free courses:", error);
    return { success: false, message: "Failed to fetch free courses." };
  }
}

/**
 * Fetches a single free course by ID.
 */
export async function getFreeCourseById(id: string) {
  try {
    const docRef = doc(db, "freeCourses", id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { success: true, data: normalizeCourseRecord(docSnap.id, docSnap.data()) };
    } else {
      return { success: false, message: "Course not found." };
    }
  } catch (error) {
    console.error("Error fetching free course:", error);
    return { success: false, message: "Failed to fetch course details." };
  }
}

/**
 * Adds a new free course to Firestore with automatic YouTube parsing and thumbnail handling.
 */
export async function addFreeCourse(formData: FormData) {
  const rawData = Object.fromEntries(formData.entries());
  const coverImageFile = rawData.coverImage as File | null;

  const youtubeUrl = (rawData.youtubeUrl as string)?.trim() || '';
  const ytParsed = youtubeUrl ? parseYouTubeUrl(youtubeUrl) : null;

  const title = (rawData.title as string)?.trim() || '';
  const slug = rawData.slug ? String(rawData.slug).trim() : slugify(title);

  const courseData: any = {
    title,
    slug,
    class: (rawData.class as string)?.trim() || 'Class 9',
    board: (rawData.board as string)?.trim() || 'CBSE',
    subject: (rawData.subject as string)?.trim() || 'General',
    chapter: (rawData.chapter as string)?.trim() || '',
    category: (rawData.category as string)?.trim() || 'Free Course',
    medium: (rawData.medium as string)?.trim() || 'Hindi / English',
    batchName: (rawData.batchName as string)?.trim() || 'Free YouTube Batch',
    validity: (rawData.validity as string)?.trim() || 'Lifetime',
    price: 0,
    originalPrice: parseFloat(rawData.originalPrice as string) || 0,
    description: (rawData.description as string)?.trim() || '',
    shortDescription: (rawData.shortDescription as string)?.trim() || (rawData.description as string)?.trim() || '',
    youtubeUrl: ytParsed?.normalizedUrl || youtubeUrl,
    youtubeType: (rawData.youtubeType as string) || ytParsed?.type || 'video',
    youtubeVideoId: ytParsed?.videoId || '',
    youtubePlaylistId: ytParsed?.playlistId || '',
    thumbnailUrl: (rawData.thumbnailUrl as string) || ytParsed?.thumbnailUrl || '',
    status: (rawData.status as 'active' | 'inactive') || (rawData.publishStatus === 'draft' ? 'inactive' : 'active'),
    publishStatus: (rawData.publishStatus as 'published' | 'draft' | 'unpublished' | 'archived') || 'published',
    displayOrder: parseInt(rawData.displayOrder as string, 10) || 0,
    isFeatured: rawData.isFeatured === 'true' || rawData.isFeatured === true,
    chapters: [],
    publishedAt: rawData.publishStatus === 'draft' ? null : new Date().toISOString(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    if (coverImageFile && coverImageFile.size > 0) {
      const destination = `free-courses/${Date.now()}-${coverImageFile.name}`;
      courseData.coverImageUrl = await uploadFileToGCS(coverImageFile, destination);
      if (!courseData.thumbnailUrl) {
        courseData.thumbnailUrl = courseData.coverImageUrl;
      }
    } else if (courseData.thumbnailUrl) {
      courseData.coverImageUrl = courseData.thumbnailUrl;
    }

    // Parse chapters and videos if provided
    const chapterEntries: { [key: number]: { name?: string; videos: { [key: number]: { title?: string; youtubeLink?: string } } } } = {};
    for (const [key, value] of formData.entries()) {
      const chapterMatch = key.match(/^chapters\[(\d+)\]\.name$/);
      if (chapterMatch) {
        const index = parseInt(chapterMatch[1], 10);
        if (!chapterEntries[index]) chapterEntries[index] = { videos: {} };
        chapterEntries[index].name = value as string;
      }

      const videoMatch = key.match(/^chapters\[(\d+)\]\.videos\[(\d+)\]\.(title|youtubeLink)$/);
      if (videoMatch) {
        const chapIndex = parseInt(videoMatch[1], 10);
        const videoIndex = parseInt(videoMatch[2], 10);
        const field = videoMatch[3];
        if (!chapterEntries[chapIndex]) chapterEntries[chapIndex] = { videos: {} };
        if (!chapterEntries[chapIndex].videos[videoIndex]) chapterEntries[chapIndex].videos[videoIndex] = {};
        chapterEntries[chapIndex].videos[videoIndex][field as 'title' | 'youtubeLink'] = value as string;
      }
    }

    for (const index in chapterEntries) {
      const chapterEntry = chapterEntries[index];
      if (!chapterEntry.name) continue;

      const videos = [];
      for (const videoIndex in chapterEntry.videos) {
        const videoEntry = chapterEntry.videos[videoIndex];
        if (videoEntry.title && videoEntry.youtubeLink) {
          videos.push({
            title: videoEntry.title,
            youtubeLink: videoEntry.youtubeLink,
            order: parseInt(videoIndex, 10),
          });
        }
      }
      courseData.chapters.push({ name: chapterEntry.name, videos, status: 'show' });
    }

    await addDoc(collection(db, "freeCourses"), courseData);

    const { revalidatePath } = await import('next/cache');
    revalidatePath('/free-courses');
    revalidatePath('/admin/free-courses');

    return { success: true, message: "Free course published successfully." };
  } catch (error: any) {
    console.error("Error adding free course:", error);
    return { success: false, message: `Failed to add free course: ${error.message}` };
  }
}

/**
 * Updates an existing free course in Firestore.
 */
export async function editFreeCourse(id: string, formData: FormData) {
  const rawData = Object.fromEntries(formData.entries());
  const coverImageFile = rawData.coverImage as File | null;

  const youtubeUrl = (rawData.youtubeUrl as string)?.trim() || '';
  const ytParsed = youtubeUrl ? parseYouTubeUrl(youtubeUrl) : null;

  const title = (rawData.title as string)?.trim() || '';
  const slug = rawData.slug ? String(rawData.slug).trim() : slugify(title);

  const courseData: any = {
    title,
    slug,
    class: (rawData.class as string)?.trim() || 'Class 9',
    board: (rawData.board as string)?.trim() || 'CBSE',
    subject: (rawData.subject as string)?.trim() || 'General',
    chapter: (rawData.chapter as string)?.trim() || '',
    category: (rawData.category as string)?.trim() || 'Free Course',
    medium: (rawData.medium as string)?.trim() || 'Hindi / English',
    batchName: (rawData.batchName as string)?.trim() || 'Free YouTube Batch',
    validity: (rawData.validity as string)?.trim() || 'Lifetime',
    price: 0,
    originalPrice: parseFloat(rawData.originalPrice as string) || 0,
    description: (rawData.description as string)?.trim() || '',
    shortDescription: (rawData.shortDescription as string)?.trim() || (rawData.description as string)?.trim() || '',
    youtubeUrl: ytParsed?.normalizedUrl || youtubeUrl,
    youtubeType: (rawData.youtubeType as string) || ytParsed?.type || 'video',
    youtubeVideoId: ytParsed?.videoId || '',
    youtubePlaylistId: ytParsed?.playlistId || '',
    status: (rawData.status as 'active' | 'inactive') || (rawData.publishStatus === 'draft' ? 'inactive' : 'active'),
    publishStatus: (rawData.publishStatus as 'published' | 'draft' | 'unpublished' | 'archived') || 'published',
    displayOrder: parseInt(rawData.displayOrder as string, 10) || 0,
    isFeatured: rawData.isFeatured === 'true' || rawData.isFeatured === true,
    chapters: [],
    updatedAt: serverTimestamp(),
  };

  if (rawData.thumbnailUrl) {
    courseData.thumbnailUrl = rawData.thumbnailUrl;
  } else if (ytParsed?.thumbnailUrl) {
    courseData.thumbnailUrl = ytParsed.thumbnailUrl;
  }

  try {
    if (coverImageFile && coverImageFile.size > 0) {
      const destination = `free-courses/${id}/${coverImageFile.name}`;
      courseData.coverImageUrl = await uploadFileToGCS(coverImageFile, destination);
      courseData.thumbnailUrl = courseData.coverImageUrl;
    } else if (rawData.existingCoverImageUrl) {
      courseData.coverImageUrl = rawData.existingCoverImageUrl as string;
    } else if (courseData.thumbnailUrl) {
      courseData.coverImageUrl = courseData.thumbnailUrl;
    }

    // Parse chapters and videos
    const chapterEntries: { [key: number]: { name?: string; videos: { [key: number]: { title?: string; youtubeLink?: string } } } } = {};
    for (const [key, value] of formData.entries()) {
      const chapterMatch = key.match(/^chapters\[(\d+)\]\.name$/);
      if (chapterMatch) {
        const index = parseInt(chapterMatch[1], 10);
        if (!chapterEntries[index]) chapterEntries[index] = { videos: {} };
        chapterEntries[index].name = value as string;
      }

      const videoMatch = key.match(/^chapters\[(\d+)\]\.videos\[(\d+)\]\.(title|youtubeLink)$/);
      if (videoMatch) {
        const chapIndex = parseInt(videoMatch[1], 10);
        const videoIndex = parseInt(videoMatch[2], 10);
        const field = videoMatch[3];
        if (!chapterEntries[chapIndex]) chapterEntries[chapIndex] = { videos: {} };
        if (!chapterEntries[chapIndex].videos[videoIndex]) chapterEntries[chapIndex].videos[videoIndex] = {};
        chapterEntries[chapIndex].videos[videoIndex][field as 'title' | 'youtubeLink'] = value as string;
      }
    }

    for (const index in chapterEntries) {
      const chapterEntry = chapterEntries[index];
      if (!chapterEntry.name) continue;

      const videos = [];
      for (const videoIndex in chapterEntry.videos) {
        const videoEntry = chapterEntry.videos[videoIndex];
        if (videoEntry.title && videoEntry.youtubeLink) {
          videos.push({
            title: videoEntry.title,
            youtubeLink: videoEntry.youtubeLink,
            order: parseInt(videoIndex, 10),
          });
        }
      }
      courseData.chapters.push({ name: chapterEntry.name, videos, status: 'show' });
    }

    const docRef = doc(db, "freeCourses", id);
    await updateDoc(docRef, courseData);

    const { revalidatePath } = await import('next/cache');
    revalidatePath('/free-courses');
    revalidatePath('/admin/free-courses');

    return { success: true, message: "Free course updated successfully." };
  } catch (error: any) {
    console.error("Error updating free course:", error);
    return { success: false, message: `Failed to update free course: ${error.message}` };
  }
}

/**
 * Toggles a course's publish status between 'published' and 'unpublished'.
 */
export async function togglePublishStatus(id: string, currentStatus: string) {
  try {
    const nextStatus = currentStatus === 'published' ? 'unpublished' : 'published';
    const nextActive = nextStatus === 'published' ? 'active' : 'inactive';

    const docRef = doc(db, "freeCourses", id);
    await updateDoc(docRef, {
      publishStatus: nextStatus,
      status: nextActive,
      updatedAt: serverTimestamp(),
    });

    const { revalidatePath } = await import('next/cache');
    revalidatePath('/free-courses');
    revalidatePath('/admin/free-courses');

    return { success: true, message: `Course ${nextStatus === 'published' ? 'published' : 'unpublished'} successfully.` };
  } catch (error: any) {
    console.error("Error toggling publish status:", error);
    return { success: false, message: `Failed to update status: ${error.message}` };
  }
}

/**
 * Deletes or archives a free course from Firestore.
 */
export async function deleteFreeCourse(id: string) {
  try {
    const docRef = doc(db, "freeCourses", id);
    await deleteDoc(docRef);

    const { revalidatePath } = await import('next/cache');
    revalidatePath('/free-courses');
    revalidatePath('/admin/free-courses');

    return { success: true, message: "Free course removed successfully." };
  } catch (error: any) {
    console.error("Error deleting free course:", error);
    return { success: false, message: `Failed to delete free course: ${error.message}` };
  }
}

// ============================================================================
// STRUCTURED FREE COURSE LIBRARY (Class -> Course -> Subject -> Part -> Chapter -> Topic)
// ============================================================================

const LIBRARY_COLLECTION = 'freeCourseLibrary';

function getSubjectPriority(subjectName: string = ''): number {
  const s = subjectName.toLowerCase();
  if (s.includes('math')) return 1;
  if (s.includes('sci') || s.includes('phy') || s.includes('chem') || s.includes('bio')) return 2;
  if (s.includes('eng')) return 3;
  if (s.includes('soc') || s.includes('sst') || s.includes('hist') || s.includes('geo') || s.includes('civic') || s.includes('polit') || s.includes('eco')) return 4;
  return 50;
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

async function revalidateFreeCourseRoutes() {
  try {
    const { revalidatePath } = await import('next/cache');
    revalidatePath('/free-courses');
    revalidatePath('/admin/free-courses');
  } catch {
    // Non-Next CLI scripts skip ISR cache revalidation
  }
}

async function mutateLibraryClass(
  classId: string,
  mutator: (cls: TFreeLibraryClass) => string | null | void
): Promise<{ success: boolean; message: string }> {
  try {
    const docRef = doc(db, LIBRARY_COLLECTION, classId);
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
    await revalidateFreeCourseRoutes();
    return { success: true, message: 'Updated successfully.' };
  } catch (error: any) {
    console.error('Error updating free course library:', error);
    return { success: false, message: error?.message || 'Failed to update free course library.' };
  }
}

function buildLegacyClassGroups(
  legacyCourses: TFreeCourse[],
  skipClassKeys: Set<string>
): TFreeLibraryClass[] {
  const byClass = new Map<string, TFreeCourse[]>();

  legacyCourses.forEach((c) => {
    const className = normalizeText(c.class || 'Class 9');
    if (skipClassKeys.has(normalizeClassKey(className))) return;
    if (!byClass.has(className)) byClass.set(className, []);
    byClass.get(className)!.push(c);
  });

  const result: TFreeLibraryClass[] = [];

  Array.from(byClass.entries())
    .sort(([a], [b]) => extractOrderNumber(a) - extractOrderNumber(b) || compareNatural(a, b))
    .forEach(([className, items]) => {
      const bySubject = new Map<string, TFreeCourse[]>();
      items.forEach((c) => {
        const subjName = normalizeText(c.subject || 'General Studies');
        if (!bySubject.has(subjName)) bySubject.set(subjName, []);
        bySubject.get(subjName)!.push(c);
      });

      const subjects: TFreeLibrarySubject[] = Array.from(bySubject.entries())
        .sort(([a], [b]) => getSubjectPriority(a) - getSubjectPriority(b) || compareNatural(a, b))
        .map(([subjName, subjItems], sIdx) => {
          const byChapter = new Map<string, TFreeLibraryTopic[]>();
          subjItems.forEach((c) => {
            const visibleNested = (c.chapters || []).filter(
              (ch) => ch.status !== 'hide' && Array.isArray(ch.videos) && ch.videos.length > 0
            );
            if (visibleNested.length > 0) {
              visibleNested.forEach((ch) => {
                const chapName = normalizeText(ch.name || c.chapter || c.title || 'Chapter 1');
                if (!byChapter.has(chapName)) byChapter.set(chapName, []);
                ch.videos.forEach((v, vIdx) => {
                  const parsed = parseYouTubeUrl(v.youtubeLink || '');
                  byChapter.get(chapName)!.push({
                    id: `${c.id}__${vIdx}`,
                    name: normalizeText(v.title || c.title),
                    youtubeUrl: v.youtubeLink || c.youtubeUrl || '',
                    youtubeType: parsed.type === 'playlist' ? 'playlist' : 'video',
                    youtubeVideoId: parsed.videoId || '',
                    youtubePlaylistId: parsed.playlistId || '',
                    thumbnailUrl: cleanThumbnailUrl(parsed.thumbnailUrl || c.thumbnailUrl || c.coverImageUrl) || '',
                    description: normalizeText(v.description || c.shortDescription || c.description || ''),
                    medium: normalizeText(c.medium || 'Hindi / English'),
                    order: v.order ?? vIdx,
                    status: 'show',
                  });
                });
              });
            } else {
              const chapName = normalizeText(c.chapter || c.title || 'Chapter 1');
              if (!byChapter.has(chapName)) byChapter.set(chapName, []);
              const parsed = parseYouTubeUrl(c.youtubeUrl || '');
              byChapter.get(chapName)!.push({
                id: c.id,
                name: normalizeText(c.title),
                youtubeUrl: c.youtubeUrl || '',
                youtubeType: c.youtubeType === 'playlist' || parsed.type === 'playlist' ? 'playlist' : 'video',
                youtubeVideoId: c.youtubeVideoId || parsed.videoId || '',
                youtubePlaylistId: c.youtubePlaylistId || parsed.playlistId || '',
                thumbnailUrl: cleanThumbnailUrl(c.thumbnailUrl || c.coverImageUrl || parsed.thumbnailUrl) || '',
                description: normalizeText(c.shortDescription || c.description || ''),
                medium: normalizeText(c.medium || 'Hindi / English'),
                order: c.displayOrder ?? 0,
                status: 'show',
              });
            }
          });

          const sortedChapters = Array.from(byChapter.entries()).sort(([a], [b]) => compareNatural(a, b));
          const partMap = new Map<string, TFreeLibraryChapter[]>();
          sortedChapters.forEach(([chapName, topics], cIdx) => {
            const partLabel = `Part ${Math.floor(cIdx / 5) + 1}`;
            if (!partMap.has(partLabel)) partMap.set(partLabel, []);
            partMap.get(partLabel)!.push({
              id: makeNodeId('ch'),
              name: chapName,
              order: cIdx % 5,
              status: 'show',
              topics: topics.map((t, tIdx) => ({ ...t, order: tIdx })),
            });
          });

          const parts: TFreeLibraryPart[] = Array.from(partMap.entries()).map(([partName, chaps], pIdx) => ({
            id: makeNodeId('pt'),
            name: partName,
            order: pIdx,
            chapters: chaps,
          }));

          return {
            id: makeNodeId('sub'),
            name: subjName,
            order: sIdx,
            parts,
          };
        });

      result.push({
        id: slugify(className),
        name: className,
        order: extractOrderNumber(className),
        subjects,
      });
    });

  return result;
}

function stripGcsSignedQuery(raw?: string | null): string {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  if (trimmed.includes('storage.googleapis.com/')) {
    return trimmed.split('?')[0];
  }
  return trimmed;
}

async function resolveDisplayThumbnailUrl(url?: string): Promise<string | undefined> {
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

/**
 * Uploads a cover image for a structured course batch to Google Cloud Storage.
 */
export async function uploadLibraryCourseCoverImage(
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
    const destination = `free-courses/covers/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${safeExt}`;
    const publicUrl = await uploadFileToGCS(file, destination);
    const previewUrl = (await resolveDisplayThumbnailUrl(publicUrl)) || publicUrl;
    return { success: true, url: publicUrl, previewUrl };
  } catch (error: any) {
    console.error('Error uploading course cover image:', error);
    return { success: false, message: error?.message || 'Failed to upload course image.' };
  }
}

/**
 * Fetches structured library classes for Admin UI.
 */
export async function getFreeCourseLibrary() {
  try {
    const snap = await getDocs(collection(db, LIBRARY_COLLECTION));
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
  } catch (error: any) {
    console.error('Error fetching free course library:', error);
    return { success: false, message: 'Failed to load structured course library.', data: [] as TFreeLibraryClass[] };
  }
}

/**
 * Fetches published structured library strictly from admin-created freeCourseLibrary.
 */
export async function getPublicFreeCourseLibrary(): Promise<{ success: boolean; data: TFreeLibraryClass[] }> {
  try {
    const libRes = await getFreeCourseLibrary();
    const filterVisibleChapters = (chapters: TFreeLibraryChapter[] = []) =>
      chapters
        .filter((ch) => ch.status !== 'hide')
        .map((ch) => ({
          ...ch,
          topics: ch.topics.filter((tp) => tp.status !== 'hide' && Boolean(tp.youtubeUrl)),
        }));

    const sanitizeSubject = (subj: TFreeLibrarySubject): TFreeLibrarySubject => ({
      ...subj,
      parts: subj.parts.map((part) => ({
        ...part,
        chapters: filterVisibleChapters(part.chapters),
      })),
      chapters: filterVisibleChapters(subj.chapters || []),
    });

    const libClasses: TFreeLibraryClass[] = (libRes.success && libRes.data ? libRes.data : []).map((cls) => {
      const sanitizedCourses =
        Array.isArray(cls.courses) && cls.courses.length > 0
          ? cls.courses
              .filter((course) => course.status !== 'hide')
              .map((course) => ({
                ...course,
                subjects: course.subjects.map(sanitizeSubject),
              }))
          : undefined;

      return {
        ...cls,
        ...(sanitizedCourses ? { courses: sanitizedCourses } : {}),
        subjects: sanitizedCourses
          ? sanitizedCourses[0]?.subjects || []
          : cls.subjects.map(sanitizeSubject),
      };
    });

    return { success: true, data: libClasses };
  } catch (error) {
    console.error('Error building public free course library:', error);
    return { success: false, data: [] };
  }
}

/**
 * Imports any legacy freeCourses classes not yet present in freeCourseLibrary.
 */
export async function importLegacyFreeCoursesToLibrary() {
  try {
    const [libRes, legacyRes] = await Promise.all([getFreeCourseLibrary(), getFreeCourses()]);
    const existing = libRes.success && libRes.data ? libRes.data : [];
    const managedKeys = new Set(existing.map((c) => normalizeClassKey(c.name)));
    const legacyCourses = legacyRes.success && Array.isArray(legacyRes.data) ? (legacyRes.data as TFreeCourse[]) : [];
    const toImport = buildLegacyClassGroups(legacyCourses, managedKeys);

    if (toImport.length === 0) {
      return { success: true, importedCount: 0, message: 'All existing classes are already in the Course Builder.' };
    }

    for (const cls of toImport) {
      await setDoc(doc(db, LIBRARY_COLLECTION, cls.id), {
        name: cls.name,
        order: cls.order,
        subjects: cls.subjects,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await revalidateFreeCourseRoutes();
    return {
      success: true,
      importedCount: toImport.length,
      message: `Imported ${toImport.length} class structure(s) into Course Builder.`,
    };
  } catch (error: any) {
    console.error('Error importing legacy courses:', error);
    return { success: false, importedCount: 0, message: error?.message || 'Import failed.' };
  }
}

/**
 * Server-side YouTube oEmbed lookup to auto-fill topic titles when pasting links.
 */
export async function lookupYouTubeTitle(rawUrl: string): Promise<{ success: boolean; title?: string }> {
  try {
    const parsed = parseYouTubeUrl(rawUrl);
    if (!parsed.isValid || !parsed.normalizedUrl) return { success: false };
    const endpoint = `https://www.youtube.com/oembed?url=${encodeURIComponent(parsed.normalizedUrl)}&format=json`;
    const res = await fetch(endpoint, { next: { revalidate: 3600 } });
    if (!res.ok) return { success: false };
    const json = await res.json();
    return json?.title ? { success: true, title: String(json.title).trim() } : { success: false };
  } catch {
    return { success: false };
  }
}

export async function createLibraryClass(rawName: string) {
  const name = normalizeText(rawName);
  if (name.length < 2) return { success: false, message: 'Class name is required.' };
  try {
    const existing = await getDocs(collection(db, LIBRARY_COLLECTION));
    const dup = existing.docs.find((d) => normalizeClassKey(d.data()?.name || d.id) === normalizeClassKey(name));
    if (dup) return { success: false, message: `"${name}" already exists.` };

    const id = slugify(name);
    const targetRef = doc(db, LIBRARY_COLLECTION, id);
    const snap = await getDoc(targetRef);
    const finalId = snap.exists() ? makeNodeId('cls') : id;

    await setDoc(doc(db, LIBRARY_COLLECTION, finalId), {
      name,
      order: extractOrderNumber(name, existing.docs.length + 1),
      subjects: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await revalidateFreeCourseRoutes();
    return { success: true, id: finalId, message: `Class "${name}" created.` };
  } catch (error: any) {
    return { success: false, message: error?.message || 'Failed to create class.' };
  }
}

export async function renameLibraryClass(classId: string, rawName: string) {
  const name = normalizeText(rawName);
  if (name.length < 2) return { success: false, message: 'Class name is required.' };
  return mutateLibraryClass(classId, (cls) => {
    cls.name = name;
  });
}

export async function deleteLibraryClass(classId: string) {
  try {
    await deleteDoc(doc(db, LIBRARY_COLLECTION, classId));
    await revalidateFreeCourseRoutes();
    return { success: true, message: 'Class deleted.' };
  } catch (error: any) {
    return { success: false, message: error?.message || 'Failed to delete class.' };
  }
}

export async function createLibraryCourse(
  classId: string,
  payload: {
    name: string;
    academicYear?: string;
    medium?: string;
    stream?: string;
    badgeLabel?: string;
    description?: string;
    thumbnailUrl?: string;
    validity?: string;
    price?: number;
    originalPrice?: number;
    order?: number;
    status?: 'show' | 'hide';
  }
) {
  const name = normalizeText(payload.name);
  const academicYear = normalizeText(payload.academicYear || DEFAULT_ACADEMIC_YEAR);
  const medium = normalizeCourseMedium(payload.medium);
  const stream = normalizeText(payload.stream || '');
  const badgeLabel = normalizeText(payload.badgeLabel || '');
  const description = normalizeText(payload.description || '');
  const thumbnailUrl = cleanThumbnailUrl(stripGcsSignedQuery(payload.thumbnailUrl));
  const validity = normalizeText(payload.validity || '');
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

  const newCourseId = makeNodeId('crs');
  const res = await mutateLibraryClass(classId, (cls) => {
    const courses = ensureClassCoursesArray(cls);
    const dup = courses.find(
      (c) =>
        c.name.toLowerCase() === name.toLowerCase() &&
        c.academicYear.toLowerCase() === academicYear.toLowerCase() &&
        normalizeCourseMedium(c.medium) === medium &&
        normalizeText(c.stream || '').toLowerCase() === stream.toLowerCase()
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
      order: nextOrder,
      status: payload.status === 'hide' ? 'hide' : 'show',
      subjects: [],
    };
    if (stream) newCourse.stream = stream;
    if (badgeLabel) newCourse.badgeLabel = badgeLabel;
    if (description) newCourse.description = description;
    if (thumbnailUrl) newCourse.thumbnailUrl = thumbnailUrl;
    if (validity) newCourse.validity = validity;
    courses.push(newCourse);
    cls.courses = sortByOrder(courses);
  });
  return res.success ? { ...res, id: newCourseId } : res;
}

export async function updateLibraryCourse(
  classId: string,
  courseId: string,
  payload: {
    name: string;
    academicYear?: string;
    medium?: string;
    stream?: string;
    badgeLabel?: string;
    description?: string;
    thumbnailUrl?: string;
    validity?: string;
    price?: number;
    originalPrice?: number;
    order?: number;
    status?: 'show' | 'hide';
    targetClassId?: string;
  }
) {
  const name = normalizeText(payload.name);
  const academicYear = normalizeText(payload.academicYear || DEFAULT_ACADEMIC_YEAR);
  const medium = normalizeCourseMedium(payload.medium);
  const stream = normalizeText(payload.stream || '');
  const badgeLabel = normalizeText(payload.badgeLabel || '');
  const description = normalizeText(payload.description || '');
  const thumbnailUrl = cleanThumbnailUrl(stripGcsSignedQuery(payload.thumbnailUrl));
  const validity = normalizeText(payload.validity || '');
  if (!name) return { success: false, message: 'Course name is required.' };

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
    if (payload.status === 'show' || payload.status === 'hide') {
      target.status = payload.status;
    }
  };

  if (payload.targetClassId && payload.targetClassId !== classId) {
    try {
      const srcRef = doc(db, LIBRARY_COLLECTION, classId);
      const dstRef = doc(db, LIBRARY_COLLECTION, payload.targetClassId);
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
      await revalidateFreeCourseRoutes();
      return { success: true, id: moved.id, message: `Course moved to ${dstCls.name}.` };
    } catch (error: any) {
      return { success: false, message: error?.message || 'Failed to move course.' };
    }
  }

  return mutateLibraryClass(classId, (cls) => {
    const courses = ensureClassCoursesArray(cls);
    const target = courses.find((c) => c.id === courseId);
    if (!target) return 'Course not found.';
    applyUpdate(target);
    cls.courses = sortByOrder(courses);
  });
}

export async function toggleLibraryCourseStatus(classId: string, courseId: string) {
  return mutateLibraryClass(classId, (cls) => {
    const courses = ensureClassCoursesArray(cls);
    const target = courses.find((c) => c.id === courseId);
    if (!target) return 'Course not found.';
    target.status = target.status === 'hide' ? 'show' : 'hide';
  });
}

export async function deleteLibraryCourse(classId: string, courseId: string) {
  return mutateLibraryClass(classId, (cls) => {
    const courses = ensureClassCoursesArray(cls);
    cls.courses = courses.filter((c) => c.id !== courseId);
  });
}

export async function createLibrarySubject(
  classId: string,
  rawName: string,
  rawOrder?: number,
  courseId?: string | null
) {
  const name = normalizeText(rawName);
  if (!name) return { success: false, message: 'Subject name is required.' };
  const newSubjectId = makeNodeId('sub');
  const res = await mutateLibraryClass(classId, (cls) => {
    const { subjects, course, error } = resolveWritableSubjects(cls, courseId);
    if (error || !subjects) return error || 'Course not found.';
    if (subjects.some((s) => s.name.toLowerCase() === name.toLowerCase())) {
      return `Subject "${name}" already exists in ${course?.name || cls.name}.`;
    }
    const maxOrder = subjects.reduce((max, s) => Math.max(max, typeof s.order === 'number' ? s.order : 0), 0);
    const nextOrder =
      typeof rawOrder === 'number' && Number.isFinite(rawOrder) ? rawOrder : maxOrder + 1;
    subjects.push({
      id: newSubjectId,
      name,
      order: nextOrder,
      parts: [],
      chapters: [],
    });
    assignWritableSubjects(cls, course, sortByOrder(subjects));
  });
  return res.success ? { ...res, id: newSubjectId } : res;
}

export async function renameLibrarySubject(
  classId: string,
  subjectId: string,
  rawName: string,
  rawOrder?: number,
  courseId?: string | null
) {
  const name = normalizeText(rawName);
  if (!name) return { success: false, message: 'Subject name is required.' };
  return mutateLibraryClass(classId, (cls) => {
    const { subjects, course, error } = resolveWritableSubjects(cls, courseId);
    if (error || !subjects) return error || 'Course not found.';
    const subj = subjects.find((s) => s.id === subjectId);
    if (!subj) return 'Subject not found.';
    subj.name = name;
    if (typeof rawOrder === 'number' && Number.isFinite(rawOrder)) {
      subj.order = rawOrder;
    }
    assignWritableSubjects(cls, course, sortByOrder(subjects));
  });
}

export async function deleteLibrarySubject(
  classId: string,
  subjectId: string,
  courseId?: string | null
) {
  return mutateLibraryClass(classId, (cls) => {
    const { subjects, course, error } = resolveWritableSubjects(cls, courseId);
    if (error || !subjects) return error || 'Course not found.';
    assignWritableSubjects(
      cls,
      course,
      subjects.filter((s) => s.id !== subjectId)
    );
  });
}

export async function createLibraryPart(
  classId: string,
  subjectId: string,
  rawName: string,
  courseId?: string | null
) {
  const name = normalizeText(rawName);
  if (!name) return { success: false, message: 'Part name is required.' };
  const newPartId = makeNodeId('pt');
  const res = await mutateLibraryClass(classId, (cls) => {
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
  });
  return res.success ? { ...res, id: newPartId } : res;
}

export async function renameLibraryPart(
  classId: string,
  subjectId: string,
  partId: string,
  rawName: string,
  courseId?: string | null
) {
  const name = normalizeText(rawName);
  if (!name) return { success: false, message: 'Part name is required.' };
  return mutateLibraryClass(classId, (cls) => {
    const { subjects, error } = resolveWritableSubjects(cls, courseId);
    if (error || !subjects) return error || 'Course not found.';
    const part = subjects.find((s) => s.id === subjectId)?.parts.find((p) => p.id === partId);
    if (!part) return 'Part not found.';
    part.name = name;
  });
}

export async function deleteLibraryPart(
  classId: string,
  subjectId: string,
  partId: string,
  courseId?: string | null
) {
  return mutateLibraryClass(classId, (cls) => {
    const { subjects, error } = resolveWritableSubjects(cls, courseId);
    if (error || !subjects) return error || 'Course not found.';
    const subj = subjects.find((s) => s.id === subjectId);
    if (!subj) return 'Subject not found.';
    subj.parts = subj.parts.filter((p) => p.id !== partId).map((p, i) => ({ ...p, order: i }));
  });
}

export async function createLibraryChapter(
  classId: string,
  subjectId: string,
  partId: string | null,
  rawName: string,
  courseId?: string | null
) {
  const name = normalizeText(rawName);
  if (!name) return { success: false, message: 'Chapter name is required.' };
  const newChapterId = makeNodeId('ch');
  const res = await mutateLibraryClass(classId, (cls) => {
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
  });
  return res.success ? { ...res, id: newChapterId } : res;
}

export async function renameLibraryChapter(
  classId: string,
  subjectId: string,
  partId: string | null,
  chapterId: string,
  rawName: string,
  courseId?: string | null
) {
  const name = normalizeText(rawName);
  if (!name) return { success: false, message: 'Chapter name is required.' };
  return mutateLibraryClass(classId, (cls) => {
    if (courseId) ensureClassCoursesArray(cls);
    const { container, error } = getSubjectChapterList(cls, subjectId, partId, courseId);
    if (error || !container) return error || 'Chapter not found.';
    const ch = container.chapters.find((c) => c.id === chapterId);
    if (!ch) return 'Chapter not found.';
    ch.name = name;
  });
}

export async function toggleLibraryChapterStatus(
  classId: string,
  subjectId: string,
  partId: string | null,
  chapterId: string,
  courseId?: string | null
) {
  return mutateLibraryClass(classId, (cls) => {
    if (courseId) ensureClassCoursesArray(cls);
    const { container, error } = getSubjectChapterList(cls, subjectId, partId, courseId);
    if (error || !container) return error || 'Chapter not found.';
    const ch = container.chapters.find((c) => c.id === chapterId);
    if (!ch) return 'Chapter not found.';
    ch.status = ch.status === 'hide' ? 'show' : 'hide';
  });
}

export async function deleteLibraryChapter(
  classId: string,
  subjectId: string,
  partId: string | null,
  chapterId: string,
  courseId?: string | null
) {
  return mutateLibraryClass(classId, (cls) => {
    if (courseId) ensureClassCoursesArray(cls);
    const { container, error } = getSubjectChapterList(cls, subjectId, partId, courseId);
    if (error || !container) return error || 'Chapter not found.';
    const filtered = container.chapters
      .filter((ch) => ch.id !== chapterId)
      .map((ch, i) => ({ ...ch, order: i }));
    return setSubjectChapterList(cls, subjectId, partId, filtered, courseId);
  });
}

export async function upsertLibraryTopic(
  path: {
    classId: string;
    courseId?: string | null;
    subjectId: string;
    partId?: string | null;
    chapterId: string;
    topicId?: string;
  },
  payload: { name: string; youtubeUrl: string; medium?: string; description?: string; status?: 'show' | 'hide' }
) {
  const name = normalizeText(payload.name);
  const rawUrl = (payload.youtubeUrl || '').trim();
  const parsed = parseYouTubeUrl(rawUrl);

  if (!name) return { success: false, message: 'Topic name is required.' };
  if (!parsed.isValid) return { success: false, message: parsed.error || 'Please paste a valid YouTube link.' };

  return mutateLibraryClass(path.classId, (cls) => {
    if (path.courseId) ensureClassCoursesArray(cls);
    const { container, error } = getSubjectChapterList(cls, path.subjectId, path.partId, path.courseId);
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
      medium: normalizeText(payload.medium || 'Hindi / English'),
      description: normalizeText(payload.description || ''),
      status: payload.status || ('show' as const),
    };

    if (path.topicId) {
      const idx = ch.topics.findIndex((t) => t.id === path.topicId);
      if (idx === -1) return 'Topic not found.';
      ch.topics[idx] = { ...ch.topics[idx], ...nextTopicData };
    } else {
      ch.topics.push({
        id: makeNodeId('tp'),
        order: ch.topics.length,
        ...nextTopicData,
      });
    }
  });
}

export async function deleteLibraryTopic(
  classId: string,
  subjectId: string,
  partId: string | null,
  chapterId: string,
  topicId: string,
  courseId?: string | null
) {
  return mutateLibraryClass(classId, (cls) => {
    if (courseId) ensureClassCoursesArray(cls);
    const { container, error } = getSubjectChapterList(cls, subjectId, partId, courseId);
    if (error || !container) return error || 'Chapter not found.';
    const ch = container.chapters.find((c) => c.id === chapterId);
    if (!ch) return 'Chapter not found.';
    ch.topics = ch.topics.filter((t) => t.id !== topicId).map((t, i) => ({ ...t, order: i }));
  });
}

export async function reorderLibraryNode(
  kind: 'class' | 'course' | 'subject' | 'part' | 'chapter' | 'topic',
  path: { classId: string; courseId?: string | null; subjectId?: string; partId?: string | null; chapterId?: string },
  itemId: string,
  direction: 'up' | 'down'
) {
  if (kind === 'class') {
    const res = await getFreeCourseLibrary();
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
      list.map((c, order) => updateDoc(doc(db, LIBRARY_COLLECTION, c.id), { order, updatedAt: serverTimestamp() }))
    );
    await revalidateFreeCourseRoutes();
    return { success: true, message: 'Reordered.' };
  }

  return mutateLibraryClass(path.classId, (cls) => {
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
