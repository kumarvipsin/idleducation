'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Atom,
  BookOpen,
  BookText,
  Calculator,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  FlaskConical,
  Globe,
  GraduationCap,
  Landmark,
  Languages,
  Layers,
  Play,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { CourseLibraryGroup } from '@/lib/course-library';
import { getCourseCoverThumbnail } from '@/lib/course-library';
import { CourseCardCoverMedia } from './course-cover-media';

/** Returns a crisp, consistent subject icon matched to common curriculum subject names. */
function renderSubjectIcon(subjectName: string, className = 'w-4 h-4') {
  const key = subjectName.toLowerCase();
  if (key.includes('math') || key.includes('calculus') || key.includes('algebra')) {
    return <Calculator className={className} strokeWidth={2} />;
  }
  if (key.includes('physic')) {
    return <Atom className={className} strokeWidth={2} />;
  }
  if (key.includes('science') || key.includes('chem') || key.includes('bio')) {
    return <FlaskConical className={className} strokeWidth={2} />;
  }
  if (key.includes('hindi') || key.includes('sanskrit') || key.includes('language')) {
    return <Languages className={className} strokeWidth={2} />;
  }
  if (key.includes('english') || key.includes('literature')) {
    return <BookText className={className} strokeWidth={2} />;
  }
  if (key.includes('politic') || key.includes('civics') || key.includes('history')) {
    return <Landmark className={className} strokeWidth={2} />;
  }
  if (key.includes('social') || key.includes('sst') || key.includes('geog')) {
    return <Globe className={className} strokeWidth={2} />;
  }
  if (key.includes('econ') || key.includes('commerc') || key.includes('account') || key.includes('business')) {
    return <TrendingUp className={className} strokeWidth={2} />;
  }
  return <BookOpen className={className} strokeWidth={2} />;
}

/** Shared IDL Blue icon well used consistently across Overview and Content subject items. */
function SubjectIconBadge({
  subjectName,
  className,
  iconClassName,
}: {
  subjectName: string;
  className?: string;
  iconClassName?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex items-center justify-center rounded-lg border border-[#DBEAFE] dark:border-blue-800/50 bg-[#EFF6FF] dark:bg-blue-950/55 text-[#155EEF] dark:text-blue-400 shrink-0 transition-colors duration-150',
        className
      )}
    >
      {renderSubjectIcon(subjectName, iconClassName)}
    </span>
  );
}

interface CourseDetailViewProps {
  className: string;
  course: CourseLibraryGroup;
}

export function CourseDetailView({ className, course }: CourseDetailViewProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'content'>('overview');
  const [expandedSubjectIds, setExpandedSubjectIds] = useState<string[]>(() =>
    course.subjects.slice(0, 2).map((s) => s.id)
  );

  const coverThumbUrl = useMemo(() => getCourseCoverThumbnail(course), [course]);
  const mainTitle = course.name;
  const subTitleLabel = course.badgeLabel?.trim() || '';
  const hasDistinctSubtitle =
    Boolean(subTitleLabel) && subTitleLabel.toLowerCase() !== mainTitle.trim().toLowerCase();
  const validityText = course.validity?.trim() || '';

  const coursePrice =
    typeof course.price === 'number' && Number.isFinite(course.price) && course.price >= 0
      ? course.price
      : 0;
  const courseOriginalPrice =
    typeof course.originalPrice === 'number' &&
    Number.isFinite(course.originalPrice) &&
    course.originalPrice >= 0
      ? course.originalPrice
      : 0;

  const totalChapters = useMemo(
    () =>
      course.subjects.reduce(
        (acc, subj) => acc + subj.parts.reduce((pAcc, part) => pAcc + part.chapters.length, 0),
        0
      ),
    [course.subjects]
  );

  const defaultStudySubject =
    course.subjects.find((s) => s.totalVideos > 0)?.name || course.subjects[0]?.name || '';

  const buildStudyUrl = (subjectName?: string) => {
    const params = new URLSearchParams();
    params.set('class', className);
    params.set('course', course.id);
    if (subjectName) params.set('subject', subjectName);
    return `/free-courses?${params.toString()}`;
  };

  const exploreHref = buildStudyUrl(defaultStudySubject);
  const classBrowseHref = `/free-courses?class=${encodeURIComponent(className)}`;

  const dispatchToOpenerOrFallback = (
    e: React.MouseEvent<HTMLAnchorElement>,
    targetUrl: string,
    payload: Record<string, unknown>
  ) => {
    if (typeof window === 'undefined') return;
    const openerWin = window.opener as Window | null;
    if (!openerWin || openerWin.closed) {
      return;
    }
    e.preventDefault();
    try {
      const sameOrigin = openerWin.location.origin === window.location.origin;
      if (sameOrigin && openerWin.location.pathname === '/free-courses') {
        openerWin.postMessage(payload, window.location.origin);
      } else {
        openerWin.location.href = targetUrl;
      }
      openerWin.focus();
      window.close();
      window.setTimeout(() => {
        if (!window.closed) {
          window.location.href = targetUrl;
        }
      }, 200);
    } catch {
      window.location.href = targetUrl;
    }
  };

  const handleOpenCourseInPreviousTab = (
    e: React.MouseEvent<HTMLAnchorElement>,
    subjectName?: string
  ) => {
    const targetSubject = subjectName || defaultStudySubject;
    dispatchToOpenerOrFallback(e, buildStudyUrl(targetSubject), {
      type: 'IDL_OPEN_COURSE_STUDY',
      className,
      courseId: course.id,
      subjectName: targetSubject,
    });
  };

  const handleBackToBrowseInPreviousTab = (
    e: React.MouseEvent<HTMLAnchorElement>,
    targetClass: string
  ) => {
    const targetUrl =
      targetClass.toUpperCase() === 'ALL' ? '/free-courses' : classBrowseHref;
    dispatchToOpenerOrFallback(e, targetUrl, {
      type: 'IDL_SELECT_CLASS_BROWSE',
      targetClass,
    });
  };

  const fallbackDescription = `Structured ${className}${
    course.stream ? ` (${course.stream})` : ''
  } ${course.name} batch in ${course.medium} medium covering ${course.subjects.length} ${
    course.subjects.length === 1 ? 'subject' : 'subjects'
  }, ${totalChapters} ${totalChapters === 1 ? 'chapter' : 'chapters'}, and ${
    course.totalVideos
  } ${course.totalVideos === 1 ? 'video lesson' : 'video lessons'} organized for focused exam preparation.`;

  const keyHighlights = useMemo(() => {
    const points: string[] = [
      `Complete chapter-wise coverage for ${className}${
        course.stream ? ` (${course.stream})` : ''
      } in ${course.medium} medium`,
      `Academic Session ${course.academicYear}${
        validityText ? ` · Validity: ${validityText}` : ' · Free Access Anytime'
      }`,
    ];
    if (course.subjects.length > 0) {
      points.push(
        `Subjects covered: ${course.subjects.map((s) => s.name).join(', ')}`
      );
    }
    points.push(
      `Organized into ${totalChapters} ${
        totalChapters === 1 ? 'chapter' : 'chapters'
      } and ${course.totalVideos} ${
        course.totalVideos === 1 ? 'video lesson' : 'video lessons'
      } for structured revision`
    );
    points.push('100% Free learning on Desktop and Mobile with instant subject navigation');
    return points;
  }, [className, course, validityText, totalChapters]);

  const toggleSubjectExpand = (subjId: string) => {
    setExpandedSubjectIds((prev) =>
      prev.includes(subjId) ? prev.filter((id) => id !== subjId) : [...prev, subjId]
    );
  };

  return (
    <div
      data-course-detail-page="true"
      className="bg-[#F6F8FC] dark:bg-slate-950 text-[#0B1F4B] dark:text-slate-100 min-h-[calc(100vh-80px)] pb-12"
    >
      <div className="max-w-[1160px] mx-auto px-3 sm:px-6 pt-4 sm:pt-6">
        {/* ── 1. CLEAN BREADCRUMB NAVIGATION ── */}
        <nav
          aria-label="Course details breadcrumb"
          className="flex items-center justify-between gap-3 flex-wrap mb-4 sm:mb-5 px-0.5"
        >
          <ol className="flex items-center flex-wrap gap-1.5 text-[12px] sm:text-[13px] font-medium text-slate-500 dark:text-slate-400">
            <li>
              <Link
                href="/free-courses"
                onClick={(e) => handleBackToBrowseInPreviousTab(e, 'ALL')}
                data-course-detail-back-all="true"
                className="hover:text-[#155EEF] transition-colors inline-flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All Courses</span>
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            </li>
            <li>
              <Link
                href={classBrowseHref}
                onClick={(e) => handleBackToBrowseInPreviousTab(e, className)}
                data-course-detail-back-class="true"
                className="hover:text-[#155EEF] transition-colors"
              >
                {className}
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            </li>
            <li className="font-semibold text-[#155EEF] dark:text-blue-400 truncate max-w-[200px] sm:max-w-xs">
              Details
            </li>
          </ol>
        </nav>

        {/* ── 2. TWO-COLUMN COURSE DETAIL WORKSPACE (Hero + Tabs Left · Sticky Card Right) ── */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_344px] gap-5 lg:gap-7 items-start">
          {/* ── DESKTOP TOP-LEFT HERO HEADER (Reference SS Style · Hidden on mobile to avoid duplication with top card) ── */}
          <section
            data-course-detail-hero="true"
            className="hidden lg:block lg:col-start-1 lg:row-start-1 rounded-2xl bg-gradient-to-br from-[#F4F8FF] via-[#EDF4FF] to-white dark:from-slate-900 dark:via-slate-900 dark:to-slate-900 border border-[#D4E4FA] dark:border-slate-800 p-6 shadow-[0_10px_28px_-16px_rgba(21,94,239,0.18)]"
          >
            <div className="flex items-center flex-wrap gap-2 mb-2.5">
              <span className="text-[12.5px] font-bold text-[#E05600] dark:text-orange-400">
                {className}
              </span>
              {course.stream && (
                <>
                  <span className="text-slate-300 dark:text-slate-700">·</span>
                  <span className="text-[12.5px] font-semibold text-[#155EEF] dark:text-blue-400">
                    Stream: {course.stream}
                  </span>
                </>
              )}
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-[7px] bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700 text-[#0B1F4B] dark:text-slate-200 text-[10.5px] font-bold tracking-wide leading-none">
                {course.medium}
              </span>
              {course.academicYear && (
                <>
                  <span className="text-slate-300 dark:text-slate-700">·</span>
                  <span className="text-[12px] font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                    Session: {course.academicYear}
                  </span>
                </>
              )}
            </div>

            <h1 className="text-[26px] xl:text-[30px] font-extrabold text-[#0B1F4B] dark:text-white tracking-tight leading-tight">
              {mainTitle}
            </h1>

            {hasDistinctSubtitle && (
              <p className="mt-1 text-[13.5px] font-semibold text-[#155EEF] dark:text-blue-400 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 shrink-0" />
                <span>{subTitleLabel}</span>
              </p>
            )}

            <div className="mt-5 pt-4 border-t border-[#DCE4F0]/80 dark:border-slate-800 flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4 flex-wrap">
                <Link
                  href={exploreHref}
                  onClick={(e) => handleOpenCourseInPreviousTab(e)}
                  data-course-detail-explore="true"
                  className="h-10 px-6 rounded-[5px] bg-[#0B1F4B] hover:bg-[#155EEF] dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-[13px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors group/cta"
                >
                  <span>Explore Course</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover/cta:translate-x-0.5 shrink-0" />
                </Link>

                <div className="flex flex-col">
                  <div className="flex items-baseline gap-2 leading-none">
                    <span className="text-[22px] font-black text-[#0B1F4B] dark:text-white tabular-nums">
                      ₹{coursePrice.toFixed(2)}
                    </span>
                    <span className="text-[13.5px] text-slate-400 dark:text-slate-500 line-through font-medium tabular-nums">
                      ₹{courseOriginalPrice.toFixed(2)}
                    </span>
                    {coursePrice === 0 && (
                      <span className="self-center inline-flex items-center px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/45 border border-emerald-200/70 dark:border-emerald-800/50 text-emerald-700 dark:text-emerald-300 text-[10px] font-extrabold uppercase tracking-wider leading-none">
                        FREE
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-1">
                    {validityText ? `Validity: ${validityText}` : 'Full Chapter-Wise Video Access'}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* ── STICKY RIGHT SIDEBAR SUMMARY CARD (Mirrors Small Course Card Design) ── */}
          <aside
            data-course-detail-sidebar="true"
            className="lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:sticky lg:top-24 w-full"
          >
            <div className="group/card rounded-2xl border border-[#DCE4F0] dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-[0_12px_30px_-14px_rgba(11,31,75,0.14)]">
              <Link
                href={exploreHref}
                onClick={(e) => handleOpenCourseInPreviousTab(e)}
                aria-label={`Explore ${mainTitle}`}
                className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#155EEF]"
              >
                <CourseCardCoverMedia
                  thumbnailUrl={coverThumbUrl}
                  classNameLabel={className}
                  courseTitle={subTitleLabel}
                  courseName={mainTitle}
                  heightClass="h-[156px] sm:h-[168px]"
                />
              </Link>

              <div className="p-4 space-y-2.5">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-bold text-[#E05600] dark:text-orange-400 leading-none truncate">
                      {className}
                    </span>
                    <span
                      data-course-detail-medium={course.medium}
                      className="shrink-0 inline-flex items-center px-2.5 py-0.5 rounded-[7px] bg-slate-50 dark:bg-slate-800/85 border border-slate-200/90 dark:border-slate-700 text-[#0B1F4B] dark:text-slate-200 text-[10.5px] font-bold tracking-wide leading-none"
                    >
                      {course.medium}
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="font-bold text-[16px] text-[#0B1F4B] dark:text-white leading-snug min-w-0">
                      {mainTitle}
                    </h2>
                    {course.academicYear && (
                      <span
                        data-course-detail-session={course.academicYear}
                        className="shrink-0 text-[10.5px] font-medium text-slate-500 dark:text-slate-400 leading-none whitespace-nowrap tabular-nums"
                      >
                        Session: {course.academicYear}
                      </span>
                    )}
                  </div>
                </div>

                {hasDistinctSubtitle && (
                  <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#0B1F4B] dark:text-slate-200 min-w-0">
                    <BookOpen className="w-3.5 h-3.5 text-[#155EEF] shrink-0" />
                    <span className="truncate">{subTitleLabel}</span>
                  </div>
                )}

                <div className="space-y-1 text-[12px] font-medium text-slate-500 dark:text-slate-400">
                  {course.stream && (
                    <div className="flex items-center gap-1.5 min-w-0">
                      <GraduationCap className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">Stream: {course.stream}</span>
                    </div>
                  )}
                  {validityText && (
                    <div className="flex items-center gap-1.5 min-w-0">
                      <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">Validity: {validityText}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5 tabular-nums min-w-0">
                    <Layers className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">
                      {course.subjects.length}{' '}
                      {course.subjects.length === 1 ? 'Subject' : 'Subjects'} · {totalChapters}{' '}
                      {totalChapters === 1 ? 'Chapter' : 'Chapters'} · {course.totalVideos}{' '}
                      {course.totalVideos === 1 ? 'Video' : 'Videos'}
                    </span>
                  </div>
                </div>

                {/* Dotted Divider + Price Row + Rectangular Explore Button */}
                <div className="pt-2.5 border-t border-dotted border-slate-200/95 dark:border-slate-700/80 space-y-2.5">
                  <div className="flex items-baseline justify-between gap-2 min-w-0">
                    <div className="flex items-baseline gap-1.5 min-w-0 leading-none">
                      <span className="text-[18px] font-black text-[#0B1F4B] dark:text-white tabular-nums">
                        ₹{coursePrice.toFixed(2)}
                      </span>
                      <span className="text-[12px] text-slate-400 dark:text-slate-500 line-through font-medium tabular-nums">
                        ₹{courseOriginalPrice.toFixed(2)}
                      </span>
                    </div>
                    {coursePrice === 0 && (
                      <span className="self-center inline-flex shrink-0 items-center px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/45 border border-emerald-200/70 dark:border-emerald-800/50 text-emerald-700 dark:text-emerald-300 text-[9.5px] font-extrabold uppercase tracking-wider leading-none">
                        FREE
                      </span>
                    )}
                  </div>

                  <Link
                    href={exploreHref}
                    onClick={(e) => handleOpenCourseInPreviousTab(e)}
                    data-course-detail-explore="true"
                    className="h-10 w-full px-3 rounded-[5px] bg-[#0B1F4B] hover:bg-[#155EEF] dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-[12.5px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors group/cta"
                  >
                    <span>Explore Course</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover/cta:translate-x-0.5 shrink-0" />
                  </Link>
                </div>
              </div>
            </div>
          </aside>

          {/* ── LEFT TABS & DETAILED BODY (Overview · Content) ── */}
          <section className="lg:col-start-1 lg:row-start-2 rounded-2xl border border-[#DCE4F0] dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-[0_8px_24px_-14px_rgba(11,31,75,0.08)]">
            {/* Reference-Inspired Tinted Tab Strip */}
            <div
              role="tablist"
              aria-label="Course details tabs"
              data-course-detail-tabs="true"
              className="bg-[#F2F7FF] dark:bg-slate-800/60 border-b border-[#DCE4F0] dark:border-slate-800 px-4 sm:px-6 flex items-center gap-6 overflow-x-auto no-scrollbar"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'overview'}
                data-course-detail-tab="overview"
                onClick={() => setActiveTab('overview')}
                className={cn(
                  'relative py-3 text-[13px] sm:text-[13.5px] whitespace-nowrap cursor-pointer transition-colors',
                  activeTab === 'overview'
                    ? 'font-bold text-[#155EEF] dark:text-blue-400'
                    : 'font-medium text-slate-600 dark:text-slate-400 hover:text-[#0B1F4B] dark:hover:text-slate-200'
                )}
              >
                Overview
                {activeTab === 'overview' && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 inset-x-0 h-[2.5px] rounded-full bg-[#155EEF] dark:bg-blue-400"
                  />
                )}
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'content'}
                data-course-detail-tab="content"
                onClick={() => setActiveTab('content')}
                className={cn(
                  'relative py-3 text-[13px] sm:text-[13.5px] whitespace-nowrap cursor-pointer transition-colors inline-flex items-center gap-1.5',
                  activeTab === 'content'
                    ? 'font-bold text-[#155EEF] dark:text-blue-400'
                    : 'font-medium text-slate-600 dark:text-slate-400 hover:text-[#0B1F4B] dark:hover:text-slate-200'
                )}
              >
                <span>Content</span>
                <span className="px-1.5 py-0.5 rounded bg-white/90 dark:bg-slate-900 border border-[#DCE4F0] dark:border-slate-700 text-[10px] font-bold text-[#0B1F4B] dark:text-slate-200 tabular-nums leading-none">
                  {course.subjects.length}
                </span>
                {activeTab === 'content' && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 inset-x-0 h-[2.5px] rounded-full bg-[#155EEF] dark:bg-blue-400"
                  />
                )}
              </button>
            </div>

            {activeTab === 'overview' ? (
              <div className="p-4 sm:p-6 space-y-6">
                {/* Description */}
                <div className="space-y-2">
                  <h3 className="text-[14px] sm:text-[15px] font-bold text-[#0B1F4B] dark:text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#155EEF] shrink-0" />
                    <span>About this Course</span>
                  </h3>
                  <p
                    data-course-detail-description="true"
                    className="text-[13px] sm:text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-300"
                  >
                    {course.description || fallbackDescription}
                  </p>
                </div>

                {/* Key Features Checklist (Reference SS Clean Checkmark List) */}
                <div className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-3">
                  <h3 className="text-[14px] sm:text-[15px] font-bold text-[#0B1F4B] dark:text-white">
                    Key Features
                  </h3>
                  <ul className="space-y-2.5">
                    {keyHighlights.map((point, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-[13px] sm:text-[13.5px] text-slate-700 dark:text-slate-200">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Compact Batch Information Summary (Clean Text Rows) */}
                <div className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-3">
                  <h3 className="text-[14px] sm:text-[15px] font-bold text-[#0B1F4B] dark:text-white">
                    Batch Information
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-[12.5px] sm:text-[13px]">
                    <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/70">
                      <span className="text-slate-500 dark:text-slate-400">Class</span>
                      <span className="font-bold text-[#0B1F4B] dark:text-white">{className}</span>
                    </div>
                    {course.stream && (
                      <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/70">
                        <span className="text-slate-500 dark:text-slate-400">Stream</span>
                        <span className="font-bold text-[#0B1F4B] dark:text-white">{course.stream}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/70">
                      <span className="text-slate-500 dark:text-slate-400">Language</span>
                      <span className="font-bold text-[#0B1F4B] dark:text-white">{course.medium}</span>
                    </div>
                    <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/70">
                      <span className="text-slate-500 dark:text-slate-400">Session</span>
                      <span className="font-bold text-[#0B1F4B] dark:text-white tabular-nums">
                        {course.academicYear}
                      </span>
                    </div>
                    {validityText && (
                      <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/70">
                        <span className="text-slate-500 dark:text-slate-400">Validity</span>
                        <span className="font-bold text-[#0B1F4B] dark:text-white">{validityText}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/70">
                      <span className="text-slate-500 dark:text-slate-400">Course Structure</span>
                      <span className="font-bold text-[#0B1F4B] dark:text-white tabular-nums">
                        {course.subjects.length} Sub · {totalChapters} Ch · {course.totalVideos} Vid
                      </span>
                    </div>
                  </div>
                </div>

                {/* Subjects Included Links */}
                <div className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[14px] sm:text-[15px] font-bold text-[#0B1F4B] dark:text-white flex items-center gap-2">
                      <span>Subjects Included</span>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#EFF6FF] dark:bg-blue-950/50 border border-[#DBEAFE] dark:border-blue-800/50 text-[#155EEF] dark:text-blue-400 text-[11px] font-bold tabular-nums leading-none">
                        {course.subjects.length}
                      </span>
                    </h3>
                    {course.subjects.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setActiveTab('content')}
                        className="inline-flex items-center gap-0.5 text-[12px] font-semibold text-[#155EEF] hover:text-[#0B1F4B] dark:hover:text-blue-300 transition-colors cursor-pointer"
                      >
                        <span>View Full Syllabus</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {course.subjects.length === 0 ? (
                    <p className="text-[13px] text-slate-400">
                      Subjects will be added soon.
                    </p>
                  ) : (
                    <div
                      data-course-detail-subjects="true"
                      className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3"
                    >
                      {course.subjects.map((subj) => {
                        const subjChapters = subj.parts.reduce(
                          (pAcc, p) => pAcc + p.chapters.length,
                          0
                        );
                        return (
                          <Link
                            key={subj.id}
                            href={buildStudyUrl(subj.name)}
                            onClick={(e) => handleOpenCourseInPreviousTab(e, subj.name)}
                            data-course-detail-subject-item={`${course.name}::${subj.name}`}
                            className="px-3 py-2.5 rounded-xl border border-[#DCE4F0] dark:border-slate-800 bg-white dark:bg-slate-900/90 shadow-[0_1px_2px_rgba(11,31,75,0.03)] hover:bg-[#F8FAFF] dark:hover:bg-slate-800/80 hover:border-[#93C5FD] dark:hover:border-blue-700 hover:shadow-[0_6px_16px_-10px_rgba(21,94,239,0.22)] flex items-center justify-between gap-2.5 transition-all duration-150 group/subj"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <SubjectIconBadge
                                subjectName={subj.name}
                                className="w-9 h-9 group-hover/subj:bg-[#155EEF] group-hover/subj:border-[#155EEF] group-hover/subj:text-white"
                              />
                              <div className="min-w-0">
                                <p className="text-[13.5px] font-bold text-[#0B1F4B] dark:text-white group-hover/subj:text-[#155EEF] dark:group-hover/subj:text-blue-400 leading-tight truncate transition-colors">
                                  {subj.name}
                                </p>
                                <p className="text-[11.5px] font-medium text-slate-500 dark:text-slate-400 tabular-nums mt-0.5 truncate">
                                  {subjChapters} {subjChapters === 1 ? 'Chapter' : 'Chapters'} ·{' '}
                                  {subj.totalVideos} {subj.totalVideos === 1 ? 'Video' : 'Videos'}
                                </p>
                              </div>
                            </div>
                            <span className="h-7 px-2.5 rounded-md border border-[#DCE4F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-[#0B1F4B] dark:text-slate-200 group-hover/subj:border-[#0B1F4B] group-hover/subj:bg-[#0B1F4B] group-hover/subj:text-white dark:group-hover/subj:border-blue-500 dark:group-hover/subj:bg-blue-600 text-[11px] font-bold inline-flex items-center gap-1 shrink-0 transition-colors duration-150">
                              <span>Study</span>
                              <ArrowRight className="w-3 h-3 transition-transform group-hover/subj:translate-x-0.5" />
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* ── CONTENT / SYLLABUS TAB ── */
              <div data-course-detail-content="true" className="p-4 sm:p-6 space-y-4">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div>
                    <h3 className="text-[14.5px] sm:text-[15.5px] font-bold text-[#0B1F4B] dark:text-white">
                      Course Content & Chapters
                    </h3>
                    <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                      {course.subjects.length} {course.subjects.length === 1 ? 'Subject' : 'Subjects'} ·{' '}
                      {totalChapters} {totalChapters === 1 ? 'Chapter' : 'Chapters'} ·{' '}
                      {course.totalVideos} {course.totalVideos === 1 ? 'Video' : 'Videos'}
                    </p>
                  </div>
                </div>

                {course.subjects.length === 0 ? (
                  <p className="text-[13px] text-slate-400 py-4">
                    Course subjects and chapters are coming soon.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {course.subjects.map((subj) => {
                      const subjChapters = subj.parts.reduce(
                        (pAcc, p) => pAcc + p.chapters.length,
                        0
                      );
                      const isExpanded = expandedSubjectIds.includes(subj.id);
                      const subjHref = buildStudyUrl(subj.name);

                      return (
                        <div
                          key={subj.id}
                          className="rounded-xl border border-[#E2E8F0] dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900"
                        >
                          <div className="px-4 py-3 bg-[#F8FAFC] dark:bg-slate-800/60 flex items-center justify-between gap-3">
                            <button
                              type="button"
                              onClick={() => toggleSubjectExpand(subj.id)}
                              className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                            >
                              <ChevronDown
                                className={cn(
                                  'w-4 h-4 text-slate-500 shrink-0 transition-transform duration-150',
                                  isExpanded ? 'rotate-0' : '-rotate-90'
                                )}
                              />
                              <SubjectIconBadge
                                subjectName={subj.name}
                                className="w-8 h-8"
                                iconClassName="w-3.5 h-3.5"
                              />
                              <div className="min-w-0">
                                <p className="text-[13.5px] sm:text-[14px] font-bold text-[#0B1F4B] dark:text-white truncate">
                                  {subj.name}
                                </p>
                                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                                  {subjChapters} {subjChapters === 1 ? 'Chapter' : 'Chapters'} ·{' '}
                                  {subj.totalVideos} {subj.totalVideos === 1 ? 'Video' : 'Videos'}
                                </p>
                              </div>
                            </button>

                            <Link
                              href={subjHref}
                              onClick={(e) => handleOpenCourseInPreviousTab(e, subj.name)}
                              className="h-8 px-3 rounded-[5px] bg-[#0B1F4B] hover:bg-[#155EEF] text-white text-[11.5px] font-bold inline-flex items-center gap-1 shrink-0 transition-colors"
                            >
                              <span>Watch</span>
                              <ArrowRight className="w-3 h-3" />
                            </Link>
                          </div>

                          {isExpanded && (
                            <div className="divide-y divide-slate-100 dark:divide-slate-800/80 px-4 py-2">
                              {subjChapters === 0 ? (
                                <p className="py-2.5 text-[12px] text-slate-400">
                                  Chapters and video lessons will appear here once added.
                                </p>
                              ) : (
                                subj.parts.map((part) => (
                                  <div key={part.name} className="py-2 space-y-2">
                                    {subj.hasParts && part.name !== '__DIRECT__' && (
                                      <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#155EEF] dark:text-blue-400 pt-1">
                                        {part.name}
                                      </p>
                                    )}
                                    {part.chapters.map((chap, cIdx) => (
                                      <div
                                        key={chap.name}
                                        className="rounded-lg border border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-800/30 p-3 space-y-1.5"
                                      >
                                        <div className="flex items-center justify-between gap-2">
                                          <p className="text-[12.5px] font-bold text-[#0B1F4B] dark:text-slate-100">
                                            Chapter {cIdx + 1}: {chap.name}
                                          </p>
                                          <span className="text-[11px] font-semibold text-slate-400 tabular-nums shrink-0">
                                            {chap.videos.length}{' '}
                                            {chap.videos.length === 1 ? 'Video' : 'Videos'}
                                          </span>
                                        </div>
                                        {chap.videos.length > 0 && (
                                          <ul className="space-y-1 pt-0.5">
                                            {chap.videos.map((vid) => (
                                              <li key={vid.id}>
                                                <Link
                                                  href={subjHref}
                                                  onClick={(e) => handleOpenCourseInPreviousTab(e, subj.name)}
                                                  className="flex items-center gap-2 text-[12px] text-slate-600 dark:text-slate-300 hover:text-[#155EEF] py-0.5 transition-colors"
                                                >
                                                  <Play className="w-3 h-3 text-[#155EEF] fill-current shrink-0" />
                                                  <span className="truncate">{vid.title}</span>
                                                </Link>
                                              </li>
                                            ))}
                                          </ul>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                ))
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
