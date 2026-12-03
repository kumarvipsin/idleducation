'use server';

import { z } from 'zod';
import { db } from '@/lib/firebase';
import { doc, getDoc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { getAllCoursesCategories } from './course-categories';
import { getPublicFreeCourseLibrary } from './free-courses';
import { listLibraryClasses } from '@/lib/course-library-firestore';
import { serializeFirestoreData } from './utils';
import { getVerifiedSessionUserProfile } from '@/lib/server-admin-auth';

export interface RegistrationCourseOption {
  id: string;
  label: string;
  classValue: string;
  subtitle?: string;
  group: 'featured_exam' | 'primary_class' | 'other_class' | 'other_exam';
  requiresStream?: boolean;
  order: number;
}

const DEFAULT_FEATURED_EXAMS: RegistrationCourseOption[] = [
  {
    id: 'iit-jee',
    label: 'IIT-JEE',
    classValue: 'IIT-JEE',
    subtitle: 'Main & Advanced',
    group: 'featured_exam',
    order: 1,
  },
  {
    id: 'neet',
    label: 'NEET',
    classValue: 'NEET',
    subtitle: 'Medical Entrance',
    group: 'featured_exam',
    order: 2,
  },
];

const DEFAULT_PRIMARY_CLASSES: RegistrationCourseOption[] = [
  {
    id: 'class-9',
    label: 'Class 9',
    classValue: 'Class 9',
    group: 'primary_class',
    order: 9,
  },
  {
    id: 'class-10',
    label: 'Class 10',
    classValue: 'Class 10',
    group: 'primary_class',
    order: 10,
  },
  {
    id: 'class-11',
    label: 'Class 11',
    classValue: 'Class 11',
    group: 'primary_class',
    requiresStream: true,
    order: 11,
  },
  {
    id: 'class-12',
    label: 'Class 12',
    classValue: 'Class 12',
    group: 'primary_class',
    requiresStream: true,
    order: 12,
  },
];

const DEFAULT_OTHER_CLASSES: RegistrationCourseOption[] = [
  { id: 'class-4', label: 'Class 4', classValue: 'Class 4', group: 'other_class', order: 4 },
  { id: 'class-5', label: 'Class 5', classValue: 'Class 5', group: 'other_class', order: 5 },
  { id: 'class-6', label: 'Class 6', classValue: 'Class 6', group: 'other_class', order: 6 },
  { id: 'class-7', label: 'Class 7', classValue: 'Class 7', group: 'other_class', order: 7 },
  { id: 'class-8', label: 'Class 8', classValue: 'Class 8', group: 'other_class', order: 8 },
  {
    id: 'class-12-pass',
    label: 'Class 12 PASS',
    classValue: 'Class 12 PASS',
    subtitle: 'Dropper & Repeater',
    group: 'other_class',
    order: 13,
  },
];

const DEFAULT_OTHER_EXAMS: RegistrationCourseOption[] = [
  { id: 'cuet', label: 'CUET (UG)', classValue: 'CUET (UG)', subtitle: 'Central Universities Entrance', group: 'other_exam', order: 1 },
  { id: 'cbse-board', label: 'CBSE Board', classValue: 'CBSE Board', subtitle: 'Classes 9–12 NCERT & PYQs', group: 'other_exam', order: 2 },
  { id: 'olympiad', label: 'Olympiad', classValue: 'Olympiad', subtitle: 'Foundation & Competitive', group: 'other_exam', order: 3 },
  { id: 'gate', label: 'GATE', classValue: 'GATE', subtitle: 'Engineering Graduate Exam', group: 'other_exam', order: 4 },
  { id: 'clat', label: 'CLAT', classValue: 'CLAT', subtitle: 'Law Entrance Preparation', group: 'other_exam', order: 5 },
  { id: 'ssc', label: 'SSC', classValue: 'SSC', subtitle: 'Government Exams', group: 'other_exam', order: 6 },
  { id: 'delhi-police', label: 'Delhi Police', classValue: 'Delhi Police', subtitle: 'State & Constable Exams', group: 'other_exam', order: 7 },
  { id: 'nios', label: 'NIOS', classValue: 'NIOS', subtitle: 'Open Schooling', group: 'other_exam', order: 8 },
];

function normalizeKey(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function extractClassNum(label: string): number | null {
  const match = label.match(/\bclass\s*(\d{1,2})\b/i);
  if (!match) return null;
  const num = Number.parseInt(match[1], 10);
  return Number.isFinite(num) ? num : null;
}

/**
 * Fetches active classes and courses across IDL catalogs for the student registration picker.
 */
export async function getRegistrationCourseCatalog(): Promise<{
  success: boolean;
  data: RegistrationCourseOption[];
}> {
  const catalog: RegistrationCourseOption[] = [
    ...DEFAULT_FEATURED_EXAMS,
    ...DEFAULT_PRIMARY_CLASSES,
    ...DEFAULT_OTHER_CLASSES,
    ...DEFAULT_OTHER_EXAMS,
  ];
  const seenKeys = new Set(catalog.map((item) => normalizeKey(item.label)));

  const pushDynamicOption = (rawLabel: string, orderHint = 50, subtitle?: string) => {
    const label = rawLabel.trim();
    if (!label) return;
    const key = normalizeKey(label);
    if (!key || seenKeys.has(key)) return;
    // Skip generic navigation wrapper buckets rather than real target classes/courses
    if (key === 'free courses' || key === 'premium courses' || key === 'all classes') return;

    seenKeys.add(key);
    const classNum = extractClassNum(label);
    const isSeniorSchool = classNum === 11 || classNum === 12;

    catalog.push({
      id: `dyn-${key.replace(/\s+/g, '-')}`,
      label,
      classValue: label,
      subtitle,
      group: classNum !== null ? 'other_class' : 'other_exam',
      requiresStream: isSeniorSchool,
      order: classNum ?? orderHint,
    });
  };

  try {
    const [categoriesRes, freeLibRes, premiumLibRes] = await Promise.allSettled([
      getAllCoursesCategories(),
      getPublicFreeCourseLibrary(),
      listLibraryClasses('premiumCourseLibrary'),
    ]);

    if (categoriesRes.status === 'fulfilled' && categoriesRes.value.success) {
      for (const cat of categoriesRes.value.data) {
        pushDynamicOption(cat.name, cat.order || 50);
        for (const sub of cat.subItems || []) {
          pushDynamicOption(sub.label, sub.order || 50);
        }
      }
    }

    if (freeLibRes.status === 'fulfilled' && freeLibRes.value.success) {
      for (const cls of freeLibRes.value.data) {
        pushDynamicOption(cls.name, cls.order || 50);
      }
    }

    if (premiumLibRes.status === 'fulfilled' && premiumLibRes.value.success) {
      for (const cls of premiumLibRes.value.data) {
        pushDynamicOption(cls.name, cls.order || 50);
      }
    }
  } catch (error) {
    console.error('Error building dynamic registration course catalog:', error);
  }

  return { success: true, data: catalog };
}

const courseSelectionSchema = z.object({
  studentClass: z.string().trim().min(1, 'Please select your class or course.'),
  selectedCourse: z.string().trim().min(1, 'Please select your class or course.'),
  selectedStream: z.string().trim().optional().nullable(),
});

export type CourseSelectionInput = z.infer<typeof courseSelectionSchema>;

/**
 * Persists a signed-in student's selected class, course, and optional stream to Firestore.
 */
export async function saveOwnCourseSelection(input: CourseSelectionInput) {
  const sessionUser = await getVerifiedSessionUserProfile();
  if (!sessionUser) {
    return { success: false, message: 'Unauthorized: Please sign in again.' };
  }

  const parsed = courseSelectionSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.errors[0]?.message || 'Invalid course selection.',
    };
  }

  const { studentClass, selectedCourse, selectedStream } = parsed.data;

  try {
    const userDocRef = doc(db, 'users', sessionUser.uid);
    const updatePayload = {
      studentClass,
      selectedCourse,
      selectedStream: selectedStream?.trim() || '',
      courseSelectedAt: serverTimestamp(),
    };

    await updateDoc(userDocRef, updatePayload);
    const updatedSnap = await getDoc(userDocRef);

    if (updatedSnap.exists()) {
      const updatedUser = {
        ...serializeFirestoreData(updatedSnap.data()),
        uid: sessionUser.uid,
        email: updatedSnap.data()?.email || sessionUser.email,
      };
      return {
        success: true,
        message: 'Course preference saved.',
        user: updatedUser,
      };
    }

    return {
      success: true,
      message: 'Course preference saved.',
      user: {
        ...sessionUser,
        studentClass,
        selectedCourse,
        selectedStream: selectedStream?.trim() || '',
      },
    };
  } catch (error) {
    console.error('Error saving student course selection:', error);
    return { success: false, message: 'Failed to save selected course.' };
  }
}
