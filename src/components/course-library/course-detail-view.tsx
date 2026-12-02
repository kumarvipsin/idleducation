'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Script from 'next/script';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Atom,
  BookOpen,
  BookText,
  Calculator,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  Crown,
  FileText,
  FlaskConical,
  Globe,
  GraduationCap,
  Landmark,
  Languages,
  Layers,
  Loader2,
  Lock,
  Play,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/auth-context';
import { useToast } from '@/hooks/use-toast';
import { syncServerSessionFromProfile } from '@/app/actions/auth';
import { getPublicPremiumCourseLibrary } from '@/app/actions/premium-courses';
import { startPremiumCourseCheckout } from '@/lib/premium-course-checkout';
import type { CourseLibraryGroup, SubjectLibraryGroup } from '@/lib/course-library';
import {
  getCourseCoverThumbnail,
  getCourseSampleVideos,
  resolveCourseInLibrary,
  splitChapterLabel,
} from '@/lib/course-library';
import { CourseCardCoverMedia } from './course-cover-media';
import { CourseSampleModal } from './course-sample-modal';

const LEGACY_GENERIC_DESCRIPTION_PATTERN =
  /^Master\b.*\bconcepts with easy-to-understand explanations\./i;

const EXPLORE_CTA_BASE_CLASS =
  'h-[48px] lg:h-[50px] rounded-[5px] bg-[#0B1F4B] hover:bg-[#155EEF] dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-[13px] font-bold inline-flex items-center justify-center gap-1.5 shadow-[0_1px_2px_rgba(11,31,75,0.12)] transition-colors group/cta';

/** Formats a numeric count with proper singular or plural noun. */
function formatCount(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

/** Returns a subtle subject-specific icon matched to curriculum subject names. */
function renderSubjectIcon(subjectName: string, className = 'w-4 h-4') {
  const key = subjectName.toLowerCase();
  if (key.includes('math') || key.includes('calculus') || key.includes('algebra')) {
    return <Calculator className={className} strokeWidth={1.9} />;
  }
  if (key.includes('physic')) {
    return <Atom className={className} strokeWidth={1.9} />;
  }
  if (key.includes('science') || key.includes('chem') || key.includes('bio')) {
    return <FlaskConical className={className} strokeWidth={1.9} />;
  }
  if (key.includes('hindi') || key.includes('sanskrit') || key.includes('language')) {
    return <Languages className={className} strokeWidth={1.9} />;
  }
  if (key.includes('english') || key.includes('literature')) {
    return <BookText className={className} strokeWidth={1.9} />;
  }
  if (key.includes('politic') || key.includes('civics') || key.includes('history')) {
    return <Landmark className={className} strokeWidth={1.9} />;
  }
  if (key.includes('social') || key.includes('sst') || key.includes('geog')) {
    return <Globe className={className} strokeWidth={1.9} />;
  }
  if (
    key.includes('econ') ||
    key.includes('commerc') ||
    key.includes('account') ||
    key.includes('business')
  ) {
    return <TrendingUp className={className} strokeWidth={1.9} />;
  }
  return <BookOpen className={className} strokeWidth={1.9} />;
}

/** Subtly emphasizes key anchor phrases in course descriptions without altering text content. */
function renderHighlightedCourseText(
  text: string,
  courseName: string,
  className: string
): React.ReactNode {
  const rawTargets = [
    courseName.trim(),
    className.trim(),
    'strong academic foundation',
    'completely free course',
  ].filter(Boolean);
  if (rawTargets.length === 0) return text;

  const uniqueTargets = Array.from(new Set(rawTargets)).sort((a, b) => b.length - a.length);
  const escaped = uniqueTargets.map((item) => item.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const pattern = new RegExp(`(${escaped.join('|')})`, 'g');
  const parts = text.split(pattern);

  if (parts.length <= 1) return text;

  const targetSet = new Set(uniqueTargets);
  return parts.map((segment, idx) =>
    targetSet.has(segment) ? (
      <span key={idx} className="font-semibold text-[#0B1F4B] dark:text-white">
        {segment}
      </span>
    ) : (
      <React.Fragment key={idx}>{segment}</React.Fragment>
    )
  );
}

/** Counts visible chapters and optional PDF notes inside a subject. */
function countSubjectChaptersAndNotes(subject: SubjectLibraryGroup) {
  return subject.parts.reduce(
    (acc, part) => ({
      chapters: acc.chapters + part.chapters.length,
      notes: acc.notes + part.chapters.filter((ch) => Boolean(ch.notesPdfUrl)).length,
    }),
    { chapters: 0, notes: 0 }
  );
}

/** Resolves About This Course copy, upgrading legacy boilerplate into structured paragraphs. */
function buildCourseOverviewParagraphs(
  rawDescription: string | undefined,
  courseName: string,
  className: string,
  isFree: boolean
): string[] {
  const trimmed = rawDescription?.trim() || '';
  if (trimmed && !LEGACY_GENERIC_DESCRIPTION_PATTERN.test(trimmed)) {
    return trimmed
      .split(/\n\s*\n/)
      .map((para) => para.trim())
      .filter(Boolean);
  }

  return [
    `Welcome to ${courseName} — your opportunity to learn ${className} concepts in a simple, clear, and effective way. This course is designed to help students build a strong academic foundation through easy-to-understand video lessons, focused explanations, and concept-based learning.`,
    'Explore important topics, understand concepts step by step, and make learning more interesting and productive. Whether you want to strengthen your basics, improve your understanding, or prepare confidently for your school examinations, this course will help you move forward with clarity and confidence.',
    `Start your learning journey today, study at your own pace, and ${
      isFree ? 'make the most of this completely free course' : 'make the most of this course'
    }. Learn smarter, build confidence, and take your preparation to the next level.`,
  ];
}

interface CourseDetailViewProps {
  mode?: 'free' | 'premium';
  classId?: string;
  className: string;
  course: CourseLibraryGroup;
}

export function CourseDetailView({
  mode = 'free',
  classId,
  className,
  course,
}: CourseDetailViewProps) {
  const isPremium = mode === 'premium';
  const basePath = isPremium ? '/premium-courses' : '/free-courses';
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();

  const [courseState, setCourseState] = useState<CourseLibraryGroup>(course);
  const [buyingCourse, setBuyingCourse] = useState(false);
  const [sampleModalOpen, setSampleModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'content'>('overview');
  const [expandedSubjectIds, setExpandedSubjectIds] = useState<string[]>(() =>
    course.subjects.slice(0, 2).map((s) => s.id)
  );

  useEffect(() => {
    setCourseState(course);
  }, [course]);

  useEffect(() => {
    if (!isPremium || !user?.uid) return;
    let active = true;
    (async () => {
      try {
        await syncServerSessionFromProfile({ uid: user.uid, email: user.email });
        const res = await getPublicPremiumCourseLibrary();
        if (!active || !res.success || !res.data) return;
        const resolved = resolveCourseInLibrary(res.data, course.id, className);
        if (resolved) {
          setCourseState(resolved.course);
        }
      } catch {
        // Keep initial SSR state cleanly
      }
    })();
    return () => {
      active = false;
    };
  }, [isPremium, user?.uid, user?.email, course.id, className]);

  const coverThumbUrl = useMemo(() => getCourseCoverThumbnail(courseState), [courseState]);
  const sampleVideos = useMemo(() => getCourseSampleVideos(courseState), [courseState]);
  const mainTitle = courseState.name;
  const subTitleLabel = courseState.badgeLabel?.trim() || '';
  const hasDistinctSubtitle =
    Boolean(subTitleLabel) && subTitleLabel.toLowerCase() !== mainTitle.trim().toLowerCase();
  const validityText = courseState.validity?.trim() || '';

  const coursePrice =
    typeof courseState.price === 'number' &&
    Number.isFinite(courseState.price) &&
    courseState.price >= 0
      ? courseState.price
      : 0;
  const courseOriginalPrice =
    typeof courseState.originalPrice === 'number' &&
    Number.isFinite(courseState.originalPrice) &&
    courseState.originalPrice >= 0
      ? courseState.originalPrice
      : 0;
  const showOriginalStrike = courseOriginalPrice > coursePrice;
  const isPurchased = Boolean(courseState.isPurchased);
  const isUnlocked = !isPremium || isPurchased || coursePrice <= 0;
  const discountPct =
    isPremium && showOriginalStrike && coursePrice > 0
      ? Math.round(((courseOriginalPrice - coursePrice) / courseOriginalPrice) * 100)
      : 0;

  const { totalChapters, totalNotesPdf } = useMemo(
    () =>
      courseState.subjects.reduce(
        (acc, subj) => {
          const stats = countSubjectChaptersAndNotes(subj);
          return {
            totalChapters: acc.totalChapters + stats.chapters,
            totalNotesPdf: acc.totalNotesPdf + stats.notes,
          };
        },
        { totalChapters: 0, totalNotesPdf: 0 }
      ),
    [courseState.subjects]
  );

  const defaultStudySubject =
    courseState.subjects.find((s) => s.totalVideos > 0)?.name ||
    courseState.subjects[0]?.name ||
    '';

  const buildStudyUrl = (subjectName?: string) => {
    const params = new URLSearchParams();
    params.set('class', className);
    params.set('course', courseState.id);
    if (subjectName) params.set('subject', subjectName);
    return `${basePath}?${params.toString()}`;
  };

  const exploreHref = buildStudyUrl(defaultStudySubject);
  const classBrowseHref = `${basePath}?class=${encodeURIComponent(className)}`;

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
      if (sameOrigin && openerWin.location.pathname === basePath) {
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
      courseId: courseState.id,
      subjectName: targetSubject,
    });
  };

  const handleBackToBrowseInPreviousTab = (
    e: React.MouseEvent<HTMLAnchorElement>,
    targetClass: string
  ) => {
    const targetUrl =
      targetClass.toUpperCase() === 'ALL' ? `${basePath}?class=ALL` : classBrowseHref;
    dispatchToOpenerOrFallback(e, targetUrl, {
      type: 'IDL_SELECT_CLASS_BROWSE',
      targetClass,
    });
  };

  const handleBuyCourse = async () => {
    if (!isPremium || buyingCourse) return;
    const primarySubj = courseState.subjects[0];
    const targetClassId = classId || className.toLowerCase().replace(/\s+/g, '-');
    setBuyingCourse(true);
    await startPremiumCourseCheckout({
      user: user ? { uid: user.uid, email: user.email, name: user.name } : null,
      classId: targetClassId,
      className,
      batchCourseId: courseState.id,
      subjectId: primarySubj?.id || courseState.id,
      subjectName: primarySubj?.name || courseState.name,
      price: coursePrice,
      validity: validityText || '1 Year Full Access',
      batchName: courseState.name,
      medium: courseState.medium,
      toast,
      onLoginRequired: () => {
        setBuyingCourse(false);
        const callbackUrl = `${basePath}/course/${encodeURIComponent(courseState.id)}?class=${encodeURIComponent(className)}`;
        router.push(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
      },
      onSuccess: () => {
        setCourseState((prev) => ({
          ...prev,
          isPurchased: true,
          subjects: prev.subjects.map((s) => ({ ...s, isPurchased: true })),
        }));
        router.refresh();
      },
      onFinally: () => setBuyingCourse(false),
    });
  };

  const structureSummary = `${formatCount(courseState.subjects.length, 'Subject', 'Subjects')} · ${formatCount(
    totalChapters,
    'Chapter',
    'Chapters'
  )} · ${formatCount(courseState.totalVideos, 'Video', 'Videos')}`;

  const aboutParagraphs = useMemo(
    () =>
      buildCourseOverviewParagraphs(
        courseState.description,
        mainTitle,
        className,
        coursePrice === 0
      ),
    [courseState.description, mainTitle, className, coursePrice]
  );

  const allExpanded =
    courseState.subjects.length > 0 && expandedSubjectIds.length === courseState.subjects.length;

  const toggleSubjectExpand = (subjId: string) => {
    setExpandedSubjectIds((prev) =>
      prev.includes(subjId) ? prev.filter((id) => id !== subjId) : [...prev, subjId]
    );
  };

  const toggleExpandAllSubjects = () => {
    setExpandedSubjectIds(allExpanded ? [] : courseState.subjects.map((s) => s.id));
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
      {coursePrice === 0 ? (
        <span className="inline-flex shrink-0 items-center px-1.5 py-[3px] rounded-md bg-emerald-50 dark:bg-emerald-950/45 border border-emerald-200/70 dark:border-emerald-800/50 text-emerald-700 dark:text-emerald-300 text-[9.5px] font-extrabold uppercase tracking-wider leading-none">
          FREE
        </span>
      ) : isPremium && isPurchased ? (
        <span className="inline-flex shrink-0 items-center gap-1 px-2 py-[3px] rounded-md bg-emerald-50 dark:bg-emerald-950/45 border border-emerald-200/70 dark:border-emerald-800/50 text-emerald-700 dark:text-emerald-300 text-[9.5px] font-extrabold uppercase tracking-wider leading-none">
          <CheckCircle2 className="w-3 h-3 shrink-0" />
          <span>Enrolled</span>
        </span>
      ) : discountPct > 0 ? (
        <span className="inline-flex shrink-0 items-center px-1.5 py-[3px] rounded-md bg-amber-50 dark:bg-amber-950/45 border border-amber-200/80 dark:border-amber-800/50 text-amber-700 dark:text-amber-300 text-[9.5px] font-extrabold uppercase tracking-wider leading-none">
          {discountPct}% OFF
        </span>
      ) : null}
    </div>
  );

  const renderCourseMetaRows = () => (
    <div className="space-y-1.5 text-[12px] font-medium text-slate-500 dark:text-slate-400">
      {courseState.stream && (
        <div className="flex items-center gap-1.5 min-w-0">
          <GraduationCap className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="truncate">Stream: {courseState.stream}</span>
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
  );

  const handleOpenSyllabus = () => {
    setActiveTab('content');
    if (typeof document !== 'undefined') {
      requestAnimationFrame(() => {
        const tabsEl = document.querySelector('[data-course-detail-tabs="true"]');
        tabsEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  };

  const renderDetailCtas = (layout: 'stacked' | 'inline') => {
    const showBuy = isPremium && !isUnlocked && coursePrice > 0;
    return (
      <div
        className={cn(
          layout === 'stacked' ? 'space-y-2' : 'flex items-center gap-2.5 shrink-0'
        )}
      >
        {showBuy ? (
          <>
            <button
              type="button"
              disabled={buyingCourse}
              onClick={handleBuyCourse}
              data-course-detail-buy="true"
              className={cn(
                'h-[48px] lg:h-[50px] rounded-[5px] bg-gradient-to-b from-amber-300 to-amber-400 hover:from-amber-200 hover:to-amber-300 text-[#0B1F4B] text-[13px] font-extrabold inline-flex items-center justify-center gap-1.5 shadow-[0_1px_2px_rgba(11,31,75,0.12)] transition-colors cursor-pointer disabled:opacity-60',
                layout === 'stacked' ? 'w-full px-4' : 'px-5 shrink-0'
              )}
            >
              {buyingCourse ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              ) : (
                <Crown className="w-4 h-4 shrink-0" />
              )}
              <span>
                {buyingCourse ? 'Processing...' : `Buy Now · ₹${coursePrice.toLocaleString('en-IN')}`}
              </span>
            </button>

            {sampleVideos.length > 0 ? (
              <button
                type="button"
                onClick={() => setSampleModalOpen(true)}
                data-course-detail-sample-btn="true"
                className={cn(
                  'h-[44px] lg:h-[46px] rounded-[5px] border border-[#DCE3ED] dark:border-slate-700 bg-white dark:bg-slate-800/90 hover:bg-[#F8FAFF] hover:border-[#155EEF]/45 text-[#0B1F4B] dark:text-slate-100 hover:text-[#155EEF] text-[12.5px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer',
                  layout === 'stacked' ? 'w-full px-4' : 'px-5 shrink-0'
                )}
              >
                <Play className="w-3.5 h-3.5 fill-current text-[#155EEF] shrink-0" />
                <span>
                  {sampleVideos[0]?.isIntro && sampleVideos.length === 1
                    ? 'Watch Course Intro'
                    : `Watch Free Sample${sampleVideos.length > 1 ? ` (${sampleVideos.length})` : ''}`}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleOpenSyllabus}
                data-course-detail-syllabus-btn="true"
                className={cn(
                  'h-[44px] lg:h-[46px] rounded-[5px] border border-[#DCE3ED] dark:border-slate-700 bg-white dark:bg-slate-800/90 hover:bg-[#F8FAFF] hover:border-[#155EEF]/45 text-[#0B1F4B] dark:text-slate-100 hover:text-[#155EEF] text-[12.5px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer',
                  layout === 'stacked' ? 'w-full px-4' : 'px-5 shrink-0'
                )}
              >
                <BookOpen className="w-3.5 h-3.5 text-[#155EEF] shrink-0" />
                <span>View Syllabus</span>
              </button>
            )}
          </>
        ) : (
          <Link
            href={exploreHref}
            onClick={(e) => handleOpenCourseInPreviousTab(e)}
            data-course-detail-explore="true"
            className={cn(
              EXPLORE_CTA_BASE_CLASS,
              layout === 'stacked' ? 'w-full px-4' : 'px-5 shrink-0'
            )}
          >
            <span>Explore Course</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover/cta:translate-x-0.5 shrink-0" />
          </Link>
        )}
      </div>
    );
  };

  return (
    <div
      data-course-detail-page="true"
      className="bg-[#F6F8FC] dark:bg-slate-950 text-[#0B1F4B] dark:text-slate-100 min-h-[calc(100vh-80px)] pb-10 sm:pb-12 overflow-x-clip"
    >
      {isPremium && (
        <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      )}
      <div className="max-w-[1160px] mx-auto px-3.5 sm:px-6 pt-3.5 sm:pt-5">
        {/* ── 1. COMPACT BREADCRUMB NAVIGATION ── */}
        <nav
          aria-label="Course details breadcrumb"
          className="flex items-center justify-between gap-2 mb-3.5 sm:mb-4 px-0.5"
        >
          <ol className="flex items-center flex-wrap gap-1.5 text-[12px] sm:text-[13px] font-medium text-slate-500 dark:text-slate-400 min-w-0">
            <li className="shrink-0">
              <Link
                href={`${basePath}?class=ALL`}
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
              {isPremium && !isUnlocked ? (
                <div className="relative">
                  <CourseCardCoverMedia
                    thumbnailUrl={coverThumbUrl}
                    classNameLabel={className}
                    courseTitle={subTitleLabel}
                    courseName={mainTitle}
                    heightClass="h-[154px] sm:h-[168px] lg:h-[154px]"
                  />
                  {sampleVideos.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSampleModalOpen(true)}
                      data-course-detail-cover-sample-btn="true"
                      className="absolute bottom-2.5 right-2.5 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#06112C]/88 hover:bg-[#0B1F4B] backdrop-blur-md border border-amber-300/50 text-amber-200 text-[11px] font-extrabold shadow-lg transition-all cursor-pointer"
                    >
                      <Play className="w-3 h-3 fill-current shrink-0" />
                      <span>
                        {sampleVideos[0]?.isIntro && sampleVideos.length === 1
                          ? 'Watch Intro'
                          : `Free Demo (${sampleVideos.length})`}
                      </span>
                    </button>
                  )}
                </div>
              ) : (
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
              )}

              <div className="p-3.5 sm:p-4 space-y-2.5">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] font-bold text-[#E05600] dark:text-orange-400 leading-none truncate">
                      {className}
                    </span>
                    <span
                      data-course-detail-medium={courseState.medium}
                      className="shrink-0 inline-flex items-center px-2 py-[3px] rounded-md bg-slate-100/85 dark:bg-slate-800/85 border border-slate-200/80 dark:border-slate-700 text-[#0B1F4B] dark:text-slate-200 text-[10px] font-semibold tracking-wide leading-none"
                    >
                      {courseState.medium}
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="font-bold text-[15.5px] sm:text-[16px] text-[#0B1F4B] dark:text-white leading-snug min-w-0 truncate">
                      {mainTitle}
                    </h2>
                    {courseState.academicYear && (
                      <span
                        data-course-detail-session={courseState.academicYear}
                        className="shrink-0 text-[10.5px] font-medium text-slate-400 dark:text-slate-400 leading-none whitespace-nowrap tabular-nums"
                      >
                        Session: {courseState.academicYear}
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

                {renderCourseMetaRows()}

                {/* Price + Explore / Buy Course CTA */}
                <div className="pt-2.5 border-t border-[#EDF2F7] dark:border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 min-w-0">
                    {renderPriceInline('card')}
                  </div>

                  {renderDetailCtas('stacked')}
                </div>
              </div>
            </div>
          </aside>

          {/* ── LEFT MAIN CONTENT COLUMN (Desktop Compact Header + Overview/Content Tabs) ── */}
          <div className="order-2 lg:order-1 min-w-0 space-y-4">
            {/* Compact Desktop Course Header (Hidden on mobile where top Summary Card handles header cleanly) */}
            <section
              data-course-detail-hero="true"
              className="hidden lg:block rounded-2xl bg-gradient-to-br from-[#F4F8FF] via-[#EDF4FF] to-white dark:from-slate-900 dark:via-slate-900 dark:to-slate-900 border border-[#D4E4FA] dark:border-slate-800 p-4 sm:p-5 space-y-2.5 shadow-[0_8px_24px_-16px_rgba(21,94,239,0.16)]"
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-bold text-[#E05600] dark:text-orange-400 leading-none truncate">
                    {className}
                  </span>
                  <span className="shrink-0 inline-flex items-center px-2 py-[3px] rounded-md bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700 text-[#0B1F4B] dark:text-slate-200 text-[10.5px] font-semibold tracking-wide leading-none">
                    {courseState.medium}
                  </span>
                </div>

                <div className="flex items-baseline justify-between gap-3">
                  <h1 className="text-[21px] xl:text-[24px] font-extrabold text-[#0B1F4B] dark:text-white tracking-tight leading-snug min-w-0">
                    {mainTitle}
                  </h1>
                  {courseState.academicYear && (
                    <span className="shrink-0 text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-none whitespace-nowrap tabular-nums">
                      Session: {courseState.academicYear}
                    </span>
                  )}
                </div>
              </div>

              {hasDistinctSubtitle && (
                <p className="text-[13px] font-semibold text-[#155EEF] dark:text-blue-400 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 shrink-0" />
                  <span>{subTitleLabel}</span>
                </p>
              )}

              {renderCourseMetaRows()}

              <div className="pt-3 border-t border-[#DCE4F0]/80 dark:border-slate-800 flex items-center justify-between flex-wrap gap-3">
                {renderPriceInline('hero')}

                {renderDetailCtas('inline')}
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
                    {courseState.subjects.length}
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
                <div className="p-3.5 sm:p-5 space-y-5">
                  {/* A. About This Course */}
                  <div className="space-y-3">
                    <h3 className="text-[14px] sm:text-[15px] font-bold text-[#0B1F4B] dark:text-white flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="w-6 h-6 rounded-md bg-[#EFF6FF] dark:bg-blue-950/55 border border-[#DBEAFE]/80 dark:border-blue-800/50 text-[#155EEF] dark:text-blue-400 inline-flex items-center justify-center shrink-0"
                      >
                        <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      </span>
                      <span>About This Course</span>
                    </h3>

                    <div
                      data-course-detail-description="true"
                      className="max-w-[66ch] border-l-2 border-[#DBEAFE] dark:border-blue-800/60 pl-3 sm:pl-3.5 space-y-2.5 sm:space-y-3"
                    >
                      {aboutParagraphs.map((paragraph, pIdx) => (
                        <p
                          key={pIdx}
                          className={cn(
                            'leading-[1.68]',
                            pIdx === 0 && aboutParagraphs.length > 1
                              ? 'text-[13px] sm:text-[13.5px] text-slate-700 dark:text-slate-200'
                              : 'text-[12.5px] sm:text-[13.5px] text-slate-600 dark:text-slate-300'
                          )}
                        >
                          {renderHighlightedCourseText(paragraph, mainTitle, className)}
                        </p>
                      ))}
                    </div>
                  </div>

                  {/* B. Subjects Included */}
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-3">
                    <div className="flex items-center gap-2">
                      <h3 className="text-[14px] sm:text-[15px] font-bold text-[#0B1F4B] dark:text-white flex items-center gap-2">
                        <span>Subjects Included</span>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#EFF6FF] dark:bg-blue-950/50 border border-[#DBEAFE] dark:border-blue-800/50 text-[#155EEF] dark:text-blue-400 text-[11px] font-bold tabular-nums leading-none">
                          {courseState.subjects.length}
                        </span>
                      </h3>
                    </div>

                    {courseState.subjects.length === 0 ? (
                      <div className="rounded-xl border border-[#E2E8F0] dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-800/30 px-3.5 py-3 text-[12.5px] text-slate-500 dark:text-slate-400">
                        Subjects will appear here once added for this course.
                      </div>
                    ) : (
                      <div
                        data-course-detail-subjects="true"
                        className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                      >
                        {courseState.subjects.map((subj) => {
                          const { chapters: subjChapters } = countSubjectChaptersAndNotes(subj);
                          return (
                            <div
                              key={subj.id}
                              data-course-detail-subject-item={`${courseState.name}::${subj.name}`}
                              className="px-3 py-2.5 sm:px-3.5 rounded-xl border border-[#E2E8F0] dark:border-slate-800 bg-[#FAFBFD] hover:bg-white dark:bg-slate-800/45 dark:hover:bg-slate-800/75 hover:border-[#BFDBFE] dark:hover:border-blue-800/70 shadow-[0_1px_2px_rgba(11,31,75,0.03)] hover:shadow-[0_4px_12px_-6px_rgba(21,94,239,0.16)] flex items-center gap-3 min-w-0 transition-all duration-150"
                            >
                              <span
                                aria-hidden="true"
                                className="w-8 h-8 rounded-lg bg-[#EFF6FF] dark:bg-blue-950/60 border border-[#DBEAFE]/90 dark:border-blue-800/50 text-[#155EEF] dark:text-blue-400 inline-flex items-center justify-center shrink-0"
                              >
                                {renderSubjectIcon(subj.name, 'w-4 h-4')}
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="text-[13px] sm:text-[13.5px] font-bold text-[#0B1F4B] dark:text-white leading-snug truncate">
                                  {subj.name}
                                </p>
                                <p className="text-[11px] sm:text-[11.5px] font-medium text-slate-500 dark:text-slate-400 tabular-nums mt-0.5 truncate">
                                  {formatCount(subjChapters, 'Chapter', 'Chapters')} ·{' '}
                                  {formatCount(subj.totalVideos, 'Video', 'Videos')}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                /* ── CONTENT TAB (Course Subjects → Chapter-wise PDF Notes) ── */
                <div data-course-detail-content="true" className="p-3.5 sm:p-5 space-y-3">
                  {/* 1. Compact Content Header */}
                  <div className="flex items-center justify-between gap-2.5 pb-2.5 border-b border-slate-100 dark:border-slate-800/80">
                    <div className="min-w-0">
                      <h3 className="text-[14px] sm:text-[15px] font-bold text-[#0B1F4B] dark:text-white leading-tight">
                        Chapter-wise Notes
                      </h3>
                      <p className="text-[11.5px] sm:text-[12px] font-medium text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                        {formatCount(courseState.subjects.length, 'Subject', 'Subjects')} ·{' '}
                        {formatCount(totalChapters, 'Chapter', 'Chapters')}
                        {totalNotesPdf > 0 && ` · ${formatCount(totalNotesPdf, 'Notes PDF', 'Notes PDFs')}`}
                      </p>
                    </div>

                    {courseState.subjects.length > 1 && (
                      <button
                        type="button"
                        onClick={toggleExpandAllSubjects}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11.5px] sm:text-[12px] font-semibold text-[#155EEF] hover:text-[#0B1F4B] hover:bg-[#EFF6FF] dark:text-blue-400 dark:hover:text-blue-300 dark:hover:bg-blue-950/50 transition-colors cursor-pointer shrink-0"
                      >
                        {allExpanded ? (
                          <ChevronsDownUp className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <ChevronsUpDown className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span>{allExpanded ? 'Collapse All' : 'Expand All'}</span>
                      </button>
                    )}
                  </div>

                  {courseState.subjects.length === 0 ? (
                    <div className="rounded-xl border border-[#DCE4F0] dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-800/30 px-4 py-4 text-center space-y-1">
                      <p className="text-[13px] font-semibold text-[#0B1F4B] dark:text-white">
                        Chapter-wise notes coming soon
                      </p>
                      <p className="text-[12px] text-slate-500 dark:text-slate-400">
                        Subjects and chapter PDF notes for this course will appear here once added.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {courseState.subjects.map((subj) => {
                        const { chapters: subjChapters, notes: subjNotesPdf } =
                          countSubjectChaptersAndNotes(subj);
                        const isExpanded = expandedSubjectIds.includes(subj.id);

                        return (
                          <div
                            key={subj.id}
                            data-course-content-subject={subj.name}
                            className="rounded-xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_1px_2px_rgba(11,31,75,0.03)] overflow-hidden"
                          >
                            {/* 2. Subject Accordion Header */}
                            <button
                              type="button"
                              aria-expanded={isExpanded}
                              onClick={() => toggleSubjectExpand(subj.id)}
                              className="w-full px-3 py-2.5 sm:px-3.5 bg-white dark:bg-slate-900 hover:bg-[#FAFBFD] dark:hover:bg-slate-800/60 flex items-center justify-between gap-2.5 text-left cursor-pointer transition-colors"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span
                                  aria-hidden="true"
                                  className="w-7 h-7 rounded-lg bg-[#EFF6FF] dark:bg-blue-950/55 border border-[#DBEAFE]/80 dark:border-blue-800/50 text-[#155EEF] dark:text-blue-400 inline-flex items-center justify-center shrink-0"
                                >
                                  <BookOpen className="w-3.5 h-3.5" strokeWidth={2} />
                                </span>
                                <span className="text-[13px] sm:text-[13.5px] font-bold text-[#0B1F4B] dark:text-white truncate">
                                  {subj.name}
                                </span>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#F8FAFC] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 text-[10.5px] sm:text-[11px] font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                                  {formatCount(subjChapters, 'Chapter', 'Chapters')}
                                  {subjNotesPdf > 0 && ` · ${formatCount(subjNotesPdf, 'PDF', 'PDFs')}`}
                                </span>
                                <ChevronDown
                                  className={cn(
                                    'w-4 h-4 text-slate-400 shrink-0 transition-transform duration-150',
                                    isExpanded ? 'rotate-0' : '-rotate-90'
                                  )}
                                />
                              </div>
                            </button>

                            {isExpanded && (
                              <div className="border-t border-slate-100 dark:border-slate-800/80">
                                {/* 5. Compact Empty Subject State */}
                                {subjChapters === 0 ? (
                                  <div className="px-3 py-2.5 sm:px-3.5 flex items-center gap-2 text-[12px] text-slate-500 dark:text-slate-400">
                                    <span
                                      aria-hidden="true"
                                      className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600 shrink-0"
                                    />
                                    <span>Chapters and notes will be available here soon.</span>
                                  </div>
                                ) : (
                                  subj.parts.map((part) => {
                                    const showPartHeader =
                                      subj.hasParts && part.name !== '__DIRECT__';
                                    return (
                                      <div key={part.name}>
                                        {/* 3. Subordinate Compact Part Label */}
                                        {showPartHeader && (
                                          <div className="px-3 py-1 sm:px-3.5 bg-[#F8FAFC] dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800/80">
                                            <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                              {part.name}
                                            </span>
                                          </div>
                                        )}

                                        {/* 4. Clean Chapter Rows */}
                                        <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                                          {part.chapters.map((chap, cIdx) => {
                                            const { prefix, title } = splitChapterLabel(chap.name);
                                            const chapterHeading = prefix
                                              ? `${prefix}: ${title}`
                                              : `Chapter ${cIdx + 1}: ${title}`;

                                            return (
                                              <div
                                                key={chap.name}
                                                className="px-3 py-2.5 sm:px-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 sm:gap-3 hover:bg-[#FAFBFD] dark:hover:bg-slate-800/30 transition-colors"
                                              >
                                                <div className="flex items-center gap-2.5 min-w-0">
                                                  <span className="w-6 h-6 rounded-md bg-[#F4F7FC] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 text-[10.5px] font-bold text-[#0B1F4B] dark:text-slate-300 inline-flex items-center justify-center tabular-nums shrink-0">
                                                    {String(cIdx + 1).padStart(2, '0')}
                                                  </span>
                                                  <p className="text-[12.5px] sm:text-[13px] font-semibold text-[#0B1F4B] dark:text-slate-100 leading-snug break-words sm:truncate">
                                                    {chapterHeading}
                                                  </p>
                                                </div>

                                                <div className="pl-[34px] sm:pl-0 shrink-0">
                                                    {chap.notesPdfUrl ? (
                                                      <a
                                                        href={chap.notesPdfUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        data-chapter-notes-pdf="true"
                                                        className="h-7 px-2.5 rounded-lg bg-[#EFF6FF] hover:bg-[#155EEF] text-[#155EEF] hover:text-white border border-[#DBEAFE] hover:border-[#155EEF] dark:bg-blue-950/50 dark:border-blue-800/60 dark:text-blue-400 dark:hover:bg-blue-600 dark:hover:text-white text-[11.5px] font-semibold inline-flex items-center gap-1.5 w-fit transition-colors"
                                                      >
                                                        <FileText className="w-3.5 h-3.5 shrink-0" />
                                                        <span>{chap.notesPdfTitle || 'View PDF'}</span>
                                                        <ArrowUpRight className="w-3 h-3 shrink-0" />
                                                      </a>
                                                    ) : isPremium && !isUnlocked ? (
                                                      <span
                                                        data-chapter-notes-locked="true"
                                                        className="inline-flex items-center gap-1.5 text-[11px] sm:text-[11.5px] font-medium text-amber-700/85 dark:text-amber-300/85"
                                                      >
                                                        <Lock className="w-3 h-3 shrink-0" />
                                                        <span>Unlock course for PDFs</span>
                                                      </span>
                                                    ) : (
                                                      <span
                                                        data-chapter-notes-optional="true"
                                                        className="inline-flex items-center gap-1.5 text-[11px] sm:text-[11.5px] font-medium text-slate-400 dark:text-slate-500"
                                                      >
                                                        <FileText className="w-3 h-3 text-slate-300 dark:text-slate-600 shrink-0" />
                                                        <span>Notes not available</span>
                                                      </span>
                                                    )}
                                                </div>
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

      <CourseSampleModal
        open={sampleModalOpen}
        onOpenChange={setSampleModalOpen}
        className={className}
        course={courseState}
        sampleVideos={sampleVideos}
        isPremium={isPremium}
        isUnlocked={isUnlocked}
        processingBuy={buyingCourse}
        onBuyCourse={() => {
          setSampleModalOpen(false);
          handleBuyCourse();
        }}
        onOpenFullCourse={() => router.push(exploreHref)}
      />
    </div>
  );
}
