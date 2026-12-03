'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Building2, Crown, PlayCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/context/auth-context';
import { getPublicFreeCourseLibrary, getStudentEnrolledCourses } from '@/app/actions';
import {
  SelectCourseDialog,
  formatStudentCourseLabel,
} from '@/components/student/select-course-flow';

interface EnrolledCourseItem {
  id: string;
  title: string;
  subject?: string;
  batchName?: string;
  courseHref?: string;
}

export default function StudentDashboard() {
  const { user, loading: authLoading } = useAuth();
  const [premiumCourses, setPremiumCourses] = useState<EnrolledCourseItem[]>([]);
  const [freeCoursesCount, setFreeCoursesCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isCoursePickerOpen, setIsCoursePickerOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;
    if (authLoading) return;

    const loadDashboardData = async () => {
      setLoading(true);
      try {
        const [enrolledRes, freeLibRes] = await Promise.all([
          user?.uid ? getStudentEnrolledCourses(user.uid) : Promise.resolve({ success: true, data: [] }),
          getPublicFreeCourseLibrary(),
        ]);

        if (!isMounted) return;

        if (enrolledRes?.success && Array.isArray(enrolledRes.data)) {
          setPremiumCourses(enrolledRes.data as EnrolledCourseItem[]);
        }
        if (freeLibRes?.success && Array.isArray(freeLibRes.data)) {
          const totalFree = freeLibRes.data.reduce(
            (sum, cls) => sum + (Array.isArray(cls.courses) ? cls.courses.length : 0),
            0
          );
          setFreeCoursesCount(totalFree);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadDashboardData();
    return () => {
      isMounted = false;
    };
  }, [user?.uid, authLoading]);

  const displayName = (user?.name || user?.email?.split('@')[0] || 'Student').trim();
  const selectedCourseLabel = formatStudentCourseLabel(user);

  return (
    <div className="w-full max-w-5xl mx-auto space-y-5 antialiased">
      {/* 1. Course Selection Bar */}
      <section className="bg-white border border-[#E8EDF3] rounded-lg px-5 py-3.5 sm:px-6 sm:py-4 flex items-center">
        <button
          type="button"
          onClick={() => setIsCoursePickerOpen(true)}
          className="inline-flex items-center gap-2 rounded-md border border-[#C7DBFC] bg-[#EFF6FF] hover:bg-[#E1ECFE] px-3 py-1.5 text-xs font-semibold text-[#155EEF] transition-colors cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5 shrink-0" />
          <span>{selectedCourseLabel || 'Select Class / Course'}</span>
          <span className="text-[11px] font-medium text-[#3B62A8] underline underline-offset-2 ml-0.5">
            Change
          </span>
        </button>
      </section>

      {/* 2. Plain White Summary Strip Separated by Thin Hairlines */}
      <section className="bg-white border border-[#E8EDF3] rounded-lg grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#E8EDF3]">
        <div className="px-6 py-5 sm:px-7">
          <p className="text-xs font-medium text-[#64748B]">Premium Enrolled</p>
          {loading ? (
            <Skeleton className="h-7 w-14 mt-1.5" />
          ) : (
            <p className="text-2xl font-semibold text-[#0B1B43] mt-1 tabular-nums">
              {premiumCourses.length}
            </p>
          )}
          <Link
            href="/student/courses"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline mt-2"
          >
            View premium batches <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="px-6 py-5 sm:px-7">
          <p className="text-xs font-medium text-[#64748B]">Free Courses Available</p>
          {loading ? (
            <Skeleton className="h-7 w-14 mt-1.5" />
          ) : (
            <p className="text-2xl font-semibold text-[#0B1B43] mt-1 tabular-nums">
              {freeCoursesCount}
            </p>
          )}
          <Link
            href="/free-courses"
            className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline mt-2"
          >
            Watch free lectures <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="px-6 py-5 sm:px-7 min-w-0">
          <p className="text-xs font-medium text-[#64748B]">Account</p>
          <p className="text-base font-semibold text-[#0B1B43] mt-1.5 truncate">
            {displayName}
          </p>
          <Link
            href="/student/profile"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline mt-2"
          >
            View &amp; edit profile <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </section>

      {/* 3. My Courses Section (1st Premium Courses, 2nd Free Courses — separated cleanly by lines) */}
      <section className="bg-white border border-[#E8EDF3] rounded-lg divide-y divide-[#E8EDF3]">
        <div className="px-6 py-4 sm:px-8 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-[15px] font-semibold tracking-tight text-[#0B1B43]">
              My Courses
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Choose between your Premium Courses, Free Courses, and Offline Courses.
            </p>
          </div>
          <Link
            href="/student/courses"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline shrink-0"
          >
            Open My Courses <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* 1st Option: Premium Courses */}
        <div className="px-6 py-5 sm:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="h-9 w-9 rounded-lg border border-[#E8EDF3] bg-[#F8FAFC] text-[#102A68] flex items-center justify-center shrink-0 mt-0.5">
              <Crown className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-[#0B1B43]">
                1. Premium Courses
              </h3>
              <p className="text-xs text-[#64748B] mt-0.5">
                {loading
                  ? 'Checking your enrolled premium courses...'
                  : premiumCourses.length > 0
                    ? `You are enrolled in ${premiumCourses.length} premium ${premiumCourses.length === 1 ? 'course' : 'courses'}.`
                    : 'No premium courses enrolled yet. Explore structured batches.'}
              </p>
            </div>
          </div>

          <Link
            href={premiumCourses[0]?.courseHref || '/premium-courses'}
            className="shrink-0"
          >
            <Button
              size="sm"
              className="h-9 px-4 rounded-md bg-[#102A68] hover:bg-[#0c2255] text-white text-xs font-medium shadow-none cursor-pointer"
            >
              {premiumCourses.length > 0 ? 'Continue Premium' : 'Explore Premium Courses'}
              <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
            </Button>
          </Link>
        </div>

        {/* 2nd Option: Free Courses */}
        <div className="px-6 py-5 sm:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="h-9 w-9 rounded-lg border border-[#E8EDF3] bg-[#F8FAFC] text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
              <PlayCircle className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-[#0B1B43]">
                2. Free Courses
              </h3>
              <p className="text-xs text-[#64748B] mt-0.5">
                {loading
                  ? 'Loading free courses...'
                  : freeCoursesCount > 0
                    ? `${freeCoursesCount} free ${freeCoursesCount === 1 ? 'course is' : 'courses are'} ready to watch without purchasing.`
                    : 'Access free recorded lessons and chapter playlists.'}
              </p>
            </div>
          </div>

          <Link href="/free-courses" className="shrink-0">
            <Button
              size="sm"
              variant="outline"
              className="h-9 px-4 rounded-md border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#0B1B43] text-xs font-medium shadow-none cursor-pointer"
            >
              Browse Free Courses
              <ArrowRight className="w-3.5 h-3.5 ml-1.5 text-emerald-700" />
            </Button>
          </Link>
        </div>

        {/* 3rd Option: Offline Courses */}
        <div className="px-6 py-5 sm:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="h-9 w-9 rounded-lg border border-[#E8EDF3] bg-[#F8FAFC] text-[#EA580C] flex items-center justify-center shrink-0 mt-0.5">
              <Building2 className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-[#0B1B43]">
                3. Offline Courses
              </h3>
              <p className="text-xs text-[#64748B] mt-0.5">
                {user?.branchName
                  ? `Explore classroom batches at ${user.branchName} and other IDL offline centres.`
                  : 'Explore classroom batches across IDL offline centres in Delhi.'}
              </p>
            </div>
          </div>

          <Link href="/student/courses?tab=offline" className="shrink-0">
            <Button
              size="sm"
              variant="outline"
              className="h-9 px-4 rounded-md border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#0B1B43] text-xs font-medium shadow-none cursor-pointer"
            >
              Browse Offline Courses
              <ArrowRight className="w-3.5 h-3.5 ml-1.5 text-[#EA580C]" />
            </Button>
          </Link>
        </div>
      </section>

      <SelectCourseDialog
        open={isCoursePickerOpen}
        onOpenChange={setIsCoursePickerOpen}
      />
    </div>
  );
}
