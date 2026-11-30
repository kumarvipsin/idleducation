'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Play } from 'lucide-react';
import { cn } from '@/lib/utils';

export function CourseCardCoverMedia({
  thumbnailUrl,
  classNameLabel,
  courseTitle,
  courseName,
  isActive,
  heightClass = 'h-[144px] sm:h-[150px]',
}: {
  thumbnailUrl?: string;
  classNameLabel: string;
  courseTitle: string;
  courseName: string;
  isActive?: boolean;
  heightClass?: string;
}) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [imgFailed, setImgFailed] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  useEffect(() => {
    setImgFailed(false);
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setImgLoaded(true);
    } else {
      setImgLoaded(false);
    }
  }, [thumbnailUrl]);

  const showImg = Boolean(thumbnailUrl) && !imgFailed;

  return (
    <div
      data-course-card-media="true"
      className={cn(
        'relative w-full shrink-0 overflow-hidden border-b border-[#E8EEF6] dark:border-slate-800 bg-gradient-to-br from-[#08173A] via-[#0E275E] to-[#1D4ED8] select-none',
        heightClass
      )}
    >
      <div
        className={cn(
          'absolute inset-0 z-0 flex flex-col justify-between p-3.5 bg-gradient-to-br from-[#08173A] via-[#0E275E] to-[#1D4ED8] transition-opacity duration-200',
          showImg && imgLoaded ? 'opacity-0 pointer-events-none' : 'opacity-100'
        )}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle,_rgba(147,197,253,0.14)_1px,_transparent_1px)] [background-size:16px_16px] opacity-40 pointer-events-none"
        />
        <div className="relative z-10 flex items-center justify-between gap-2">
          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-white/12 border border-white/20 text-blue-50 text-[10px] font-semibold tracking-wide uppercase">
            {classNameLabel}
          </span>
        </div>
        <div className="relative z-10 flex items-end justify-between gap-3">
          <div className="min-w-0 space-y-0.5">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-200/90 truncate">
              {courseTitle}
            </p>
            <p className="text-[14.5px] sm:text-[15.5px] font-bold text-white leading-tight line-clamp-2">
              {courseName}
            </p>
          </div>
          <div className="w-9 h-9 rounded-full bg-white/95 text-[#155EEF] flex items-center justify-center shadow-sm shrink-0 group-hover/card:bg-white transition-colors">
            <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
          </div>
        </div>
      </div>

      {showImg && (
        <img
          ref={imgRef}
          src={thumbnailUrl}
          alt={`${courseName} cover`}
          loading="eager"
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgFailed(true)}
          className={cn(
            'relative z-[1] w-full h-full object-cover object-center group-hover/card:scale-[1.015] transition-[transform,opacity] duration-300 ease-out',
            imgLoaded ? 'opacity-100' : 'opacity-0'
          )}
        />
      )}
    </div>
  );
}
