'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Crown,
  Loader2,
  Play,
  Sparkles,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import {
  getYouTubeEmbedUrl,
  type CourseLibraryGroup,
  type CourseSampleVideo,
} from '@/lib/course-library';

interface CourseSampleModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  className: string;
  course: CourseLibraryGroup | null;
  sampleVideos: CourseSampleVideo[];
  initialSampleId?: string;
  isPremium?: boolean;
  isUnlocked?: boolean;
  processingBuy?: boolean;
  onBuyCourse?: () => void;
  detailsHref?: string;
  onOpenFullCourse?: () => void;
}

/** Focused Course Intro & Free Demo popup player so students preview lessons without opening locked course chapters. */
export function CourseSampleModal({
  open,
  onOpenChange,
  className,
  course,
  sampleVideos,
  initialSampleId,
  isPremium = true,
  isUnlocked = false,
  processingBuy = false,
  onBuyCourse,
  detailsHref,
  onOpenFullCourse,
}: CourseSampleModalProps) {
  const [activeId, setActiveId] = useState<string>('');

  useEffect(() => {
    if (!open || sampleVideos.length === 0) return;
    if (initialSampleId && sampleVideos.some((s) => s.id === initialSampleId)) {
      setActiveId(initialSampleId);
      return;
    }
    setActiveId(sampleVideos[0].id);
  }, [open, initialSampleId, sampleVideos]);

  const activeSample = useMemo(() => {
    if (sampleVideos.length === 0) return null;
    return sampleVideos.find((s) => s.id === activeId) || sampleVideos[0];
  }, [sampleVideos, activeId]);

  if (!course || sampleVideos.length === 0 || !activeSample) {
    return null;
  }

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
  const discountPct =
    isPremium && courseOriginalPrice > coursePrice && coursePrice > 0
      ? Math.round(((courseOriginalPrice - coursePrice) / courseOriginalPrice) * 100)
      : 0;
  const showBuyFooter = isPremium && !isUnlocked && coursePrice > 0 && Boolean(onBuyCourse);
  const embedSrc = getYouTubeEmbedUrl(activeSample.youtubeUrl, true);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        slideFrom="bottom"
        data-course-sample-modal="true"
        className="w-[calc(100%-0.75rem)] sm:w-full sm:max-w-3xl max-h-[92vh] p-0 gap-0 overflow-hidden bg-white dark:bg-slate-900 border border-[#DCE4F0] dark:border-slate-800 rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col"
      >
        {/* Header */}
        <div className="px-4 py-3 pr-12 border-b border-[#E5ECF6] dark:border-slate-800 bg-[#F8FAFF] dark:bg-slate-900/90 shrink-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 text-[10px] font-extrabold uppercase tracking-wider leading-none">
              <Sparkles className="w-3 h-3 shrink-0" />
              <span>
                {sampleVideos.length === 1
                  ? activeSample.badgeLabel
                  : `${sampleVideos.length} Free Samples`}
              </span>
            </span>
            {className && (
              <span className="text-[11px] font-bold text-[#E05600] dark:text-orange-400">
                {className}
              </span>
            )}
          </div>
          <DialogTitle className="text-[14.5px] sm:text-[16px] font-extrabold text-[#0B1F4B] dark:text-white leading-snug mt-1 truncate">
            {course.name} — Free Sample Preview
          </DialogTitle>
          <DialogDescription className="sr-only">
            Watch course intro and free demo videos before unlocking {course.name}.
          </DialogDescription>
        </div>

        {/* Scrollable Video Player + Optional Multi-Demo List */}
        <div className="flex-1 overflow-y-auto">
          <div className="bg-[#06112C]">
            <div className="relative w-full aspect-video">
              {embedSrc ? (
                <iframe
                  key={activeSample.id}
                  src={embedSrc}
                  title={activeSample.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full border-0"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-sm text-slate-300">
                  Preview unavailable for this link.
                </div>
              )}
            </div>
          </div>

          {/* Active Demo Title Bar */}
          <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[13.5px] sm:text-[14.5px] font-bold text-[#0B1F4B] dark:text-white leading-snug">
                  {activeSample.title}
                </p>
                <p className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                  {activeSample.contextLabel}
                </p>
              </div>
              <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800/50 text-[#155EEF] dark:text-blue-400 text-[10px] font-bold uppercase tracking-wide">
                {activeSample.badgeLabel}
              </span>
            </div>
          </div>

          {/* Free Demo Switcher (only shown when 2+ demos exist) */}
          {sampleVideos.length > 1 && (
            <div className="p-3.5 sm:px-4 sm:py-3 space-y-2 bg-[#FAFBFD] dark:bg-slate-950/40">
              <p className="text-[11px] font-bold uppercase tracking-[0.07em] text-slate-500 dark:text-slate-400">
                More Free Demos ({sampleVideos.length})
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {sampleVideos.map((item, idx) => {
                  const active = item.id === activeSample.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      data-sample-playlist-item={item.id}
                      onClick={() => setActiveId(item.id)}
                      className={cn(
                        'w-full text-left p-2 rounded-xl border flex items-center gap-2.5 transition-all cursor-pointer',
                        active
                          ? 'border-[#155EEF] bg-[#EFF6FF]/70 dark:bg-blue-950/35 ring-1 ring-[#155EEF]/20'
                          : 'border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#BFD3F8]'
                      )}
                    >
                      <div className="relative w-16 aspect-video rounded-md overflow-hidden bg-[#06112C] shrink-0 flex items-center justify-center">
                        {item.thumbnailUrl ? (
                          <img
                            src={item.thumbnailUrl}
                            alt={item.title}
                            className="w-full h-full object-cover opacity-85"
                          />
                        ) : null}
                        <span
                          className={cn(
                            'absolute inset-0 flex items-center justify-center bg-black/25',
                            active && 'bg-[#155EEF]/35'
                          )}
                        >
                          <Play className="w-3.5 h-3.5 text-white fill-white" />
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wide">
                            {item.isIntro ? 'Intro' : `Demo ${idx + 1}`}
                          </span>
                          <span className="text-[10px] text-slate-400 truncate">
                            · {item.contextLabel}
                          </span>
                        </div>
                        <p
                          className={cn(
                            'text-[12px] font-semibold leading-snug line-clamp-1 mt-0.5',
                            active
                              ? 'text-[#155EEF] dark:text-blue-400 font-bold'
                              : 'text-[#0B1F4B] dark:text-slate-100'
                          )}
                        >
                          {item.title}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Conversion Footer */}
        {(showBuyFooter || detailsHref || (isUnlocked && onOpenFullCourse)) && (
          <div className="px-4 py-3 border-t border-[#E5ECF6] dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-900 flex items-center justify-between gap-2.5 flex-wrap shrink-0">
            {showBuyFooter ? (
              <>
                <div className="flex items-center gap-2 min-w-0">
                  <div className="flex items-baseline gap-1.5 tabular-nums">
                    <span className="text-[17px] sm:text-[18px] font-extrabold text-[#0B1F4B] dark:text-white">
                      ₹{coursePrice.toLocaleString('en-IN')}
                    </span>
                    {courseOriginalPrice > coursePrice && (
                      <span className="text-[11.5px] line-through text-slate-400">
                        ₹{courseOriginalPrice.toLocaleString('en-IN')}
                      </span>
                    )}
                  </div>
                  {discountPct > 0 && (
                    <span className="inline-flex px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200/80 text-amber-700 text-[10px] font-extrabold">
                      {discountPct}% OFF
                    </span>
                  )}
                  {course.validity && (
                    <span className="hidden md:inline text-[11.5px] text-slate-500 truncate">
                      · {course.validity}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 ml-auto">
                  {detailsHref && (
                    <Link
                      href={detailsHref}
                      onClick={() => onOpenChange(false)}
                      className="h-9 sm:h-10 px-3 rounded-[5px] border border-[#DCE3ED] dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-[#F8FAFF] text-[#0B1F4B] dark:text-slate-100 text-[12px] font-semibold inline-flex items-center justify-center transition-colors"
                    >
                      Course Details
                    </Link>
                  )}
                  <button
                    type="button"
                    data-sample-modal-buy-btn="true"
                    disabled={processingBuy}
                    onClick={onBuyCourse}
                    className="h-9 sm:h-10 px-4 rounded-[5px] bg-gradient-to-b from-amber-300 to-amber-400 hover:from-amber-200 hover:to-amber-300 text-[#0B1F4B] text-[12.5px] font-extrabold inline-flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {processingBuy ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                    ) : (
                      <Crown className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>
                      {processingBuy
                        ? 'Processing...'
                        : `Buy Now · ₹${coursePrice.toLocaleString('en-IN')}`}
                    </span>
                  </button>
                </div>
              </>
            ) : (
              <div className="w-full flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Full Course Access Available</span>
                </span>
                <div className="flex items-center gap-2">
                  {detailsHref && (
                    <Link
                      href={detailsHref}
                      onClick={() => onOpenChange(false)}
                      className="h-9 px-3 rounded-[5px] border border-[#DCE3ED] dark:border-slate-700 bg-white text-[#0B1F4B] text-[12px] font-semibold inline-flex items-center justify-center"
                    >
                      Course Details
                    </Link>
                  )}
                  {onOpenFullCourse && (
                    <button
                      type="button"
                      onClick={() => {
                        onOpenChange(false);
                        onOpenFullCourse();
                      }}
                      className="h-9 px-4 rounded-[5px] bg-[#0B1F4B] hover:bg-[#155EEF] text-white text-[12px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Open Full Course</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
