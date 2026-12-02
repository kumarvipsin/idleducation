import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowLeft, Crown } from 'lucide-react';
import { getPublicPremiumCourseLibrary } from '@/app/actions/premium-courses';
import { resolveCourseInLibrary } from '@/lib/course-library';
import { CourseDetailView } from '@/components/course-library/course-detail-view';

export const dynamic = 'force-dynamic';

interface CourseDetailPageProps {
  params: Promise<{ courseId: string }>;
  searchParams: Promise<{ class?: string }>;
}

async function resolvePublicCourse(rawCourseId: string, rawClass?: string) {
  const { data: library } = await getPublicPremiumCourseLibrary();
  return resolveCourseInLibrary(Array.isArray(library) ? library : [], rawCourseId, rawClass);
}

export async function generateMetadata({
  params,
  searchParams,
}: CourseDetailPageProps): Promise<Metadata> {
  const [{ courseId }, resolvedSearch] = await Promise.all([params, searchParams]);
  const found = await resolvePublicCourse(courseId, resolvedSearch?.class);
  if (!found) {
    return {
      title: 'Course Details | Premium Courses - IDL Education',
    };
  }
  return {
    title: `${found.course.name} (${found.className}) | Premium Courses - IDL Education`,
    description:
      found.course.description ||
      `${found.course.name} in ${found.course.medium} medium for ${found.className}.`,
  };
}

export default async function PremiumCourseDetailPage({
  params,
  searchParams,
}: CourseDetailPageProps) {
  const [{ courseId }, resolvedSearch] = await Promise.all([params, searchParams]);
  const found = await resolvePublicCourse(courseId, resolvedSearch?.class);

  if (!found) {
    return (
      <div className="bg-[#F6F8FC] dark:bg-slate-950 min-h-[70vh] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full rounded-2xl border border-[#DCE4F0] dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-center space-y-3 shadow-xs">
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
            <Crown className="w-5 h-5" />
          </div>
          <h1 className="text-[17px] font-bold text-[#0B1F4B] dark:text-white">
            Course details not found
          </h1>
          <p className="text-[13px] text-slate-500 dark:text-slate-400">
            This premium batch may have been moved or removed. Browse all available batches in Premium Courses.
          </p>
          <Link
            href="/premium-courses"
            className="h-10 px-5 rounded-[5px] bg-[#0B1F4B] hover:bg-[#155EEF] text-white text-[12.5px] font-bold inline-flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Premium Courses</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <CourseDetailView
      mode="premium"
      classId={found.classId}
      className={found.className}
      course={found.course}
    />
  );
}
