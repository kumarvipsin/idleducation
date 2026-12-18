'use server';

import { revalidatePath } from 'next/cache';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { serializeFirestoreData } from './utils';
import { getServerAdminContext } from '@/lib/server-admin-auth';
import {
  buildDefaultCourseOfferingsCatalog,
  mergeCourseOfferingsWithDefaults,
  resolveCatalogProgramConfig,
  type CourseOfferingsCatalog,
} from '@/lib/course-offerings-config';
import type { ProgramKey, ProgramPageConfig } from '@/components/courses/program-catalog';

const COURSE_OFFERINGS_COLLECTION = 'siteSettings';
const COURSE_OFFERINGS_DOC_ID = 'courseOfferingsCatalog';

function sanitizeForFirestore<T>(val: T): T {
  if (Array.isArray(val)) {
    return val
      .filter((item) => item !== undefined)
      .map((item) => sanitizeForFirestore(item)) as unknown as T;
  }
  if (val && typeof val === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = sanitizeForFirestore(v);
      }
    }
    return out as T;
  }
  return val;
}

async function readCourseOfferingsCatalogFromDb(): Promise<CourseOfferingsCatalog> {
  try {
    const snap = await getDoc(doc(db, COURSE_OFFERINGS_COLLECTION, COURSE_OFFERINGS_DOC_ID));
    if (!snap.exists()) {
      return buildDefaultCourseOfferingsCatalog();
    }
    const serialized = serializeFirestoreData(snap.data()) as Partial<CourseOfferingsCatalog>;
    return mergeCourseOfferingsWithDefaults(serialized);
  } catch (error) {
    console.error('readCourseOfferingsCatalogFromDb error:', error);
    return buildDefaultCourseOfferingsCatalog();
  }
}

export async function getPublicCourseOfferingsAction(): Promise<{
  success: boolean;
  data: CourseOfferingsCatalog;
}> {
  const data = await readCourseOfferingsCatalogFromDb();
  return { success: true, data };
}

export async function getPublicProgramPageConfigAction(
  programKey: ProgramKey
): Promise<{
  config: ProgramPageConfig;
  catalog: CourseOfferingsCatalog;
}> {
  const catalog = await readCourseOfferingsCatalogFromDb();
  const config = resolveCatalogProgramConfig(catalog, programKey);
  return { config, catalog };
}

export async function getAdminCourseOfferingsAction(): Promise<{
  success: boolean;
  data?: CourseOfferingsCatalog;
  message?: string;
}> {
  const adminCtx = await getServerAdminContext();
  if (!adminCtx) {
    return { success: false, message: 'Unauthorized: Administrator session required.' };
  }
  const data = await readCourseOfferingsCatalogFromDb();
  return { success: true, data };
}

export async function saveCourseOfferingsCatalogAction(
  catalogInput: CourseOfferingsCatalog
): Promise<{
  success: boolean;
  data?: CourseOfferingsCatalog;
  message: string;
}> {
  try {
    const adminCtx = await getServerAdminContext();
    if (!adminCtx) {
      return { success: false, message: 'Unauthorized: Valid administrator session required.' };
    }
    if (adminCtx.isBranchAdmin) {
      return {
        success: false,
        message: 'Forbidden: Only Super Admin can publish global Courses We Offer changes.',
      };
    }

    const normalized = mergeCourseOfferingsWithDefaults(catalogInput);
    const payload = sanitizeForFirestore({
      ...normalized,
      updatedAt: new Date().toISOString(),
      updatedBy: adminCtx.email || adminCtx.uid,
      serverUpdatedAt: serverTimestamp(),
    });

    await setDoc(doc(db, COURSE_OFFERINGS_COLLECTION, COURSE_OFFERINGS_DOC_ID), payload, {
      merge: false,
    });

    revalidatePath('/');
    revalidatePath('/courses');
    revalidatePath('/courses/cbse');
    revalidatePath('/courses/jee');
    revalidatePath('/courses/neet');
    revalidatePath('/admin/courses');

    return {
      success: true,
      data: normalized,
      message: 'Courses We Offer catalog saved and published live.',
    };
  } catch (error: any) {
    console.error('saveCourseOfferingsCatalogAction error:', error);
    return {
      success: false,
      message: error?.message || 'Failed to save course offerings catalog.',
    };
  }
}

export async function resetCourseOfferingsCatalogAction(): Promise<{
  success: boolean;
  data?: CourseOfferingsCatalog;
  message: string;
}> {
  const defaults = buildDefaultCourseOfferingsCatalog();
  return saveCourseOfferingsCatalogAction(defaults);
}
