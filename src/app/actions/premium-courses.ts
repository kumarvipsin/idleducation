'use server';
/**
 * @fileOverview Server actions for managing & gating Premium Course Library (Admin + Storefront).
 */
import crypto from 'node:crypto';
import { db } from '@/lib/firebase';
import { addDoc, collection, getDocs, query, serverTimestamp, where } from 'firebase/firestore';
import { getServerSessionUser } from '@/app/actions/auth';
import {
  getSubjectChapterList,
  makePremiumPurchaseKey,
} from '@/lib/course-library';
import {
  createLibraryChapterDoc,
  createLibraryClassDoc,
  createLibraryPartDoc,
  createLibrarySubjectDoc,
  deleteLibraryChapterDoc,
  deleteLibraryClassDoc,
  listLibraryClasses,
  mutateCourseLibraryClass,
  reorderLibraryNodeDoc,
  revalidateLibraryRoutes,
  updateLibrarySubjectDoc,
  upsertLibraryTopicDoc,
  type LibrarySubjectMetaPayload,
  type LibraryTopicPayload,
} from '@/lib/course-library-firestore';
import type {
  TPremiumLibraryChapter,
  TPremiumLibraryClass,
} from '@/app/actions/types';

const PREMIUM_COLLECTION = 'premiumCourseLibrary' as const;
const PREMIUM_ROUTES = ['/premium-courses', '/admin/premium-courses', '/student/courses'];

export async function getPremiumCourseLibrary() {
  return listLibraryClasses(PREMIUM_COLLECTION);
}

/**
 * Fetches public Premium Course Library with per-subject purchase access checks.
 * Never leaks locked topic YouTube links, IDs, or thumbnails to unpurchased users.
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
        .map((ch) => ({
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
        }));

    const publicClasses: TPremiumLibraryClass[] = (
      libRes.success && libRes.data ? libRes.data : []
    ).map((cls) => ({
      ...cls,
      subjects: cls.subjects.map((subj) => {
        const subjectPrice = typeof subj.price === 'number' ? subj.price : 0;
        const purchaseKey = makePremiumPurchaseKey(cls.id, subj.id);
        const isPurchased = purchasedSet.has(purchaseKey) || purchasedSet.has(subj.id);
        const subjectUnlocked = isPurchased || subjectPrice <= 0;

        return {
          ...subj,
          price: subjectPrice,
          originalPrice:
            typeof subj.originalPrice === 'number' ? subj.originalPrice : 0,
          isPurchased,
          parts: subj.parts.map((part) => ({
            ...part,
            chapters: sanitizeChapters(part.chapters, subjectUnlocked),
          })),
          chapters: sanitizeChapters(subj.chapters || [], subjectUnlocked),
        };
      }),
    }));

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

export async function createPremiumLibrarySubject(
  classId: string,
  rawName: string,
  rawOrder?: number,
  meta?: LibrarySubjectMetaPayload
) {
  return createLibrarySubjectDoc(PREMIUM_COLLECTION, PREMIUM_ROUTES, classId, rawName, rawOrder, meta);
}

export async function updatePremiumLibrarySubject(
  classId: string,
  subjectId: string,
  rawName: string,
  rawOrder?: number,
  meta?: LibrarySubjectMetaPayload
) {
  return updateLibrarySubjectDoc(
    PREMIUM_COLLECTION,
    PREMIUM_ROUTES,
    classId,
    subjectId,
    rawName,
    rawOrder,
    meta
  );
}

export async function deletePremiumLibrarySubject(classId: string, subjectId: string) {
  return mutateCourseLibraryClass(PREMIUM_COLLECTION, PREMIUM_ROUTES, classId, (cls) => {
    cls.subjects = cls.subjects.filter((s) => s.id !== subjectId);
  });
}

export async function createPremiumLibraryPart(
  classId: string,
  subjectId: string,
  rawName: string
) {
  return createLibraryPartDoc(PREMIUM_COLLECTION, PREMIUM_ROUTES, classId, subjectId, rawName);
}

export async function renamePremiumLibraryPart(
  classId: string,
  subjectId: string,
  partId: string,
  rawName: string
) {
  const name = rawName.trim().replace(/\s+/g, ' ');
  if (!name) return { success: false, message: 'Part name is required.' };
  return mutateCourseLibraryClass(PREMIUM_COLLECTION, PREMIUM_ROUTES, classId, (cls) => {
    const part = cls.subjects.find((s) => s.id === subjectId)?.parts.find((p) => p.id === partId);
    if (!part) return 'Part not found.';
    part.name = name;
  });
}

export async function deletePremiumLibraryPart(
  classId: string,
  subjectId: string,
  partId: string
) {
  return mutateCourseLibraryClass(PREMIUM_COLLECTION, PREMIUM_ROUTES, classId, (cls) => {
    const subj = cls.subjects.find((s) => s.id === subjectId);
    if (!subj) return 'Subject not found.';
    subj.parts = subj.parts.filter((p) => p.id !== partId).map((p, i) => ({ ...p, order: i }));
  });
}

export async function createPremiumLibraryChapter(
  classId: string,
  subjectId: string,
  partId: string | null,
  rawName: string
) {
  return createLibraryChapterDoc(
    PREMIUM_COLLECTION,
    PREMIUM_ROUTES,
    classId,
    subjectId,
    partId,
    rawName
  );
}

export async function renamePremiumLibraryChapter(
  classId: string,
  subjectId: string,
  partId: string | null,
  chapterId: string,
  rawName: string
) {
  const name = rawName.trim().replace(/\s+/g, ' ');
  if (!name) return { success: false, message: 'Chapter name is required.' };
  return mutateCourseLibraryClass(PREMIUM_COLLECTION, PREMIUM_ROUTES, classId, (cls) => {
    const { container, error } = getSubjectChapterList(cls, subjectId, partId);
    if (error || !container) return error || 'Chapter not found.';
    const ch = container.chapters.find((c) => c.id === chapterId);
    if (!ch) return 'Chapter not found.';
    ch.name = name;
  });
}

export async function togglePremiumLibraryChapterStatus(
  classId: string,
  subjectId: string,
  partId: string | null,
  chapterId: string
) {
  return mutateCourseLibraryClass(PREMIUM_COLLECTION, PREMIUM_ROUTES, classId, (cls) => {
    const { container, error } = getSubjectChapterList(cls, subjectId, partId);
    if (error || !container) return error || 'Chapter not found.';
    const ch = container.chapters.find((c) => c.id === chapterId);
    if (!ch) return 'Chapter not found.';
    ch.status = ch.status === 'hide' ? 'show' : 'hide';
  });
}

export async function deletePremiumLibraryChapter(
  classId: string,
  subjectId: string,
  partId: string | null,
  chapterId: string
) {
  return deleteLibraryChapterDoc(
    PREMIUM_COLLECTION,
    PREMIUM_ROUTES,
    classId,
    subjectId,
    partId,
    chapterId
  );
}

export async function upsertPremiumLibraryTopic(
  path: { classId: string; subjectId: string; partId?: string | null; chapterId: string; topicId?: string },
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
  topicId: string
) {
  return mutateCourseLibraryClass(PREMIUM_COLLECTION, PREMIUM_ROUTES, classId, (cls) => {
    const { container, error } = getSubjectChapterList(cls, subjectId, partId);
    if (error || !container) return error || 'Chapter not found.';
    const ch = container.chapters.find((c) => c.id === chapterId);
    if (!ch) return 'Chapter not found.';
    const tp = ch.topics.find((t) => t.id === topicId);
    if (!tp) return 'Topic not found.';
    tp.isFreePreview = !tp.isFreePreview;
  });
}

export async function deletePremiumLibraryTopic(
  classId: string,
  subjectId: string,
  partId: string | null,
  chapterId: string,
  topicId: string
) {
  return mutateCourseLibraryClass(PREMIUM_COLLECTION, PREMIUM_ROUTES, classId, (cls) => {
    const { container, error } = getSubjectChapterList(cls, subjectId, partId);
    if (error || !container) return error || 'Chapter not found.';
    const ch = container.chapters.find((c) => c.id === chapterId);
    if (!ch) return 'Chapter not found.';
    ch.topics = ch.topics.filter((t) => t.id !== topicId).map((t, i) => ({ ...t, order: i }));
  });
}

export async function reorderPremiumLibraryNode(
  kind: 'class' | 'subject' | 'part' | 'chapter' | 'topic',
  path: { classId: string; subjectId?: string; partId?: string | null; chapterId?: string },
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
 * Records a verified Razorpay enrollment for a Premium Course Library subject.
 */
export async function recordPremiumCoursePurchase(params: {
  paymentId: string;
  razorpayOrderId?: string;
  razorpaySignature?: string;
  classId: string;
  className: string;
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

    const courseId = makePremiumPurchaseKey(params.classId, params.subjectId);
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
        subjectId: params.subjectId,
        subjectName: params.subjectName,
        title: `${params.className} — ${params.subjectName}`,
        price: Number(params.price || 0),
        validity: params.validity || '1 Year Full Access',
        batchName: params.batchName || 'Premium Batch',
        medium: params.medium || 'Hindi / English',
        paymentId: params.paymentId,
        orderId: params.razorpayOrderId || '',
        purchasedAt: serverTimestamp(),
      });
    }

    await revalidateLibraryRoutes(PREMIUM_ROUTES);
    return {
      success: true,
      purchaseKey: courseId,
      message: `${params.className} · ${params.subjectName} unlocked successfully!`,
    };
  } catch (error: any) {
    console.error('Error recording premium purchase:', error);
    return {
      success: false,
      message: error?.message || 'Failed to record purchase.',
    };
  }
}
