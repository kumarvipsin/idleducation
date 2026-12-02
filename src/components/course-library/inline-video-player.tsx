'use client';

import React from 'react';
import { Play } from 'lucide-react';
import { getYouTubeEmbedUrl, type PlayableLibraryVideo } from '@/lib/course-library';

export function InlineVideoPlayer({
  video,
  isMountedViewport,
  shouldAutoplay,
  onStartPlay,
  integrated = false,
}: {
  video: PlayableLibraryVideo;
  isMountedViewport: boolean;
  shouldAutoplay: boolean;
  onStartPlay: () => void;
  integrated?: boolean;
}) {
  const embedSrc = getYouTubeEmbedUrl(video.youtubeUrl, shouldAutoplay);

  if (!isMountedViewport) {
    return (
      <button
        type="button"
        onClick={onStartPlay}
        className={
          integrated
            ? 'relative w-full aspect-video overflow-hidden bg-slate-900 block cursor-pointer group'
            : 'relative w-full aspect-video rounded-xl overflow-hidden bg-slate-900 border border-slate-200/70 dark:border-slate-800 block cursor-pointer group'
        }
        aria-label={`Play ${video.title}`}
      >
        {video.thumbnailUrl && (
          <img
            src={video.thumbnailUrl}
            alt={video.title}
            className="w-full h-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
          <span className="w-12 h-12 rounded-full bg-white/95 flex items-center justify-center shadow-md">
            <Play className="w-5 h-5 fill-[#0B1F4B] text-[#0B1F4B] ml-0.5" />
          </span>
        </div>
      </button>
    );
  }

  return (
    <div
      data-inline-player="true"
      className={
        integrated
          ? 'relative w-full aspect-video overflow-hidden bg-[#070B14] [transform:translate3d(0,0,0)] [backface-visibility:hidden]'
          : 'relative w-full aspect-video rounded-xl overflow-hidden bg-[#070B14] border border-slate-900/10 dark:border-slate-800 shadow-[0_6px_18px_-6px_rgba(11,31,75,0.18)] [transform:translate3d(0,0,0)] [backface-visibility:hidden]'
      }
    >
      <iframe
        key={`${video.id}-${shouldAutoplay ? 'play' : 'idle'}`}
        className="w-full h-full border-0 block"
        src={embedSrc}
        title={video.title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
      />
    </div>
  );
}
