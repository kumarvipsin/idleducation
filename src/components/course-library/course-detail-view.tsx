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
  ListVideo,
  Play,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { CourseLibraryGroup } from '@/lib/course-library';
import { getCourseCoverThumbnail, splitChapterLabel } from '@/lib/course-library';
import { CourseCardCoverMedia } from './course-cover-media';

/** Formats a numeric count with proper singular or plural noun. */
function formatCount(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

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
  if (
    key.includes('econ') ||
    key.includes('commerc') ||
    key.includes('account') ||
    key.includes('business')
  ) {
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
  const showOriginalStrike = courseOriginalPrice > coursePrice;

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
      targetClass.toUpperCase() === 'ALL' ? '/free-courses?class=ALL' : classBrowseHref;
    dispatchToOpenerOrFallback(e, targetUrl, {
      type: 'IDL_SELECT_CLASS_BROWSE',
      targetClass,
    });
  };

  const structureSummary = `${formatCount(course.subjects.length, 'Subject', 'Subjects')} · ${formatCount(
    totalChapters,
    'Chapter',
    'Chapters'
  )} · ${formatCount(course.totalVideos, 'Video', 'Videos')}`;

  const fallbackDescription = `${className}${
    course.stream ? ` (${course.stream})` : ''
  } ${course.name} batch in ${course.medium} medium with ${structureSummary.toLowerCase()}.`;

  // Factual highlight items strictly derived from real course fields
  const highlights = useMemo(
    () => [
      {
        icon: CheckCircle2,
        label: 'Access',
        value:
          coursePrice === 0
            ? '100% Free Course Access'
            : `₹${coursePrice.toLocaleString('en-IN')} Batch Access`,
        accentClass: 'text-emerald-600 dark:text-emerald-400',
      },
      {
        icon: Layers,
        label: 'Coverage',
        value:
          course.subjects.length > 0
            ? `${formatCount(course.subjects.length, 'Subject', 'Subjects')} · ${formatCount(
                totalChapters,
                'Chapter',
                'Chapters'
              )} · ${formatCount(course.totalVideos, 'Video', 'Videos')}`
            : 'Subjects & chapters coming soon',
        accentClass: 'text-[#155EEF] dark:text-blue-400',
      },
      {
        icon: GraduationCap,
        label: 'Level & Medium',
        value: `${className}${course.stream ? ` (${course.stream})` : ''} · ${course.medium}`,
        accentClass: 'text-[#155EEF] dark:text-blue-400',
      },
      {
        icon: Calendar,
        label: validityText ? 'Validity' : 'Session',
        value: validityText
          ? `${validityText} · Session ${course.academicYear}`
          : `Academic Session ${course.academicYear}`,
        accentClass: 'text-[#155EEF] dark:text-blue-400',
      },
    ],
    [className, course, coursePrice, totalChapters, validityText]
  );

  const batchInfoRows = useMemo(
    () =>
      [
        { label: 'Class', value: className, tabular: false },
        course.stream ? { label: 'Stream', value: course.stream, tabular: false } : null,
        { label: 'Language', value: course.medium, tabular: false },
        { label: 'Session', value: course.academicYear, tabular: true },
        validityText ? { label: 'Validity', value: validityText, tabular: false } : null,
        {
          label: 'Course Structure',
          value: `${course.subjects.length} Sub · ${totalChapters} Ch · ${course.totalVideos} Vid`,
          tabular: true,
        },
      ].filter((row): row is { label: string; value: string; tabular: boolean } => Boolean(row)),
    [className, course, totalChapters, validityText]
  );

  const allExpanded =
    course.subjects.length > 0 && expandedSubjectIds.length === course.subjects.length;

  const toggleSubjectExpand = (subjId: string) => {
    setExpandedSubjectIds((prev) =>
      prev.includes(subjId) ? prev.filter((id) => id !== subjId) : [...prev, subjId]
    );
  };

  const toggleExpandAllSubjects = () => {
    setExpandedSubjectIds(allExpanded ? [] : course.subjects.map((s) => s.id));
  };

  const renderPriceInline = (size: 'hero' | 'card') => (
    <div className="flex items-center gap-2 min-w-0 leading-none">
      <div className="flex items-baseline gap-1.5 min-w-0">
        <span
          className={cn(
            'font-black text-[#0B1F4B] dark:text-white tabular-nums',
            size === 'hero' ? 'text-[20px]' : 'text-[17px] sm:text-[18px]'
          )}
        >
          ₹{coursePrice.toFixed(2)}
        </span>
        {showOriginalStrike && (
          <span className="text-[12px] text-slate-400 dark:text-slate-500 line-through font-medium tabular-nums">
            ₹{courseOriginalPrice.toFixed(2)}
          </span>
        )}
      </div>
      {coursePrice === 0 && (
        <span className="inline-flex shrink-0 items-center px-1.5 py-[3px] rounded-md bg-emerald-50 dark:bg-emerald-950/45 border border-emerald-200/70 dark:border-emerald-800/50 text-emerald-700 dark:text-emerald-300 text-[9.5px] font-extrabold uppercase tracking-wider leading-none">
          FREE
        </span>
      )}
    </div>
  );

  return (
    <div
      data-course-detail-page="true"
      className="bg-[#F6F8FC] dark:bg-slate-950 text-[#0B1F4B] dark:text-slate-100 min-h-[calc(100vh-80px)] pb-10 sm:pb-12 overflow-x-clip"
    >
      <div className="max-w-[1160px] mx-auto px-3.5 sm:px-6 pt-3.5 sm:pt-5">
        {/* ── 1. COMPACT BREADCRUMB NAVIGATION ── */}
        <nav
          aria-label="Course details breadcrumb"
          className="flex items-center justify-between gap-2 mb-3.5 sm:mb-4 px-0.5"
        >
          <ol className="flex items-center flex-wrap gap-1.5 text-[12px] sm:text-[13px] font-medium text-slate-500 dark:text-slate-400 min-w-0">
            <li className="shrink-0">
              <Link
                href="/free-courses?class=ALL"
                onClick={(e) => handleBackToBrowseInPreviousTab(e, 'ALL')}
                data-course-detail-back-all="true"
                className="hover:text-[#155EEF] transition-colors inline-flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                <span>All Courses</span>
              </Link>
            </li>
            <li aria-hidden="true" className="shrink-0">
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            </li>
            <li className="shrink-0">
              <Link
                href={classBrowseHref}
                onClick={(e) => handleBackToBrowseInPreviousTab(e, className)}
                data-course-detail-back-class="true"
                className="hover:text-[#155EEF] transition-colors"
              >
                {className}
              </Link>
            </li>
            <li aria-hidden="true" className="shrink-0">
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            </li>
            <li className="font-semibold text-[#155EEF] dark:text-blue-400 truncate max-w-[170px] sm:max-w-xs">
              {mainTitle}
            </li>
          </ol>
        </nav>

        {/* ── 2. TWO-COLUMN COURSE DETAIL WORKSPACE ── */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_336px] gap-4 lg:gap-6 items-start">
          {/* ── RIGHT SIDEBAR SUMMARY CARD (Top on Mobile, Sticky Right on Desktop) ── */}
          <aside
            data-course-detail-sidebar="true"
            className="order-1 lg:order-2 lg:sticky lg:top-20 w-full"
          >
            <div className="group/card rounded-2xl border border-[#DCE4F0] dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-[0_10px_28px_-14px_rgba(11,31,75,0.12)]">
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
                  heightClass="h-[154px] sm:h-[168px] lg:h-[154px]"
                />
              </Link>

              <div className="p-3.5 sm:p-4 space-y-2.5">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] font-bold text-[#E05600] dark:text-orange-400 leading-none truncate">
                      {className}
                    </span>
                    <span
                      data-course-detail-medium={course.medium}
                      className="shrink-0 inline-flex items-center px-2 py-[3px] rounded-md bg-slate-100/85 dark:bg-slate-800/85 border border-slate-200/80 dark:border-slate-700 text-[#0B1F4B] dark:text-slate-200 text-[10px] font-semibold tracking-wide leading-none"
                    >
                      {course.medium}
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="font-bold text-[15.5px] sm:text-[16px] text-[#0B1F4B] dark:text-white leading-snug min-w-0 truncate">
                      {mainTitle}
                    </h2>
                    {course.academicYear && (
                      <span
                        data-course-detail-session={course.academicYear}
                        className="shrink-0 text-[10.5px] font-medium text-slate-400 dark:text-slate-400 leading-none whitespace-nowrap tabular-nums"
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

                <div className="space-y-1.5 text-[12px] font-medium text-slate-500 dark:text-slate-400">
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
                    <span className="truncate">{structureSummary}</span>
                  </div>
                </div>

                {/* Price + Explore Course CTA */}
                <div className="pt-2.5 border-t border-[#EDF2F7] dark:border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 min-w-0">
                    {renderPriceInline('card')}
                  </div>

                  <Link
                    href={exploreHref}
                    onClick={(e) => handleOpenCourseInPreviousTab(e)}
                    data-course-detail-explore="true"
                    className="h-9 sm:h-10 w-full px-3 rounded-lg bg-[#0B1F4B] hover:bg-[#155EEF] dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-[12.5px] font-bold inline-flex items-center justify-center gap-1.5 shadow-[0_1px_2px_rgba(11,31,75,0.12)] transition-colors group/cta"
                  >
                    <span>Explore Course</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover/cta:translate-x-0.5 shrink-0" />
                  </Link>
                </div>
              </div>
            </div>
          </aside>

          {/* ── LEFT MAIN CONTENT COLUMN (Desktop Compact Header + Overview/Content Tabs) ── */}
          <div className="order-2 lg:order-1 min-w-0 space-y-4">
            {/* Compact Desktop Course Header (Hidden on mobile where top Summary Card handles header cleanly) */}
            <section
              data-course-detail-hero="true"
              className="hidden lg:block rounded-2xl bg-gradient-to-br from-[#F4F8FF] via-[#EDF4FF] to-white dark:from-slate-900 dark:via-slate-900 dark:to-slate-900 border border-[#D4E4FA] dark:border-slate-800 p-4 sm:p-5 shadow-[0_8px_24px_-16px_rgba(21,94,239,0.16)]"
            >
              <div className="flex items-center flex-wrap gap-2 mb-1.5">
                <span className="text-[12px] font-bold text-[#E05600] dark:text-orange-400">
                  {className}
                </span>
                {course.stream && (
                  <>
                    <span className="text-slate-300 dark:text-slate-700">·</span>
                    <span className="text-[12px] font-semibold text-[#155EEF] dark:text-blue-400">
                      Stream: {course.stream}
                    </span>
                  </>
                )}
                <span className="text-slate-300 dark:text-slate-700">·</span>
                <span className="inline-flex items-center px-2 py-[3px] rounded-md bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700 text-[#0B1F4B] dark:text-slate-200 text-[10.5px] font-bold tracking-wide leading-none">
                  {course.medium}
                </span>
                {course.academicYear && (
                  <>
                    <span className="text-slate-300 dark:text-slate-700">·</span>
                    <span className="text-[11.5px] font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                      Session: {course.academicYear}
                    </span>
                  </>
                )}
              </div>

              <h1 className="text-[22px] xl:text-[26px] font-extrabold text-[#0B1F4B] dark:text-white tracking-tight leading-snug">
                {mainTitle}
              </h1>

              {hasDistinctSubtitle && (
                <p className="mt-1 text-[13px] font-semibold text-[#155EEF] dark:text-blue-400 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 shrink-0" />
                  <span>{subTitleLabel}</span>
                </p>
              )}

              <div className="mt-3.5 pt-3 border-t border-[#DCE4F0]/80 dark:border-slate-800 flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-4 flex-wrap">
                  <Link
                    href={exploreHref}
                    onClick={(e) => handleOpenCourseInPreviousTab(e)}
                    data-course-detail-explore="true"
                    className="h-9 px-5 rounded-lg bg-[#0B1F4B] hover:bg-[#155EEF] dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-[12.5px] font-bold inline-flex items-center justify-center gap-1.5 shadow-[0_1px_2px_rgba(11,31,75,0.12)] transition-colors group/cta"
                  >
                    <span>Explore Course</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover/cta:translate-x-0.5 shrink-0" />
                  </Link>
                  {renderPriceInline('hero')}
                </div>

                <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-slate-600 dark:text-slate-300">
                  <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>
                    {validityText ? `Validity: ${validityText}` : 'Full Chapter-Wise Video Access'}
                  </span>
                </span>
              </div>
            </section>

            {/* ── 3. TABS & DETAILED BODY (Overview · Content) ── */}
            <section className="rounded-2xl border border-[#DCE4F0] dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-[0_8px_24px_-14px_rgba(11,31,75,0.08)]">
              <div
                role="tablist"
                aria-label="Course details tabs"
                data-course-detail-tabs="true"
                className="bg-[#F2F7FF] dark:bg-slate-800/60 border-b border-[#DCE4F0] dark:border-slate-800 px-4 sm:px-5 flex items-center gap-6 overflow-x-auto no-scrollbar"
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
                <div className="p-4 sm:p-5 space-y-5">
                  {/* A. About This Course */}
                  <div className="space-y-1.5">
                    <h3 className="text-[14px] sm:text-[15px] font-bold text-[#0B1F4B] dark:text-white flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#155EEF] shrink-0" />
                      <span>About This Course</span>
                    </h3>
                    <p
                      data-course-detail-description="true"
                      className="text-[13px] sm:text-[13.5px] leading-[1.6] text-slate-600 dark:text-slate-300 max-w-[68ch]"
                    >
                      {course.description || fallbackDescription}
                    </p>
                  </div>

                  {/* B. Course Highlights (Concise, Real Data Only) */}
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                    <h3 className="text-[14px] sm:text-[15px] font-bold text-[#0B1F4B] dark:text-white">
                      Course Highlights
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {highlights.map((item) => {
                        const IconComp = item.icon;
                        return (
                          <div
                            key={item.label}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl border border-[#E8EEF6] dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-800/45 min-w-0"
                          >
                            <IconComp className={cn('w-4 h-4 shrink-0', item.accentClass)} />
                            <div className="min-w-0">
                              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 leading-none">
                                {item.label}
                              </p>
                              <p className="text-[12.5px] font-semibold text-[#0B1F4B] dark:text-slate-100 truncate mt-0.5 tabular-nums">
                                {item.value}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* C. Batch Information */}
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                    <h3 className="text-[14px] sm:text-[15px] font-bold text-[#0B1F4B] dark:text-white">
                      Batch Information
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-0.5 text-[12.5px] sm:text-[13px]">
                      {batchInfoRows.map((row) => (
                        <div
                          key={row.label}
                          className="flex items-center justify-between gap-3 py-2 border-b border-slate-100 dark:border-slate-800/70"
                        >
                          <span className="text-slate-500 dark:text-slate-400 shrink-0">
                            {row.label}
                          </span>
                          <span
                            className={cn(
                              'font-bold text-[#0B1F4B] dark:text-white text-right truncate',
                              row.tabular && 'tabular-nums'
                            )}
                          >
                            {row.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* D. Subjects Included */}
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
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
                      <div className="rounded-xl border border-dashed border-[#DCE4F0] dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-800/30 px-4 py-4 text-[12.5px] text-slate-500 dark:text-slate-400">
                        Subjects will appear here once added for this course.
                      </div>
                    ) : (
                      <div
                        data-course-detail-subjects="true"
                        className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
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
                                    {formatCount(subjChapters, 'Chapter', 'Chapters')} ·{' '}
                                    {formatCount(subj.totalVideos, 'Video', 'Videos')}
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
                /* ── CONTENT / SYLLABUS TAB (Subject → Part → Chapter → Topic → Video) ── */
                <div data-course-detail-content="true" className="p-4 sm:p-5 space-y-3.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div>
                      <h3 className="text-[14.5px] sm:text-[15.5px] font-bold text-[#0B1F4B] dark:text-white">
                        Course Syllabus &amp; Lessons
                      </h3>
                      <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                        {structureSummary}
                      </p>
                    </div>

                    {course.subjects.length > 1 && (
                      <button
                        type="button"
                        onClick={toggleExpandAllSubjects}
                        className="text-[12px] font-semibold text-[#155EEF] hover:text-[#0B1F4B] dark:hover:text-blue-300 transition-colors cursor-pointer"
                      >
                        {allExpanded ? 'Collapse All' : 'Expand All'}
                      </button>
                    )}
                  </div>

                  {course.subjects.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#DCE4F0] dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-800/30 px-4 py-6 text-center space-y-1.5">
                      <p className="text-[13px] font-semibold text-[#0B1F4B] dark:text-white">
                        Syllabus updates coming soon
                      </p>
                      <p className="text-[12px] text-slate-500 dark:text-slate-400">
                        Subjects, chapters, and video lessons will appear here once added.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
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
                            className="rounded-xl border border-[#DCE4F0] dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900"
                          >
                            {/* Level 1: Subject Header */}
                            <div className="px-3.5 py-2.5 bg-[#F8FAFC] dark:bg-slate-800/60 flex items-center justify-between gap-2.5">
                              <button
                                type="button"
                                aria-expanded={isExpanded}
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
                                  <p className="text-[13.5px] font-bold text-[#0B1F4B] dark:text-white truncate">
                                    {subj.name}
                                  </p>
                                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                                    {formatCount(subjChapters, 'Chapter', 'Chapters')} ·{' '}
                                    {formatCount(subj.totalVideos, 'Video', 'Videos')}
                                  </p>
                                </div>
                              </button>

                              <Link
                                href={subjHref}
                                onClick={(e) => handleOpenCourseInPreviousTab(e, subj.name)}
                                className="h-7 sm:h-8 px-2.5 sm:px-3 rounded-lg bg-[#0B1F4B] hover:bg-[#155EEF] text-white text-[11.5px] font-bold inline-flex items-center gap-1 shrink-0 transition-colors"
                              >
                                <span>Watch</span>
                                <ArrowRight className="w-3 h-3" />
                              </Link>
                            </div>

                            {isExpanded && (
                              <div className="border-t border-[#EDF2F7] dark:border-slate-800/80">
                                {subjChapters === 0 ? (
                                  <div className="px-4 py-3.5 flex items-center gap-2 text-[12px] text-slate-500 dark:text-slate-400">
                                    <BookOpen className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                    <span>
                                      No chapters or videos added to {subj.name} yet.
                                    </span>
                                  </div>
                                ) : (
                                  subj.parts.map((part) => {
                                    const showPartHeader =
                                      subj.hasParts && part.name !== '__DIRECT__';
                                    return (
                                      <div key={part.name}>
                                        {/* Level 2: Part Header */}
                                        {showPartHeader && (
                                          <div className="px-3.5 py-1.5 bg-[#F4F8FF]/80 dark:bg-blue-950/25 border-y border-[#E6EEF8] dark:border-slate-800 first:border-t-0 flex items-center justify-between gap-2">
                                            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#155EEF] dark:text-blue-400 min-w-0 truncate">
                                              <Layers className="w-3 h-3 shrink-0" />
                                              <span className="truncate">{part.name}</span>
                                            </span>
                                            <span className="text-[10.5px] font-semibold text-slate-400 tabular-nums shrink-0">
                                              {formatCount(part.chapters.length, 'Chapter', 'Chapters')}
                                            </span>
                                          </div>
                                        )}

                                        {/* Level 3: Chapters */}
                                        <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                                          {part.chapters.map((chap, cIdx) => {
                                            const { prefix, title } = splitChapterLabel(chap.name);
                                            const chapterHeading = prefix
                                              ? `${prefix}: ${title}`
                                              : `Chapter ${cIdx + 1}: ${title}`;

                                            return (
                                              <div
                                                key={chap.name}
                                                className="px-3.5 py-2.5 sm:px-4"
                                              >
                                                <div className="flex items-center justify-between gap-2">
                                                  <div className="flex items-center gap-2 min-w-0">
                                                    <span className="w-5 h-5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-[10px] font-bold text-slate-600 dark:text-slate-300 inline-flex items-center justify-center tabular-nums shrink-0">
                                                      {String(cIdx + 1).padStart(2, '0')}
                                                    </span>
                                                    <p className="text-[12.5px] sm:text-[13px] font-bold text-[#0B1F4B] dark:text-slate-100 truncate">
                                                      {chapterHeading}
                                                    </p>
                                                  </div>
                                                  <span className="text-[11px] font-semibold text-slate-400 tabular-nums shrink-0">
                                                    {formatCount(chap.videos.length, 'Video', 'Videos')}
                                                  </span>
                                                </div>

                                                {/* Level 4 & 5: Topics & Videos */}
                                                {chap.videos.length > 0 ? (
                                                  <ul className="mt-1.5 ml-2.5 pl-4 border-l border-[#E2E8F0] dark:border-slate-800 space-y-0.5">
                                                    {chap.videos.map((vid, vIdx) => (
                                                      <li key={vid.id}>
                                                        <Link
                                                          href={subjHref}
                                                          onClick={(e) =>
                                                            handleOpenCourseInPreviousTab(e, subj.name)
                                                          }
                                                          className="group/vid flex items-center justify-between gap-2 py-1.5 px-2 -mx-1 rounded-lg hover:bg-[#F4F8FF] dark:hover:bg-slate-800/60 transition-colors"
                                                        >
                                                          <span className="flex items-center gap-2 min-w-0">
                                                            <span className="w-5 h-5 rounded-md bg-[#EFF6FF] dark:bg-blue-950/60 text-[#155EEF] dark:text-blue-400 group-hover/vid:bg-[#155EEF] group-hover/vid:text-white flex items-center justify-center shrink-0 transition-colors">
                                                              {vid.isPlaylist ? (
                                                                <ListVideo className="w-3 h-3" />
                                                              ) : (
                                                                <Play className="w-2.5 h-2.5 fill-current ml-0.5" />
                                                              )}
                                                            </span>
                                                            <span className="text-[12px] font-medium text-slate-700 dark:text-slate-300 group-hover/vid:text-[#155EEF] truncate transition-colors">
                                                              {vIdx + 1}. {vid.title}
                                                            </span>
                                                          </span>
                                                          <span className="text-[10px] font-semibold text-slate-400 group-hover/vid:text-[#155EEF] shrink-0">
                                                            {vid.isPlaylist ? 'Playlist' : 'Video'}
                                                          </span>
                                                        </Link>
                                                      </li>
                                                    ))}
                                                  </ul>
                                                ) : (
                                                  <p className="mt-1 ml-2.5 pl-4 border-l border-[#E2E8F0] dark:border-slate-800 text-[11.5px] text-slate-400 py-0.5">
                                                    Video lessons coming soon.
                                                  </p>
                                                )}
                                              </div>
                                            );
                                          })}
                                        </div>
                                      </div>
                                    );
                                  })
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
    </div>
  );
}
