'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/auth-context';
import { getPublicFreeCourseLibrary } from '@/app/actions';
import { getPublicPremiumCourseLibrary } from '@/app/actions/premium-courses';
import {
  filterLibraryClassCourses,
  getCourseCoverThumbnail,
} from '@/lib/course-library';
import type { TFreeLibraryClass, TPremiumLibraryClass } from '@/app/actions/types';
import { CourseCard } from '@/components/course-card';
import { Skeleton } from '@/components/ui/skeleton';
import { StudentEmptyState } from '@/components/student/student-empty-state';
import { StudentUnderlineTabs } from '@/components/student/student-underline-tabs';

type OurCoursesTab = 'premium' | 'free';

interface CatalogCourseCard {
  id: string;
  type: OurCoursesTab;
  title: string;
  className: string;
  medium: string;
  subjectSummary: string;
  thumbnailUrl?: string;
  price?: number;
  originalPrice?: number;
  isPurchased?: boolean;
  href: string;
}

const TABS: Array<{ id: OurCoursesTab; label: string }> = [
  { id: 'premium', label: 'Premium Courses' },
  { id: 'free', label: 'Free Courses' },
];

export default function StudentOurCoursesPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<OurCoursesTab>('premium');
  const [premiumLibrary, setPremiumLibrary] = useState<TPremiumLibraryClass[]>([]);
  const [freeLibrary, setFreeLibrary] = useState<TFreeLibraryClass[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    if (authLoading) return;

    const loadCatalog = async () => {
      setLoading(true);
      try {
        const [premRes, freeRes] = await Promise.all([
          getPublicPremiumCourseLibrary(),
          getPublicFreeCourseLibrary(),
        ]);

        if (!mounted) return;
        setPremiumLibrary(
          premRes?.success && Array.isArray(premRes.data) ? premRes.data : []
        );
        setFreeLibrary(
          freeRes?.success && Array.isArray(freeRes.data) ? freeRes.data : []
        );
      } catch {
        if (mounted) {
          setPremiumLibrary([]);
          setFreeLibrary([]);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void loadCatalog();
    return () => {
      mounted = false;
    };
  }, [authLoading]);

  const studentClassKey = (user?.studentClass || '').trim().toLowerCase();

  const premiumCourses = useMemo<CatalogCourseCard[]>(() => {
    const items: CatalogCourseCard[] = [];
    for (const cls of premiumLibrary) {
      const classLabel = cls.name || 'Class';
      if (studentClassKey && classLabel.trim().toLowerCase() !== studentClassKey) {
        continue;
      }
      const courseGroups = filterLibraryClassCourses(cls as any, '');
      for (const course of courseGroups) {
        const premCourse = course as any;
        const subjectCount = course.subjects.length;
        items.push({
          id: `${cls.id}::${course.id}`,
          type: 'premium',
          title: course.name || 'Premium Course',
          className: classLabel,
          medium: course.medium || 'English',
          subjectSummary:
            subjectCount > 0
              ? `${subjectCount} ${subjectCount === 1 ? 'Subject' : 'Subjects'}`
              : 'Complete Batch',
          thumbnailUrl: getCourseCoverThumbnail(course),
          price: typeof premCourse.price === 'number' ? premCourse.price : 0,
          originalPrice:
            typeof premCourse.originalPrice === 'number' ? premCourse.originalPrice : 0,
          isPurchased: Boolean(premCourse.isPurchased),
          href: `/premium-courses/course/${encodeURIComponent(course.id)}?class=${encodeURIComponent(classLabel)}`,
        });
      }
    }
    return items;
  }, [premiumLibrary, studentClassKey]);

  const freeCourses = useMemo<CatalogCourseCard[]>(() => {
    const items: CatalogCourseCard[] = [];
    for (const cls of freeLibrary) {
      const classLabel = cls.name || 'Class';
      if (studentClassKey && classLabel.trim().toLowerCase() !== studentClassKey) {
        continue;
      }
      const courseGroups = filterLibraryClassCourses(cls, '');
      for (const course of courseGroups) {
        const subjectCount = course.subjects.length;
        items.push({
          id: `${cls.id}::${course.id}`,
          type: 'free',
          title: course.name || 'Free Course',
          className: classLabel,
          medium: course.medium || 'English',
          subjectSummary:
            subjectCount > 0
              ? `${subjectCount} ${subjectCount === 1 ? 'Subject' : 'Subjects'}`
              : 'All Chapters Included',
          thumbnailUrl: getCourseCoverThumbnail(course),
          href: `/free-courses/course/${encodeURIComponent(course.id)}?class=${encodeURIComponent(classLabel)}`,
        });
      }
    }
    return items;
  }, [freeLibrary, studentClassKey]);

  const activeCourses = activeTab === 'premium' ? premiumCourses : freeCourses;

  return (
    <div className="w-full min-h-[calc(100svh-140px)] flex flex-col bg-white antialiased">
      {/* 2-Column Full-Width Split Tabs: Premium Courses | Free Courses */}
      <StudentUnderlineTabs
        tabs={TABS}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        ariaLabel="Our Courses sections"
      />

      {/* Section Content */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5 pt-6">
          {[...Array(3)].map((_, idx) => (
            <div
              key={idx}
              className="rounded-[14px] border border-[#E8EDF3] bg-white overflow-hidden"
            >
              <Skeleton className="aspect-video w-full rounded-none" />
              <div className="p-4 space-y-2.5">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-5 w-4/5" />
                <Skeleton className="h-9 w-full mt-2" />
              </div>
            </div>
          ))}
        </div>
      ) : activeCourses.length === 0 ? (
        <StudentEmptyState title="No Data Found" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5 pt-6">
          {activeCourses.map((course) => (
            <CourseCard
              key={course.id}
              id={course.id}
              type={course.type}
              isPurchased={course.isPurchased}
              thumbnailUrl={course.thumbnailUrl}
              courseClass={course.className}
              medium={course.medium}
              subject={course.subjectSummary}
              title={course.title}
              audience={`${course.className} • ${course.subjectSummary}`}
              price={course.price ?? 0}
              originalPrice={course.originalPrice ?? 0}
              onThumbnailClick={() => router.push(course.href)}
              onTitleClick={() => router.push(course.href)}
              {...(course.type === 'premium'
                ? {
                    renderExploreTrigger: (btn: React.ReactNode) => (
                      <Link href={course.href} className="inline-flex">
                        {btn}
                      </Link>
                    ),
                  }
                : {})}
            />
          ))}
        </div>
      )}
    </div>
  );
}
