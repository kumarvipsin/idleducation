import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { getPublicFreeCourseLibrary } from '@/app/actions/free-courses';
import {
  filterLibraryClassCourses,
  slugifyLibraryNode,
  type CourseLibraryGroup,
} from '@/lib/course-library';
import { CourseDetailView } from '@/components/course-library/course-detail-view';

export const dynamic = 'force-dynamic';

interface CourseDetailPageProps {
  params: Promise<{ courseId: string }>;
  searchParams: Promise<{ class?: string }>;
}

function safeDecodeParam(value?: string): string {
  if (!value) return '';
  try {
    return decodeURIComponent(value).trim();
  } catch {
    return value.trim();
  }
}

async function resolvePublicCourse(
  rawCourseId: string,
  rawClass?: string
): Promise<{ className: string; course: CourseLibraryGroup } | null> {
  const courseId = safeDecodeParam(rawCourseId);
  if (!courseId) return null;

  const { data: library } = await getPublicFreeCourseLibrary();
  const classes = Array.isArray(library) ? library : [];
  const preferredClass = safeDecodeParam(rawClass).toLowerCase();

  const searchClasses = preferredClass
    ? [
        ...classes.filter((c) => c.name.toLowerCase().trim() === preferredClass),
        ...classes.filter((c) => c.name.toLowerCase().trim() !== preferredClass),
      ]
    : classes;

  const targetLower = courseId.toLowerCase();
  for (const cls of searchClasses) {
    const courses = filterLibraryClassCourses(cls, '');
    const matched = courses.find(
      (c) =>
        c.id === courseId ||
        c.id.toLowerCase() === targetLower ||
        slugifyLibraryNode(c.name) === targetLower
    );
    if (matched) {
      return { className: cls.name, course: matched };
    }
  }

  return null;
}

export async function generateMetadata({
  params,
  searchParams,
}: CourseDetailPageProps): Promise<Metadata> {
  const [{ courseId }, resolvedSearch] = await Promise.all([params, searchParams]);
  const found = await resolvePublicCourse(courseId, resolvedSearch?.class);
  if (!found) {
    return {
      title: 'Course Details | Free Courses - IDL Education',
    };
  }
  return {
    title: `${found.course.name} (${found.className}) | IDL Education`,
    description:
      found.course.description ||
      `${found.course.name} in ${found.course.medium} medium for ${found.className}.`,
  };
}

export default async function FreeCourseDetailPage({
  params,
  searchParams,
}: CourseDetailPageProps) {
  const [{ courseId }, resolvedSearch] = await Promise.all([params, searchParams]);
  const found = await resolvePublicCourse(courseId, resolvedSearch?.class);

  if (!found) {
    return (
      <div className="bg-[#F6F8FC] dark:bg-slate-950 min-h-[70vh] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full rounded-2xl border border-[#DCE4F0] dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-center space-y-3 shadow-xs">
          <div className="w-11 h-11 rounded-xl bg-[#EFF6FF] text-[#155EEF] flex items-center justify-center mx-auto">
            <BookOpen className="w-5 h-5" />
          </div>
          <h1 className="text-[17px] font-bold text-[#0B1F4B] dark:text-white">
            Course details not found
          </h1>
          <p className="text-[13px] text-slate-500 dark:text-slate-400">
            This course may have been moved or removed. Browse all available batches in Free Courses.
          </p>
          <Link
            href="/free-courses"
            className="h-10 px-5 rounded-[5px] bg-[#0B1F4B] hover:bg-[#155EEF] text-white text-[12.5px] font-bold inline-flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Free Courses</span>
          </Link>
        </div>
      </div>
    );
  }

  return <CourseDetailView className={found.className} course={found.course} />;
}
