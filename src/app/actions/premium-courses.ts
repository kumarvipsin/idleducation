'use server';
/**
 * @fileOverview Server actions for managing & gating Premium Course Library (Admin + Storefront).
 */
import crypto from 'node:crypto';
import { db } from '@/lib/firebase';
import { addDoc, collection, getDocs, query, serverTimestamp, where } from 'firebase/firestore';
import { getServerSessionUser } from '@/app/actions/auth';
import { makePremiumPurchaseKey } from '@/lib/course-library';
import {
  createLibraryChapterDoc,
  createLibraryClassDoc,
  createLibraryCourseDoc,
  createLibraryPartDoc,
  createLibrarySubjectDoc,
  deleteLibraryChapterDoc,
  deleteLibraryClassDoc,
  deleteLibraryCourseDoc,
  deleteLibraryPartDoc,
  deleteLibrarySubjectDoc,
  deleteLibraryTopicDoc,
  listLibraryClasses,
  mutateCourseLibraryClass,
  renameLibraryChapterDoc,
  renameLibraryPartDoc,
  reorderLibraryNodeDoc,
  revalidateLibraryRoutes,
  toggleLibraryChapterStatusDoc,
  toggleLibraryCourseAccessDoc,
  toggleLibraryCourseStatusDoc,
  toggleLibraryTopicFreePreviewDoc,
  updateLibraryCourseDoc,
  updateLibrarySubjectDoc,
  uploadLibraryCoverImage,
  upsertLibraryTopicDoc,
  type LibraryCoursePayload,
  type LibrarySubjectMetaPayload,
  type LibraryTopicPayload,
} from '@/lib/course-library-firestore';
import type {
  TPremiumLibraryChapter,
  TPremiumLibraryClass,
  TPremiumLibraryCourse,
  TPremiumLibrarySubject,
} from '@/app/actions/types';

const PREMIUM_COLLECTION = 'premiumCourseLibrary' as const;
const PREMIUM_ROUTES = ['/premium-courses', '/admin/premium-courses', '/student/courses'];

export async function getPremiumCourseLibrary() {
  return listLibraryClasses(PREMIUM_COLLECTION);
}

/**
 * Uploads a cover image for a structured premium course batch to Google Cloud Storage.
 */
export async function uploadPremiumLibraryCourseCoverImage(formData: FormData) {
  return uploadLibraryCoverImage('premium-courses', formData);
}

/**
 * Fetches public Premium Course Library with per-course and legacy per-subject purchase gating.
 * Never leaks locked topic YouTube links, IDs, thumbnails, or paid chapter PDFs to unpurchased users.
 */
export async function getPublicPremiumCourseLibrary(): Promise<{
  success: boolean;
  data: TPremiumLibraryClass[];
  purchasedKeys: string[];
}> {
  try {
    const [libRes, sessionRes] = await Promise.all([
      getPremiumCourseLibrary(),
      getServerSessionUser(),
    ]);

    const verifiedUid = sessionRes.success && sessionRes.user?.uid ? sessionRes.user.uid : null;
    let purchasedKeys: string[] = [];

    if (verifiedUid) {
      const q = query(collection(db, 'coursePurchases'), where('userId', '==', verifiedUid));
      const snap = await getDocs(q);
      purchasedKeys = snap.docs
        .map((d) => String(d.data()?.courseId || ''))
        .filter(Boolean);
    }

    const purchasedSet = new Set(purchasedKeys);

    const sanitizeChapters = (
      chapters: TPremiumLibraryChapter[] = [],
      subjectUnlocked: boolean
    ): TPremiumLibraryChapter[] =>
      chapters
        .filter((ch) => ch.status !== 'hide')
        .map((ch) => {
          const baseChapter: TPremiumLibraryChapter = {
            ...ch,
            topics: ch.topics
              .filter((tp) => tp.status !== 'hide' && Boolean(tp.youtubeUrl))
              .map((tp) => {
                const isFreeDemo = Boolean(tp.isFreePreview);
                const unlocked = subjectUnlocked || isFreeDemo;
                if (unlocked) {
                  return {
                    ...tp,
                    isFreePreview: isFreeDemo,
                    isLocked: false,
                  };
                }
                // Strip private playback URL/IDs on the server for locked premium lessons
                return {
                  ...tp,
                  isFreePreview: false,
                  isLocked: true,
                  youtubeUrl: '',
                  youtubeVideoId: '',
                  youtubePlaylistId: '',
                  thumbnailUrl: '',
                };
              }),
          };
          if (!subjectUnlocked && baseChapter.notesPdfUrl) {
            delete baseChapter.notesPdfUrl;
          }
          return baseChapter;
        });

    const sanitizeSubject = (
      clsId: string,
      subj: TPremiumLibrarySubject,
      coursePurchased = false,
      fallbackCoursePrice = 0,
      fallbackCourseOrigPrice = 0,
      courseFreeAccess = false
    ): TPremiumLibrarySubject => {
      const subjectPrice =
        typeof subj.price === 'number' && subj.price > 0 ? subj.price : fallbackCoursePrice;
      const subjectOriginalPrice =
        typeof subj.originalPrice === 'number' && subj.originalPrice > 0
          ? subj.originalPrice
          : fallbackCourseOrigPrice;
      const purchaseKey = makePremiumPurchaseKey(clsId, subj.id);
      const isPurchased =
        coursePurchased || purchasedSet.has(purchaseKey) || purchasedSet.has(subj.id);
      const subjectUnlocked = isPurchased || courseFreeAccess || subjectPrice <= 0;

      return {
        ...subj,
        price: subjectPrice,
        originalPrice: subjectOriginalPrice,
        isPurchased,
        parts: subj.parts.map((part) => ({
          ...part,
          chapters: sanitizeChapters(part.chapters, subjectUnlocked),
        })),
        chapters: sanitizeChapters(subj.chapters || [], subjectUnlocked),
      };
    };

    const publicClasses: TPremiumLibraryClass[] = (
      libRes.success && libRes.data ? libRes.data : []
    ).map((cls) => {
      const sanitizedCourses: TPremiumLibraryCourse[] | undefined =
        Array.isArray(cls.courses) && cls.courses.length > 0
          ? cls.courses
              .filter((course) => course.status !== 'hide')
              .map((course) => {
                const coursePurchaseKey = makePremiumPurchaseKey(cls.id, course.id);
                const isCoursePurchased =
                  purchasedSet.has(coursePurchaseKey) || purchasedSet.has(course.id);
                const isCourseFreeAccess = Boolean(course.isFreeAccess);
                const explicitPrice =
                  typeof course.price === 'number' && Number.isFinite(course.price)
                    ? course.price
                    : 0;
                const legacySubjPrice =
                  course.subjects.find((s) => typeof s.price === 'number' && s.price > 0)?.price ??
                  0;
                const effectiveCoursePrice = explicitPrice > 0 ? explicitPrice : legacySubjPrice;
                const explicitOrigPrice =
                  typeof course.originalPrice === 'number' && Number.isFinite(course.originalPrice)
                    ? course.originalPrice
                    : 0;
                const legacySubjOrigPrice =
                  course.subjects.find(
                    (s) => typeof s.originalPrice === 'number' && s.originalPrice > 0
                  )?.originalPrice ?? 0;
                const effectiveCourseOrigPrice =
                  explicitOrigPrice > 0 ? explicitOrigPrice : legacySubjOrigPrice;

                const sanitizedSubjects = course.subjects.map((subj) =>
                  sanitizeSubject(
                    cls.id,
                    subj,
                    isCoursePurchased,
                    effectiveCoursePrice,
                    effectiveCourseOrigPrice,
                    isCourseFreeAccess
                  )
                );

                const allSubjsPurchased =
                  sanitizedSubjects.length > 0 &&
                  sanitizedSubjects.every((s) => Boolean(s.isPurchased));

                return {
                  ...course,
                  price: effectiveCoursePrice,
                  originalPrice: effectiveCourseOrigPrice,
                  isFreeAccess: isCourseFreeAccess,
                  isPurchased:
                    isCoursePurchased || (effectiveCoursePrice > 0 && allSubjsPurchased),
                  subjects: sanitizedSubjects,
                };
              })
          : undefined;

      return {
        ...cls,
        ...(sanitizedCourses ? { courses: sanitizedCourses } : {}),
        subjects: sanitizedCourses
          ? sanitizedCourses[0]?.subjects || []
          : cls.subjects.map((subj) => sanitizeSubject(cls.id, subj)),
      };
    });

    return { success: true, data: publicClasses, purchasedKeys };
  } catch (error) {
    console.error('Error building public premium course library:', error);
    return { success: false, data: [], purchasedKeys: [] };
  }
}

export async function createPremiumLibraryClass(rawName: string) {
  return createLibraryClassDoc(PREMIUM_COLLECTION, PREMIUM_ROUTES, rawName);
}

export async function renamePremiumLibraryClass(classId: string, rawName: string) {
  const name = rawName.trim().replace(/\s+/g, ' ');
  if (name.length < 2) return { success: false, message: 'Class name is required.' };
  return mutateCourseLibraryClass(PREMIUM_COLLECTION, PREMIUM_ROUTES, classId, (cls) => {
    cls.name = name;
  });
}

export async function deletePremiumLibraryClass(classId: string) {
  return deleteLibraryClassDoc(PREMIUM_COLLECTION, PREMIUM_ROUTES, classId);
}

export async function createPremiumLibraryCourse(classId: string, payload: LibraryCoursePayload) {
  return createLibraryCourseDoc(PREMIUM_COLLECTION, PREMIUM_ROUTES, classId, payload);
}

export async function updatePremiumLibraryCourse(
  classId: string,
  courseId: string,
  payload: LibraryCoursePayload
) {
  return updateLibraryCourseDoc(PREMIUM_COLLECTION, PREMIUM_ROUTES, classId, courseId, payload);
}

export async function togglePremiumLibraryCourseStatus(classId: string, courseId: string) {
  return toggleLibraryCourseStatusDoc(PREMIUM_COLLECTION, PREMIUM_ROUTES, classId, courseId);
}

export async function togglePremiumLibraryCourseAccess(classId: string, courseId: string) {
  return toggleLibraryCourseAccessDoc(PREMIUM_COLLECTION, PREMIUM_ROUTES, classId, courseId);
}

export async function deletePremiumLibraryCourse(classId: string, courseId: string) {
  return deleteLibraryCourseDoc(PREMIUM_COLLECTION, PREMIUM_ROUTES, classId, courseId);
}

export async function createPremiumLibrarySubject(
  classId: string,
  rawName: string,
  rawOrder?: number,
  meta?: LibrarySubjectMetaPayload,
  courseId?: string | null
) {
  return createLibrarySubjectDoc(
    PREMIUM_COLLECTION,
    PREMIUM_ROUTES,
    classId,
    rawName,
    rawOrder,
    meta,
    courseId
  );
}

export async function updatePremiumLibrarySubject(
  classId: string,
  subjectId: string,
  rawName: string,
  rawOrder?: number,
  meta?: LibrarySubjectMetaPayload,
  courseId?: string | null
) {
  return updateLibrarySubjectDoc(
    PREMIUM_COLLECTION,
    PREMIUM_ROUTES,
    classId,
    subjectId,
    rawName,
    rawOrder,
    meta,
    courseId
  );
}

export async function deletePremiumLibrarySubject(
  classId: string,
  subjectId: string,
  courseId?: string | null
) {
  return deleteLibrarySubjectDoc(
    PREMIUM_COLLECTION,
    PREMIUM_ROUTES,
    classId,
    subjectId,
    courseId
  );
}

export async function createPremiumLibraryPart(
  classId: string,
  subjectId: string,
  rawName: string,
  courseId?: string | null
) {
  return createLibraryPartDoc(
    PREMIUM_COLLECTION,
    PREMIUM_ROUTES,
    classId,
    subjectId,
    rawName,
    courseId
  );
}

export async function renamePremiumLibraryPart(
  classId: string,
  subjectId: string,
  partId: string,
  rawName: string,
  courseId?: string | null
) {
  return renameLibraryPartDoc(
    PREMIUM_COLLECTION,
    PREMIUM_ROUTES,
    classId,
    subjectId,
    partId,
    rawName,
    courseId
  );
}

export async function deletePremiumLibraryPart(
  classId: string,
  subjectId: string,
  partId: string,
  courseId?: string | null
) {
  return deleteLibraryPartDoc(
    PREMIUM_COLLECTION,
    PREMIUM_ROUTES,
    classId,
    subjectId,
    partId,
    courseId
  );
}

export async function createPremiumLibraryChapter(
  classId: string,
  subjectId: string,
  partId: string | null,
  rawName: string,
  courseId?: string | null
) {
  return createLibraryChapterDoc(
    PREMIUM_COLLECTION,
    PREMIUM_ROUTES,
    classId,
    subjectId,
    partId,
    rawName,
    courseId
  );
}

export async function renamePremiumLibraryChapter(
  classId: string,
  subjectId: string,
  partId: string | null,
  chapterId: string,
  rawName: string,
  courseId?: string | null
) {
  return renameLibraryChapterDoc(
    PREMIUM_COLLECTION,
    PREMIUM_ROUTES,
    classId,
    subjectId,
    partId,
    chapterId,
    rawName,
    courseId
  );
}

export async function togglePremiumLibraryChapterStatus(
  classId: string,
  subjectId: string,
  partId: string | null,
  chapterId: string,
  courseId?: string | null
) {
  return toggleLibraryChapterStatusDoc(
    PREMIUM_COLLECTION,
    PREMIUM_ROUTES,
    classId,
    subjectId,
    partId,
    chapterId,
    courseId
  );
}

export async function deletePremiumLibraryChapter(
  classId: string,
  subjectId: string,
  partId: string | null,
  chapterId: string,
  courseId?: string | null
) {
  return deleteLibraryChapterDoc(
    PREMIUM_COLLECTION,
    PREMIUM_ROUTES,
    classId,
    subjectId,
    partId,
    chapterId,
    courseId
  );
}

export async function upsertPremiumLibraryTopic(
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
  return upsertLibraryTopicDoc(PREMIUM_COLLECTION, PREMIUM_ROUTES, path, {
    ...payload,
    isFreePreview: Boolean(payload.isFreePreview),
  });
}

export async function togglePremiumTopicFreePreview(
  classId: string,
  subjectId: string,
  partId: string | null,
  chapterId: string,
  topicId: string,
  courseId?: string | null
) {
  return toggleLibraryTopicFreePreviewDoc(
    PREMIUM_COLLECTION,
    PREMIUM_ROUTES,
    classId,
    subjectId,
    partId,
    chapterId,
    topicId,
    courseId
  );
}

export async function deletePremiumLibraryTopic(
  classId: string,
  subjectId: string,
  partId: string | null,
  chapterId: string,
  topicId: string,
  courseId?: string | null
) {
  return deleteLibraryTopicDoc(
    PREMIUM_COLLECTION,
    PREMIUM_ROUTES,
    classId,
    subjectId,
    partId,
    chapterId,
    topicId,
    courseId
  );
}

export async function reorderPremiumLibraryNode(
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
  return reorderLibraryNodeDoc(
    PREMIUM_COLLECTION,
    PREMIUM_ROUTES,
    kind,
    path,
    itemId,
    direction
  );
}

/**
 * Records a verified Razorpay enrollment for a Premium Course Library batch (or legacy subject).
 */
export async function recordPremiumCoursePurchase(params: {
  paymentId: string;
  razorpayOrderId?: string;
  razorpaySignature?: string;
  classId: string;
  className: string;
  batchCourseId?: string;
  subjectId: string;
  subjectName: string;
  price: number;
  validity?: string;
  batchName?: string;
  medium?: string;
}) {
  try {
    const sessionRes = await getServerSessionUser();
    const userId = sessionRes.success && sessionRes.user?.uid ? sessionRes.user.uid : null;
    if (!userId) {
      return { success: false, message: 'Authentication session required to complete purchase.' };
    }

    if (params.razorpayOrderId && params.razorpaySignature) {
      const secret = process.env.RAZORPAY_KEY_SECRET || 'DkkvSEi6m4L5o9WrxklyrlVE';
      const expected = crypto
        .createHmac('sha256', secret)
        .update(`${params.razorpayOrderId}|${params.paymentId}`)
        .digest('hex');
      if (expected !== params.razorpaySignature) {
        return { success: false, message: 'Payment signature verification failed.' };
      }
    }

    const targetNodeId = params.batchCourseId || params.subjectId;
    const courseId = makePremiumPurchaseKey(params.classId, targetNodeId);
    const displayLabel = params.batchName || params.subjectName;
    const existingQ = query(
      collection(db, 'coursePurchases'),
      where('userId', '==', userId),
      where('courseId', '==', courseId)
    );
    const existingSnap = await getDocs(existingQ);
    if (existingSnap.empty) {
      await addDoc(collection(db, 'coursePurchases'), {
        type: 'premium_subject',
        userId,
        courseId,
        classId: params.classId,
        className: params.className,
        batchCourseId: params.batchCourseId || '',
        subjectId: params.subjectId,
        subjectName: params.subjectName,
        title: `${params.className} — ${displayLabel}`,
        price: Number(params.price || 0),
        validity: params.validity || '1 Year Full Access',
        batchName: params.batchName || 'Premium Batch',
        medium: params.medium || 'English',
        paymentId: params.paymentId,
        orderId: params.razorpayOrderId || '',
        purchasedAt: serverTimestamp(),
      });
    }

    await revalidateLibraryRoutes(PREMIUM_ROUTES);
    return {
      success: true,
      purchaseKey: courseId,
      message: `${params.className} · ${displayLabel} unlocked successfully!`,
    };
  } catch (error: any) {
    console.error('Error recording premium purchase:', error);
    return {
      success: false,
      message: error?.message || 'Failed to record purchase.',
    };
  }
}
