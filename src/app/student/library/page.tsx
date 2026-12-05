'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-context';
import { getStudentEnrolledCourses } from '@/app/actions';
import { CourseCard } from '@/components/course-card';
import { Skeleton } from '@/components/ui/skeleton';
import { StudentEmptyState } from '@/components/student/student-empty-state';
import { StudentUnderlineTabs } from '@/components/student/student-underline-tabs';

type MyLibrarySectionTab = 'courses' | 'ebook' | 'test-series';

interface EnrolledPurchasedCourseItem {
  id: string;
  title: string;
  class?: string;
  subject?: string;
  medium?: string;
  batchName?: string;
  validity?: string;
  price?: number;
  originalPrice?: number;
  coverImageUrl?: string;
  courseHref?: string;
  category?: string;
  type?: string;
}

const MY_LIBRARY_TABS: Array<{ id: MyLibrarySectionTab; label: string }> = [
  { id: 'courses', label: 'My Courses' },
  { id: 'ebook', label: 'E-Book' },
  { id: 'test-series', label: 'Test Series' },
];

export default function StudentLibraryPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<MyLibrarySectionTab>('courses');
  const [purchasedCourses, setPurchasedCourses] = useState<EnrolledPurchasedCourseItem[]>([]);
  const [purchasedEbooks] = useState<EnrolledPurchasedCourseItem[]>([]);
  const [purchasedTestSeries] = useState<EnrolledPurchasedCourseItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    if (authLoading) return;

    const loadPurchasedCourses = async () => {
      if (!user?.uid) {
        if (isMounted) {
          setPurchasedCourses([]);
          setLoading(false);
        }
        return;
      }

      setLoading(true);
      try {
        const res = await getStudentEnrolledCourses(user.uid);
        if (!isMounted) return;
        if (res?.success && Array.isArray(res.data)) {
          setPurchasedCourses(res.data as EnrolledPurchasedCourseItem[]);
        } else {
          setPurchasedCourses([]);
        }
      } catch (err) {
        console.error('Error loading purchased student library courses:', err);
        if (isMounted) setPurchasedCourses([]);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    void loadPurchasedCourses();
    return () => {
      isMounted = false;
    };
  }, [user?.uid, authLoading]);

  const visibleItems =
    activeTab === 'courses'
      ? purchasedCourses
      : activeTab === 'ebook'
        ? purchasedEbooks
        : purchasedTestSeries;

  return (
    <div className="w-full min-h-[calc(100svh-140px)] flex flex-col bg-white antialiased">
      {/* 3-Column Clean Switch Bar: Courses | E-Book | Test Series */}
      <StudentUnderlineTabs
        tabs={MY_LIBRARY_TABS}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        ariaLabel="My Library sections"
      />

      {/* Section Content */}
      {loading && activeTab === 'courses' ? (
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
      ) : visibleItems.length === 0 ? (
        <StudentEmptyState title="No Data Found" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5 pt-6">
          {visibleItems.map((course) => {
            const targetHref = course.courseHref || '/premium-courses';
            const validThumb =
              course.coverImageUrl &&
              (course.coverImageUrl.startsWith('http') || course.coverImageUrl.startsWith('/'))
                ? course.coverImageUrl
                : undefined;

            return (
              <CourseCard
                key={course.id}
                id={course.id}
                type="premium"
                isPurchased={true}
                thumbnailUrl={validThumb}
                courseClass={course.class || 'Premium Batch'}
                medium={course.medium || 'English'}
                subject={course.subject || course.batchName}
                title={course.title}
                audience={course.batchName || course.class}
                price={typeof course.price === 'number' ? course.price : 0}
                originalPrice={typeof course.originalPrice === 'number' ? course.originalPrice : 0}
                onThumbnailClick={() => router.push(targetHref)}
                onTitleClick={() => router.push(targetHref)}
                renderExploreTrigger={(btn) => (
                  <Link href={targetHref} className="inline-flex">
                    {btn}
                  </Link>
                )}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
