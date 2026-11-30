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
        'relative w-full shrink-0 overflow-hidden bg-gradient-to-br from-[#071538] via-[#0B1F4B] to-[#1D4ED8] select-none',
        heightClass
      )}
    >
      <div
        className={cn(
          'absolute inset-0 z-0 flex flex-col justify-between p-3.5 bg-gradient-to-br from-[#071538] via-[#0E2963] to-[#1D4ED8] transition-opacity duration-200',
          showImg && imgLoaded ? 'opacity-0 pointer-events-none' : 'opacity-100'
        )}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle,_rgba(147,197,253,0.16)_1px,_transparent_1px)] [background-size:14px_14px] opacity-65 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute -right-8 -bottom-10 w-36 h-36 rounded-full bg-sky-400/20 blur-2xl pointer-events-none"
        />
        <div className="relative z-10 flex items-center justify-between gap-2">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-white/12 border border-white/20 text-blue-100 text-[10px] font-bold tracking-wider uppercase">
            {classNameLabel}
          </span>
        </div>
        <div className="relative z-10 flex items-end justify-between gap-3">
          <div className="min-w-0 space-y-0.5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-sky-300/90 truncate">
              {courseTitle}
            </p>
            <p className="text-[15px] sm:text-[16px] font-extrabold text-white leading-tight line-clamp-2">
              {courseName}
            </p>
          </div>
          <div className="w-10 h-10 rounded-full bg-white/95 text-[#155EEF] flex items-center justify-center shadow-md shrink-0 group-hover/card:scale-105 transition-transform">
            <Play className="w-4 h-4 fill-current ml-0.5" />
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
            'relative z-[1] w-full h-full object-cover group-hover/card:scale-[1.03] transition-all duration-300',
            imgLoaded ? 'opacity-100' : 'opacity-0'
          )}
        />
      )}

      {isActive && (
        <span className="absolute top-2.5 right-2.5 z-10 px-2.5 py-0.5 rounded-full bg-white/95 dark:bg-slate-900/95 text-[#155EEF] dark:text-blue-400 border border-blue-200/80 text-[10px] font-extrabold uppercase tracking-wider shadow-xs">
          Playing
        </span>
      )}
    </div>
  );
}
