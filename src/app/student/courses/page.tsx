'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Building2,
  Crown,
  MapPin,
  PlayCircle,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/auth-context';
import { getPublicFreeCourseLibrary, getStudentEnrolledCourses } from '@/app/actions';
import {
  filterLibraryClassCourses,
  getCourseCoverThumbnail,
} from '@/lib/course-library';
import { BRANCHES_DATA } from '@/data/branches-data';
import { normalizeBranchId } from '@/lib/branch-utils';
import type { TFreeLibraryClass } from '@/app/actions/types';
import { CourseCard } from '@/components/course-card';
import { Skeleton } from '@/components/ui/skeleton';

type CourseTab = 'premium' | 'free' | 'offline';

interface EnrolledPremiumCourseItem {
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
}

interface FreeCourseCardItem {
  id: string;
  title: string;
  className: string;
  medium: string;
  subjectSummary: string;
  thumbnailUrl?: string;
  courseHref: string;
}

const COURSE_TABS = [
  {
    id: 'premium' as const,
    label: 'Premium Courses',
    sectionTitle: 'Enrolled Batches',
    description: 'Access your enrolled batches, live programs, and structured study packs.',
    emptyTitle: 'No Premium Courses Yet',
    emptyDescription: 'Your purchased premium courses will appear here once enrolled.',
    icon: Crown,
    activeTabClass: 'border-[#1D4ED8] text-[#102A68]',
    activeIconClass: 'text-[#1D4ED8]',
    countBadgeClass: 'bg-[#EEF4FF] border-[#DBEAFE] text-[#1D4ED8]',
    emptyIconWrapClass: 'bg-[#EEF4FF] border-[#DBEAFE] text-[#1D4ED8]',
    emptyCtaHref: undefined,
    emptyCtaLabel: undefined,
  },
  {
    id: 'free' as const,
    label: 'Free Courses',
    sectionTitle: 'Available Free Courses',
    description: 'Learn with free recorded courses and chapter playlists at your own pace.',
    emptyTitle: 'No Free Courses Yet',
    emptyDescription: 'Explore our free learning resources and start learning at your own pace.',
    icon: PlayCircle,
    activeTabClass: 'border-[#059669] text-[#065F46]',
    activeIconClass: 'text-[#059669]',
    countBadgeClass: 'bg-emerald-50 border-emerald-200/80 text-[#059669]',
    emptyIconWrapClass: 'bg-emerald-50 border-emerald-200/70 text-[#059669]',
    emptyCtaHref: '/free-courses',
    emptyCtaLabel: 'Explore Free Courses',
  },
  {
    id: 'offline' as const,
    label: 'Offline Courses',
    sectionTitle: 'Offline Classroom Courses',
    description: 'Explore classroom batches across IDL Education offline learning centres.',
    emptyTitle: 'No Offline Courses Found',
    emptyDescription: 'Explore classroom batches at our Delhi offline centres.',
    icon: Building2,
    activeTabClass: 'border-[#EA580C] text-[#9A3412]',
    activeIconClass: 'text-[#EA580C]',
    countBadgeClass: 'bg-orange-50 border-orange-200/80 text-[#EA580C]',
    emptyIconWrapClass: 'bg-orange-50 border-orange-200/70 text-[#EA580C]',
    emptyCtaHref: '/branches',
    emptyCtaLabel: 'Explore Offline Centres',
  },
] as const;

function CoursesEmptyState({
  icon: Icon,
  iconWrapClass,
  title,
  description,
  ctaHref,
  ctaLabel,
}: {
  icon: LucideIcon;
  iconWrapClass: string;
  title: string;
  description: string;
  ctaHref?: string;
  ctaLabel?: string;
}) {
  return (
    <div className="min-h-[260px] sm:min-h-[290px] rounded-lg border border-[#E8EDF3] bg-[#F8FAFC]/55 px-6 py-10 flex flex-col items-center justify-center text-center">
      <div
        className={cn(
          'w-11 h-11 rounded-xl border flex items-center justify-center mb-3.5',
          iconWrapClass
        )}
      >
        <Icon className="w-5 h-5" />
      </div>
      <h2 className="text-[15px] sm:text-base font-semibold text-[#0B1B43]">
        {title}
      </h2>
      <p className="text-[13px] text-[#64748B] mt-1 max-w-md leading-relaxed">
        {description}
      </p>
      {ctaHref && ctaLabel && (
        <Link
          href={ctaHref}
          className="mt-4 h-9 px-4 rounded-lg border border-emerald-200 bg-emerald-50/80 hover:bg-emerald-100/70 text-[#059669] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
        >
          <span>{ctaLabel}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      )}
    </div>
  );
}

export default function StudentCoursesPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState<CourseTab>('premium');
  const [selectedOfflineBranch, setSelectedOfflineBranch] = useState<string>('ALL');
  const [premiumCourses, setPremiumCourses] = useState<EnrolledPremiumCourseItem[]>([]);
  const [freeLibrary, setFreeLibrary] = useState<TFreeLibraryClass[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const tabParam = new URLSearchParams(window.location.search).get('tab');
    if (tabParam === 'free' || tabParam === 'premium' || tabParam === 'offline') {
      setActiveTab(tabParam);
    }
  }, []);

  useEffect(() => {
    const userBranch = normalizeBranchId(user?.branchId || user?.branchName);
    if (!userBranch || userBranch === 'all') return;
    const matchedBranch = BRANCHES_DATA.find(
      (b) =>
        normalizeBranchId(b.id) === userBranch ||
        normalizeBranchId(b.name) === userBranch ||
        b.aliases.some((a) => normalizeBranchId(a) === userBranch)
    );
    if (matchedBranch) {
      setSelectedOfflineBranch(matchedBranch.id);
    }
  }, [user?.branchId, user?.branchName]);

  useEffect(() => {
    let isMounted = true;
    if (authLoading) return;

    const loadCourses = async () => {
      setLoading(true);
      try {
        const [enrolledRes, freeRes] = await Promise.all([
          user?.uid
            ? getStudentEnrolledCourses(user.uid)
            : Promise.resolve({ success: true, data: [] }),
          getPublicFreeCourseLibrary(),
        ]);

        if (!isMounted) return;

        if (enrolledRes?.success && Array.isArray(enrolledRes.data)) {
          setPremiumCourses(enrolledRes.data as EnrolledPremiumCourseItem[]);
        } else {
          setPremiumCourses([]);
        }

        if (freeRes?.success && Array.isArray(freeRes.data)) {
          setFreeLibrary(freeRes.data);
        } else {
          setFreeLibrary([]);
        }
      } catch (err) {
        console.error('Error loading student courses:', err);
        if (isMounted) {
          setPremiumCourses([]);
          setFreeLibrary([]);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    void loadCourses();
    return () => {
      isMounted = false;
    };
  }, [user?.uid, authLoading]);

  const handleTabChange = (tab: CourseTab) => {
    setActiveTab(tab);
    const url = new URL(window.location.href);
    url.searchParams.set('tab', tab);
    window.history.replaceState(null, '', url.toString());
  };

  const freeCourses = useMemo<FreeCourseCardItem[]>(() => {
    const studentClassKey = (user?.studentClass || '').trim().toLowerCase();
    const flattened: Array<FreeCourseCardItem & { priority: number }> = [];

    for (const cls of freeLibrary) {
      const classLabel = cls.name || 'Class 9';
      const matchesStudentClass =
        Boolean(studentClassKey) && classLabel.trim().toLowerCase() === studentClassKey;

      const courseGroups = filterLibraryClassCourses(cls, '');
      for (const course of courseGroups) {
        const subjectCount = course.subjects.length;
        const thumbUrl = getCourseCoverThumbnail(course);

        flattened.push({
          id: `${cls.id}::${course.id}`,
          title: course.name || 'Free Course',
          className: classLabel,
          medium: course.medium || 'English',
          subjectSummary:
            subjectCount > 0
              ? `${subjectCount} ${subjectCount === 1 ? 'Subject' : 'Subjects'}`
              : 'All Chapters Included',
          thumbnailUrl: thumbUrl,
          courseHref: `/free-courses/course/${encodeURIComponent(course.id)}?class=${encodeURIComponent(classLabel)}`,
          priority: matchesStudentClass ? 0 : 1,
        });
      }
    }

    return flattened.sort((a, b) => a.priority - b.priority);
  }, [freeLibrary, user?.studentClass]);

  const offlineCourses = useMemo(() => {
    const branches =
      selectedOfflineBranch === 'ALL'
        ? BRANCHES_DATA
        : BRANCHES_DATA.filter((b) => b.id === selectedOfflineBranch);

    return branches.flatMap((branch) =>
      branch.courses.map((course, index) => ({
        id: `${branch.id}::${index}`,
        branchId: branch.id,
        branchSlug: branch.slug,
        branchName: branch.name,
        shortName: branch.shortName,
        shortArea: branch.shortArea,
        timingsWeekday: branch.timingsWeekday,
        batchSize: branch.batchSize,
        ...course,
      }))
    );
  }, [selectedOfflineBranch]);

  const currentTab =
    COURSE_TABS.find((tab) => tab.id === activeTab) ?? COURSE_TABS[0];
  const activeCount =
    activeTab === 'premium'
      ? premiumCourses.length
      : activeTab === 'free'
        ? freeCourses.length
        : offlineCourses.length;

  return (
    <div className="w-full max-w-6xl mx-auto antialiased">
      <div className="bg-white border border-[#E8EDF3] rounded-xl shadow-[0_1px_2px_rgba(11,27,67,0.03)] overflow-hidden">
        {/* 1. Unified Horizontal Tab Bar (Premium Courses, Free Courses & Offline Courses) */}
        <div className="px-4 sm:px-7 border-b border-[#E8EDF3] flex items-center bg-white overflow-x-auto no-scrollbar">
          <div
            role="tablist"
            aria-label="Course Categories"
            className="flex items-center gap-5 sm:gap-7 h-12 sm:h-[52px]"
          >
            {COURSE_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = tab.id === activeTab;

              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleTabChange(tab.id)}
                  className={cn(
                    'h-full inline-flex items-center gap-2 text-[13.5px] sm:text-[14px] font-semibold border-b-2 whitespace-nowrap transition-colors cursor-pointer focus:outline-none',
                    isActive
                      ? tab.activeTabClass
                      : 'border-transparent text-[#64748B] hover:text-[#0B1B43]'
                  )}
                >
                  <Icon
                    className={cn(
                      'w-4 h-4 shrink-0',
                      isActive ? tab.activeIconClass : 'text-[#94A3B8]'
                    )}
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Single Active Tab Panel */}
        <section
          role="tabpanel"
          aria-label={currentTab.label}
          className="p-5 sm:p-7 space-y-5"
        >
          {/* Compact Section Header */}
          <div className="pb-4 border-b border-[#F1F5F9]">
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <h1 className="text-[15.5px] sm:text-base font-semibold tracking-tight text-[#0B1B43]">
                  {currentTab.sectionTitle}
                </h1>
                {!loading && activeCount > 0 && (
                  <span
                    className={cn(
                      'inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold border',
                      currentTab.countBadgeClass
                    )}
                  >
                    {activeCount} {activeCount === 1 ? 'Course' : 'Courses'}
                  </span>
                )}
              </div>
              <p className="text-[13px] text-[#64748B] mt-0.5 leading-snug">
                {currentTab.description}
              </p>
            </div>
          </div>

          {/* 3. Courses Grid OR Balanced Empty State */}
          {activeTab === 'offline' ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedOfflineBranch('ALL')}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer',
                    selectedOfflineBranch === 'ALL'
                      ? 'bg-[#FFF7ED] border-[#FDBA74] text-[#C2410C]'
                      : 'bg-[#F8FAFC] border-[#E8EDF3] text-[#64748B] hover:text-[#0B1B43]'
                  )}
                >
                  All Centres
                </button>
                {BRANCHES_DATA.map((branch) => (
                  <button
                    key={branch.id}
                    type="button"
                    onClick={() => setSelectedOfflineBranch(branch.id)}
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer',
                      selectedOfflineBranch === branch.id
                        ? 'bg-[#FFF7ED] border-[#FDBA74] text-[#C2410C]'
                        : 'bg-[#F8FAFC] border-[#E8EDF3] text-[#64748B] hover:text-[#0B1B43]'
                    )}
                  >
                    {branch.shortName}
                  </button>
                ))}
              </div>

              {offlineCourses.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
                  {offlineCourses.map((course) => (
                    <div
                      key={course.id}
                      className="rounded-[14px] border border-[#E8EDF3] bg-white hover:border-[#FDBA74] transition-colors flex flex-col justify-between p-4 sm:p-5 space-y-4"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="inline-flex items-center rounded-md bg-orange-50 border border-orange-200/80 px-2 py-0.5 text-[10.5px] font-semibold text-[#C2410C]">
                            {course.badge}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#155EEF]">
                            <Building2 className="w-3 h-3 shrink-0" />
                            {course.shortName}
                          </span>
                        </div>

                        <div>
                          <h3 className="text-[15px] font-semibold text-[#0B1B43] leading-snug">
                            {course.title}
                          </h3>
                          <p className="text-xs font-medium text-[#475E82] mt-0.5">
                            {course.classes}
                          </p>
                        </div>

                        <p className="text-xs text-[#64748B] leading-relaxed line-clamp-2">
                          {course.description}
                        </p>

                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {course.subjects.map((sub) => (
                            <span
                              key={sub}
                              className="rounded-md border border-[#E8EDF3] bg-[#F8FAFC] px-2 py-0.5 text-[10.5px] font-medium text-[#334E75]"
                            >
                              {sub}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-[#F1F5F9] space-y-2.5">
                        <div className="flex items-start gap-1.5 text-[11px] text-[#64748B]">
                          <MapPin className="w-3.5 h-3.5 text-[#94A3B8] shrink-0 mt-0.5" />
                          <span className="line-clamp-1">{course.shortArea}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <Link
                            href={`/branches/${course.branchSlug}`}
                            className="flex-1 h-8 px-3 rounded-lg border border-[#DCE4F0] bg-[#F8FAFC] hover:bg-white text-[#0B1B43] text-xs font-semibold inline-flex items-center justify-center transition-colors"
                          >
                            View Centre
                          </Link>
                          <Link
                            href="/book-demo"
                            className="flex-1 h-8 px-3 rounded-lg bg-[#102A68] hover:bg-[#0c2255] text-white text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors"
                          >
                            <span>Book Demo</span>
                            <ArrowRight className="w-3 h-3" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <CoursesEmptyState
                  icon={currentTab.icon}
                  iconWrapClass={currentTab.emptyIconWrapClass}
                  title={currentTab.emptyTitle}
                  description={currentTab.emptyDescription}
                  ctaHref={currentTab.emptyCtaHref}
                  ctaLabel={currentTab.emptyCtaLabel}
                />
              )}
            </div>
          ) : loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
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
          ) : activeTab === 'premium' ? (
            premiumCourses.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
                {premiumCourses.map((course) => {
                  const targetHref = course.courseHref || '/premium-courses';
                  const validThumb =
                    course.coverImageUrl &&
                    (course.coverImageUrl.startsWith('http') ||
                      course.coverImageUrl.startsWith('/'))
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
                      originalPrice={
                        typeof course.originalPrice === 'number' ? course.originalPrice : 0
                      }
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
            ) : (
              <CoursesEmptyState
                icon={currentTab.icon}
                iconWrapClass={currentTab.emptyIconWrapClass}
                title={currentTab.emptyTitle}
                description={currentTab.emptyDescription}
              />
            )
          ) : freeCourses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
              {freeCourses.map((course) => (
                <CourseCard
                  key={course.id}
                  id={course.id}
                  type="free"
                  thumbnailUrl={course.thumbnailUrl}
                  courseClass={course.className}
                  medium={course.medium}
                  subject={course.subjectSummary}
                  title={course.title}
                  audience={`${course.className} • ${course.subjectSummary}`}
                  onThumbnailClick={() => router.push(course.courseHref)}
                  onTitleClick={() => router.push(course.courseHref)}
                />
              ))}
            </div>
          ) : (
            <CoursesEmptyState
              icon={currentTab.icon}
              iconWrapClass={currentTab.emptyIconWrapClass}
              title={currentTab.emptyTitle}
              description={currentTab.emptyDescription}
              ctaHref={currentTab.emptyCtaHref}
              ctaLabel={currentTab.emptyCtaLabel}
            />
          )}
        </section>
      </div>
    </div>
  );
}
