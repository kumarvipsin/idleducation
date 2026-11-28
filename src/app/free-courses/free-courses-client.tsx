'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Play,
  Search,
  X,
  ChevronDown,
  BookOpen,
  SlidersHorizontal,
  Check,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { parseYouTubeUrl } from '@/lib/youtube';
import type { TFreeLibraryClass } from '@/app/actions/types';

function HeroIllustration() {
  return (
    <svg
      viewBox="0 0 320 165"
      fill="none"
      aria-hidden="true"
      className="w-[132px] min-[400px]:w-[146px] sm:w-[196px] md:w-[225px] lg:w-[270px] h-auto shrink-0 select-none"
    >
      {/* Subtle light reflection shape */}
      <ellipse cx="170" cy="146" rx="126" ry="10" fill="#C7DDF9" opacity="0.55" />

      {/* Stack of Books on Left */}
      <g>
        {/* Bottom Blue Book */}
        <rect x="18" y="122" width="74" height="16" rx="4" fill="#2563EB" />
        <rect x="22" y="125" width="54" height="10" rx="2" fill="#DBEAFE" />
        {/* Middle Yellow Book */}
        <rect x="26" y="106" width="66" height="16" rx="4" fill="#F59E0B" />
        <rect x="30" y="109" width="48" height="10" rx="2" fill="#FEF3C7" />
        {/* Top Blue-Teal Book */}
        <rect x="34" y="90" width="56" height="16" rx="4" fill="#38BDF8" />
        <rect x="38" y="93" width="40" height="10" rx="2" fill="#E0F2FE" />
      </g>

      {/* Open Laptop in Center */}
      <g>
        {/* Screen Lid */}
        <rect x="98" y="24" width="144" height="96" rx="10" fill="#1E293B" />
        <rect x="104" y="30" width="132" height="84" rx="6" fill="url(#heroLaptopScreen)" />
        {/* Center White Play Button inside Laptop */}
        <circle cx="170" cy="72" r="20" fill="#FFFFFF" opacity="0.96" />
        <polygon points="165,63 181,72 165,81" fill="#155EEF" />
        {/* Laptop Base */}
        <path d="M84 122H256L264 134C265 136 263.5 138 261 138H79C76.5 138 75 136 76 134L84 122Z" fill="#CBD5E1" />
        <rect x="148" y="125" width="44" height="4" rx="2" fill="#94A3B8" />
      </g>

      {/* Pencil Cup on Right */}
      <g>
        {/* Ruler & Pencils sticking out */}
        <rect x="268" y="68" width="9" height="40" rx="2" transform="rotate(-8 268 68)" fill="#FBBF24" />
        <rect x="282" y="64" width="7" height="44" rx="2" transform="rotate(6 282 64)" fill="#F97316" />
        <rect x="275" y="72" width="7" height="38" rx="2" fill="#38BDF8" />
        {/* Blue Cup */}
        <path d="M262 96H298L294 136C293.6 138.2 291.7 140 289.4 140H270.6C268.3 140 266.4 138.2 266 136L262 96Z" fill="#2563EB" />
        <rect x="260" y="92" width="40" height="7" rx="3.5" fill="#1D4ED8" />
      </g>

      <defs>
        <linearGradient id="heroLaptopScreen" x1="104" y1="30" x2="236" y2="114" gradientUnits="userSpaceOnUse">
          <stop stopColor="#2563EB" />
          <stop offset="1" stopColor="#0EA5E9" />
        </linearGradient>
      </defs>
    </svg>
  );
}

// ── TYPES & HELPERS ──────────────────────────────────────────────────────────
interface PlayableVideo {
  id: string;
  title: string;
  description?: string;
  youtubeUrl: string;
  isPlaylist: boolean;
  thumbnailUrl?: string;
  medium?: string;
  subject: string;
  partName: string;
  chapterName: string;
  order: number;
}

interface ChapterGroup {
  name: string;
  videos: PlayableVideo[];
}

interface PartGroup {
  name: string;
  chapters: ChapterGroup[];
}

interface SubjectGroup {
  name: string;
  hasParts: boolean;
  parts: PartGroup[];
  totalVideos: number;
}

function getHeroHighlightLabel(classTabs: string[]): string {
  if (classTabs.length === 0) return 'Video Library';
  const nums = classTabs
    .map((c) => {
      const m = c.match(/^class\s*(\d+)$/i);
      return m ? Number(m[1]) : null;
    })
    .filter((n): n is number => n !== null);
  if (nums.length === classTabs.length) {
    if (nums.length === 1) return `Class ${nums[0]}`;
    const min = Math.min(...nums);
    const max = Math.max(...nums);
    if (max - min + 1 === nums.length) return `Classes ${min}–${max}`;
  }
  return classTabs.length === 1 ? classTabs[0] : 'All Classes';
}

function getSubjectSortWeight(subjectName: string = ''): number {
  const s = subjectName.toLowerCase().trim();
  if (s.includes('math')) return 1;
  if (s.includes('sci') || s.includes('phy') || s.includes('chem') || s.includes('bio')) return 2;
  if (s.includes('eng')) return 3;
  if (s.includes('soc') || s.includes('sst') || s.includes('geo') || s.includes('hist') || s.includes('civic') || s.includes('polit') || s.includes('eco')) return 4;
  return 99;
}

function sanitizeThumbUrl(url?: string): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed || trimmed.includes('dQw4w9WgXcQ')) return undefined;
  return trimmed;
}

function normalizeText(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ');
}

function parsePartAndChapter(
  rawChapter: string,
  courseMeta: { batchName?: string; category?: string }
): { explicitPart: string | null; chapterName: string } {
  const cleanChapter = normalizeText(rawChapter || 'General Lessons');
  const partRe = new RegExp('^(Part\\s*\\d+)\\s*[\\x3a|/–—-]?\\s*(.+)$', 'i');
  const partMatch = cleanChapter.match(partRe);
  if (partMatch) {
    const partNum = partMatch[1].replace(/\s+/g, ' ').replace(/^part/i, 'Part');
    return {
      explicitPart: partNum,
      chapterName: normalizeText(partMatch[2]),
    };
  }
  const metaText = `${courseMeta.batchName || ''} ${courseMeta.category || ''}`;
  const metaPart = metaText.match(/\b(Part\s*\d+)\b/i);
  if (metaPart) {
    return {
      explicitPart: metaPart[1].replace(/\s+/g, ' ').replace(/^part/i, 'Part'),
      chapterName: cleanChapter,
    };
  }
  return { explicitPart: null, chapterName: cleanChapter };
}

function extractLeadingNumber(name: string, pattern: RegExp): number | null {
  const match = normalizeText(name).match(pattern);
  return match ? Number(match[1]) : null;
}

function compareChapterNames(a: string, b: string): number {
  const numA = extractLeadingNumber(a, /^(?:chapter|ch\.?|unit|lesson)?\s*(\d+)/i);
  const numB = extractLeadingNumber(b, /^(?:chapter|ch\.?|unit|lesson)?\s*(\d+)/i);
  if (numA !== null && numB !== null && numA !== numB) return numA - numB;
  return a.localeCompare(b, 'en', { numeric: true, sensitivity: 'base' });
}

function comparePartNames(a: string, b: string): number {
  const numA = extractLeadingNumber(a, /^part\s*(\d+)/i);
  const numB = extractLeadingNumber(b, /^part\s*(\d+)/i);
  if (numA !== null && numB !== null && numA !== numB) return numA - numB;
  return a.localeCompare(b, 'en', { numeric: true, sensitivity: 'base' });
}

function splitChapterLabel(chapterName: string): { prefix: string | null; title: string } {
  const clean = normalizeText(chapterName);
  const chapRe = new RegExp('^(Chapter\\s*\\d+)\\s*[\\x3a|–—-]?\\s*(.+)$', 'i');
  const match = clean.match(chapRe);
  if (match) {
    return {
      prefix: match[1].replace(/^chapter/i, 'Chapter').replace(/\s+/g, ' '),
      title: normalizeText(match[2]),
    };
  }
  return { prefix: null, title: clean };
}

function getYouTubeEmbedUrl(url: string, autoplay: boolean): string {
  if (!url) return '';
  const parsed = parseYouTubeUrl(url);
  const autoFlag = autoplay ? '1' : '0';

  if (parsed.playlistId && (!parsed.videoId || parsed.type === 'playlist')) {
    return `https://www.youtube.com/embed/videoseries?list=${parsed.playlistId}&autoplay=${autoFlag}&rel=0&playsinline=1&modestbranding=1`;
  }
  if (parsed.videoId) {
    return `https://www.youtube.com/embed/${parsed.videoId}?autoplay=${autoFlag}&rel=0&playsinline=1&modestbranding=1${parsed.playlistId ? `&list=${parsed.playlistId}` : ''}`;
  }
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|shorts\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
  if (match && match[1]) {
    return `https://www.youtube.com/embed/${match[1]}?autoplay=${autoFlag}&rel=0&playsinline=1&modestbranding=1`;
  }
  return url;
}

// Maps backend Class Library -> clean searchable Subject -> optional Part -> Chapter -> Topic hierarchy
function filterLibraryClassSubjects(classDoc: TFreeLibraryClass | null, query: string): SubjectGroup[] {
  if (!classDoc) return [];
  const q = query.toLowerCase().trim();
  const groups: SubjectGroup[] = [];

  const mapChapters = (
    rawChapters: TFreeLibraryClass['subjects'][number]['parts'][number]['chapters'],
    subjName: string,
    partLabel: string,
    parentMatches: boolean
  ): ChapterGroup[] => {
    const chapters: ChapterGroup[] = [];
    rawChapters.forEach((chap) => {
      if (chap.status === 'hide') return;
      const chapMatches = parentMatches || chap.name.toLowerCase().includes(q);
      const videos: PlayableVideo[] = [];

      chap.topics.forEach((tp) => {
        if (tp.status === 'hide' || !tp.youtubeUrl) return;
        const topicMatches =
          chapMatches ||
          tp.name.toLowerCase().includes(q) ||
          Boolean(tp.description?.toLowerCase().includes(q));
        if (!topicMatches) return;

        const parsed = parseYouTubeUrl(tp.youtubeUrl);
        videos.push({
          id: tp.id,
          title: tp.name,
          description: tp.description,
          youtubeUrl: tp.youtubeUrl,
          isPlaylist: tp.youtubeType === 'playlist' || parsed.type === 'playlist',
          thumbnailUrl: sanitizeThumbUrl(tp.thumbnailUrl || parsed.thumbnailUrl),
          medium: tp.medium,
          subject: subjName,
          partName: partLabel,
          chapterName: chap.name,
          order: tp.order,
        });
      });

      if (videos.length > 0 || !q || chapMatches) {
        chapters.push({ name: chap.name, videos });
      }
    });
    return chapters;
  };

  classDoc.subjects.forEach((subj) => {
    const subjMatches = !q || subj.name.toLowerCase().includes(q);
    const hasParts = subj.parts.length > 0;
    const parts: PartGroup[] = [];

    if (hasParts) {
      const directChapters = mapChapters(subj.chapters || [], subj.name, 'General', subjMatches);
      if (directChapters.length > 0) {
        parts.push({ name: 'General', chapters: directChapters });
      }

      subj.parts.forEach((part) => {
        const partMatches = subjMatches || part.name.toLowerCase().includes(q);
        const chapters = mapChapters(part.chapters, subj.name, part.name, partMatches);
        if (chapters.length > 0 || !q) {
          parts.push({ name: part.name, chapters });
        }
      });
    } else {
      const chapters = mapChapters(subj.chapters || [], subj.name, '', subjMatches);
      if (chapters.length > 0 || !q) {
        parts.push({ name: '__DIRECT__', chapters });
      }
    }

    const totalVideos = parts.reduce(
      (acc, p) => acc + p.chapters.reduce((ca, ch) => ca + ch.videos.length, 0),
      0
    );

    if (
      !q ||
      subjMatches ||
      parts.some((p) => p.chapters.length > 0)
    ) {
      groups.push({
        name: subj.name,
        hasParts,
        parts,
        totalVideos,
      });
    }
  });

  return groups;
}

// Inline 16:9 Video Player Panel (renders active YouTube iframe without popup/modal)
function InlineVideoPlayer({
  video,
  isMountedViewport,
  shouldAutoplay,
  onStartPlay,
}: {
  video: PlayableVideo;
  isMountedViewport: boolean;
  shouldAutoplay: boolean;
  onStartPlay: () => void;
}) {
  const embedSrc = getYouTubeEmbedUrl(video.youtubeUrl, shouldAutoplay);

  if (!isMountedViewport) {
    return (
      <button
        type="button"
        onClick={onStartPlay}
        className="relative w-full aspect-video rounded-xl overflow-hidden bg-slate-900 border border-slate-200/70 dark:border-slate-800 block cursor-pointer group"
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
      className="relative w-full aspect-video rounded-xl overflow-hidden bg-[#070B14] border border-slate-900/10 dark:border-slate-800 shadow-[0_6px_18px_-6px_rgba(11,31,75,0.18)]"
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

interface FreeCoursesClientProps {
  library: TFreeLibraryClass[];
}

export function FreeCoursesClient({ library }: FreeCoursesClientProps) {
  const searchParams = useSearchParams();

  // Only show classes actually created by Admin
  const classTabs = useMemo(
    () => library.map((cls) => cls.name.trim()).filter(Boolean),
    [library]
  );

  // Deterministic initial state matching SSR (zero hydration mismatch)
  const initialClass = searchParams.get('class') || '';
  const [selectedClass, setSelectedClass] = useState<string>(() => {
    const matched = classTabs.find(
      (c) => c.toLowerCase() === initialClass.toLowerCase().trim()
    );
    return matched || classTabs[0] || '';
  });
  const [selectedSubject, setSelectedSubject] = useState<string>(searchParams.get('subject') || '');
  const [selectedPart, setSelectedPart] = useState<string>('');
  const [selectedChapter, setSelectedChapter] = useState<string>('');
  const [selectedVideoId, setSelectedVideoId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [shouldAutoplay, setShouldAutoplay] = useState<boolean>(false);
  const [openDropdown, setOpenDropdown] = useState<'subject' | 'part' | null>(null);
  const [dropdownLeft, setDropdownLeft] = useState<number>(0);
  const filterBarRef = useRef<HTMLDivElement>(null);
  const closeDropdownTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelCloseDropdown = () => {
    if (closeDropdownTimerRef.current) {
      clearTimeout(closeDropdownTimerRef.current);
      closeDropdownTimerRef.current = null;
    }
  };

  const closeDropdown = () => {
    cancelCloseDropdown();
    setOpenDropdown(null);
  };

  const scheduleCloseDropdown = () => {
    cancelCloseDropdown();
    closeDropdownTimerRef.current = setTimeout(() => {
      closeDropdownTimerRef.current = null;
      setOpenDropdown(null);
    }, 120);
  };

  const toggleFilterDropdown = (type: 'subject' | 'part', triggerEl: HTMLButtonElement) => {
    cancelCloseDropdown();
    if (openDropdown === type) {
      setOpenDropdown(null);
      return;
    }
    if (filterBarRef.current) {
      const containerRect = filterBarRef.current.getBoundingClientRect();
      const triggerRect = triggerEl.getBoundingClientRect();
      const menuMinWidth = type === 'subject' ? 190 : 210;
      const rawLeft = triggerRect.left - containerRect.left;
      const maxLeft = Math.max(0, containerRect.width - menuMinWidth);
      setDropdownLeft(Math.max(0, Math.min(rawLeft, maxLeft)));
    }
    setOpenDropdown(type);
  };

  useEffect(() => {
    if (!openDropdown) {
      cancelCloseDropdown();
      return;
    }
    const handlePointerDown = (e: MouseEvent) => {
      if (filterBarRef.current && !filterBarRef.current.contains(e.target as Node)) {
        closeDropdown();
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDropdown();
    };
    const handleWindowBlur = () => closeDropdown();
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('blur', handleWindowBlur);
    return () => {
      cancelCloseDropdown();
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, [openDropdown]);

  const activeClassTab = useMemo(
    () =>
      classTabs.find((c) => c.toLowerCase() === selectedClass.toLowerCase().trim()) ||
      classTabs[0] ||
      '',
    [classTabs, selectedClass]
  );

  // Sync external URL query param navigation (e.g., from Header dropdown)
  useEffect(() => {
    const cls = searchParams.get('class');
    const subj = searchParams.get('subject') || '';
    if (cls) {
      const matched = classTabs.find((c) => c.toLowerCase() === cls.toLowerCase().trim());
      if (matched && matched !== activeClassTab) {
        setSelectedClass(matched);
        setSelectedSubject(subj);
        setSelectedPart('');
        setSelectedChapter('');
        setSelectedVideoId('');
        setShouldAutoplay(false);
        return;
      }
    }
    if (subj && subj !== selectedSubject) {
      setSelectedSubject(subj);
    }
  }, [searchParams, classTabs, activeClassTab, selectedSubject]);

  // Active Class doc from Public library
  const activeClassDoc = useMemo(
    () =>
      library.find(
        (c) => c.name.toLowerCase().trim() === activeClassTab.toLowerCase().trim()
      ) || null,
    [library, activeClassTab]
  );

  // Hierarchy: Subject -> optional Part -> Chapter -> Video
  const subjectGroups = useMemo(
    () => filterLibraryClassSubjects(activeClassDoc, searchQuery),
    [activeClassDoc, searchQuery]
  );

  // Resolve valid active selections automatically
  const activeSubjectGroup = useMemo(() => {
    if (subjectGroups.length === 0) return null;
    return (
      subjectGroups.find((s) => s.name.toLowerCase() === selectedSubject.toLowerCase()) ||
      subjectGroups[0]
    );
  }, [subjectGroups, selectedSubject]);

  const activePartGroup = useMemo(() => {
    if (!activeSubjectGroup || activeSubjectGroup.parts.length === 0) return null;
    return (
      activeSubjectGroup.parts.find((p) => p.name === selectedPart) ||
      activeSubjectGroup.parts[0]
    );
  }, [activeSubjectGroup, selectedPart]);

  const activeChapterGroup = useMemo(() => {
    if (!activePartGroup || activePartGroup.chapters.length === 0) return null;
    return (
      activePartGroup.chapters.find((ch) => ch.name === selectedChapter) ||
      activePartGroup.chapters[0]
    );
  }, [activePartGroup, selectedChapter]);

  const activeVideo = useMemo(() => {
    if (!activeChapterGroup || activeChapterGroup.videos.length === 0) return null;
    return (
      activeChapterGroup.videos.find((v) => v.id === selectedVideoId) ||
      activeChapterGroup.videos[0]
    );
  }, [activeChapterGroup, selectedVideoId]);

  const syncUrl = (cls: string, subj?: string) => {
    if (typeof window === 'undefined' || !cls) return;
    const params = new URLSearchParams();
    params.set('class', cls);
    if (subj) params.set('subject', subj);
    window.history.replaceState(null, '', `?${params.toString()}`);
  };

  const handleSelectClass = (cls: string) => {
    setSelectedClass(cls);
    setSelectedSubject('');
    setSelectedPart('');
    setSelectedChapter('');
    setSelectedVideoId('');
    setShouldAutoplay(false);
    setOpenDropdown(null);
    syncUrl(cls);
  };

  const handleSelectSubject = (subjName: string) => {
    setSelectedSubject(subjName);
    setSelectedPart('');
    setSelectedChapter('');
    setSelectedVideoId('');
    setShouldAutoplay(false);
    setOpenDropdown(null);
    syncUrl(activeClassTab, subjName);
  };

  const handleSelectPart = (partName: string) => {
    setSelectedPart(partName);
    setSelectedChapter('');
    setSelectedVideoId('');
    setShouldAutoplay(false);
    setOpenDropdown(null);
  };

  const handleSelectChapter = (chapterName: string) => {
    setSelectedChapter(chapterName);
    setSelectedVideoId('');
    setShouldAutoplay(false);
  };

  const handleSelectVideo = (video: PlayableVideo) => {
    setSelectedChapter(video.chapterName);
    setSelectedVideoId(video.id);
    setShouldAutoplay(true);
  };

  const heroHighlight = useMemo(() => getHeroHighlightLabel(classTabs), [classTabs]);

  return (
    <div
      data-page="free-courses"
      className="bg-[#F6F8FC] dark:bg-slate-950 text-[#0B1F4B] dark:text-slate-100 pb-8 sm:pb-10"
    >
      <div className="max-w-[1160px] mx-auto px-3 sm:px-6 pt-2.5 sm:pt-3.5 space-y-3 sm:space-y-3.5">
        {/* ── 1. EXCLUSIVE STUDIO LIGHT-BLUE HERO BANNER ── */}
        <section
          data-hero-banner="true"
          className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#F4F8FF] via-[#EDF4FF] to-[#DFECFF] dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 border border-[#D4E4FA] dark:border-slate-800 shadow-[0_10px_28px_-14px_rgba(21,94,239,0.20),inset_0_1px_0_0_rgba(255,255,255,0.92)] px-3.5 py-3 sm:px-6 sm:py-4"
        >
          {/* Ambient radial glow & architectural dot pattern */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(circle,_rgba(21,94,239,0.10)_1px,_transparent_1px)] [background-size:18px_18px] opacity-35 pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="hidden sm:block absolute -right-10 -top-12 w-[380px] h-[230px] rounded-full bg-[radial-gradient(circle,_rgba(255,255,255,0.75)_0%,_rgba(255,255,255,0)_70%)] dark:bg-blue-500/5 pointer-events-none"
          />

          <div className="relative z-10 flex items-center justify-between gap-2.5 sm:gap-4">
            <div data-hero-text="true" className="min-w-0 flex-1 max-w-xl">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full backdrop-blur-md bg-white/90 dark:bg-slate-800 border border-blue-200/80 dark:border-slate-700 shadow-[0_2px_8px_-2px_rgba(21,94,239,0.12)]">
                <span className="w-4 h-4 rounded-full bg-gradient-to-br from-[#155EEF] to-[#3B82F6] flex items-center justify-center shrink-0 shadow-[0_1px_4px_rgba(21,94,239,0.4)]">
                  <Play className="w-2.5 h-2.5 fill-white text-white ml-[1px]" />
                </span>
                <span className="text-[9.5px] sm:text-[10.5px] font-extrabold tracking-wider text-[#0B1F4B] dark:text-slate-100 uppercase">
                  IDL FREE COURSES
                </span>
              </div>

              <h1 className="text-[19px] sm:text-[28px] lg:text-[31px] font-extrabold tracking-[-0.02em] leading-[1.15] text-[#0B1F4B] dark:text-white mt-1.5 sm:mt-2">
                Free Learning <span className="hidden sm:inline">{classTabs.length > 0 ? 'for ' : ''}</span>
                <br className="sm:hidden" />
                <span className="text-[#155EEF] dark:text-blue-400">{heroHighlight}</span>
              </h1>

              <p className="text-[11px] sm:text-[13px] text-slate-600 dark:text-slate-300 font-medium mt-1">
                Chapter-wise video lessons · All Subjects
                <span className="hidden sm:inline"> · Completely Free</span>
              </p>
            </div>

            <div data-hero-illustration="true" className="flex items-center justify-end shrink-0">
              <HeroIllustration />
            </div>
          </div>
        </section>

        {/* ── EMPTY LIBRARY (ZERO ADMIN CLASSES) ── */}
        {classTabs.length === 0 ? (
          <div
            data-empty-library="true"
            className="bg-white dark:bg-slate-900 border border-[#E5EAF2] dark:border-slate-800 rounded-xl py-12 px-6 text-center max-w-md mx-auto"
          >
            <div className="w-10 h-10 rounded-lg bg-blue-50 text-[#155EEF] flex items-center justify-center mx-auto mb-3">
              <BookOpen className="w-5 h-5" />
            </div>
            <h2 className="text-[15px] font-bold text-[#0B1F4B] dark:text-white">
              No free courses published yet
            </h2>
            <p className="text-[12px] text-slate-500 mt-1">
              Classes, subjects, and video lessons added by Admin will appear here automatically.
            </p>
          </div>
        ) : (
          <>
            {/* ── 2. RESPONSIVE CONTROLS (Desktop: Class+Search top, Filter below | Mobile: Class -> Filter -> Search) ── */}
            <div
              data-controls-wrapper="true"
              className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_285px] lg:grid-cols-[minmax(0,1fr)_305px] gap-y-2 md:gap-y-2.5"
            >
                {/* Class Row & Pill Search Wrapper (Flex row on md+, Contents for mobile reorder on < md) */}
                <div className="contents md:col-span-2 md:flex md:items-end md:justify-between md:gap-4 md:border-b md:border-[#E8EEF5] md:dark:border-slate-800 md:pt-0.5">
                  <div
                    role="tablist"
                    aria-label="Select Class"
                    data-class-tabs="true"
                    className="order-1 min-w-0 w-full md:w-auto border-b border-[#E8EEF5] dark:border-slate-800 md:border-b-0 flex items-center flex-nowrap gap-2.5 overflow-x-auto no-scrollbar"
                  >
                    <span
                      data-class-all-label="true"
                      aria-hidden="true"
                      className="pb-2 pt-1 text-[12.5px] sm:text-[13px] font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0 select-none cursor-default w-[72px] text-center"
                    >
                      ALL
                    </span>
                    <span
                      data-class-divider="true"
                      aria-hidden="true"
                      className="h-3.5 w-px bg-[#E2E8F0] dark:bg-slate-800 shrink-0 mb-1"
                    />
                    <div className="flex items-center flex-nowrap gap-4 sm:gap-6 shrink-0 pr-2">
                      {classTabs.map((cls) => {
                        const isActive = activeClassTab.toLowerCase() === cls.toLowerCase();
                        return (
                          <button
                            key={cls}
                            role="tab"
                            aria-selected={isActive}
                            type="button"
                            onClick={() => handleSelectClass(cls)}
                            className={cn(
                              'relative pb-2 pt-1 text-[12.5px] sm:text-[13px] transition-colors cursor-pointer whitespace-nowrap shrink-0 bg-transparent',
                              isActive
                                ? 'text-[#155EEF] dark:text-blue-400 font-semibold'
                                : 'text-slate-600 dark:text-slate-400 hover:text-[#0B1F4B] dark:hover:text-slate-200 font-medium'
                            )}
                          >
                            {cls}
                            {isActive && (
                              <span
                                aria-hidden="true"
                                className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#155EEF] dark:bg-blue-400"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 100% Pill-Shaped Search Bar (Right of Class tabs on md+, Below Filter bar on Mobile) */}
                  <div
                    data-search-wrapper="true"
                    className="order-3 md:order-2 md:pb-1.5 w-full md:w-[275px] lg:w-[295px] shrink-0"
                  >
                    <div
                      data-search-box="true"
                      className="relative flex items-center h-[34px] w-full rounded-full bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 hover:border-[#CBD5E1] px-3.5 focus-within:border-[#155EEF]/55 focus-within:ring-2 focus-within:ring-[#155EEF]/10 transition-colors"
                    >
                      <Search className="w-3.5 h-3.5 text-slate-400 shrink-0 mr-2" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search subject, chapter or video..."
                        aria-label="Search free courses"
                        className="flex-1 bg-transparent border-0 outline-none text-[12.5px] text-[#0B1F4B] dark:text-white placeholder:text-slate-400"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery('')}
                          className="text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                          aria-label="Clear search"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Subject & Part Filter Bar (Single horizontally scrollable row on all viewports, subtle clean styling) */}
                {subjectGroups.length > 0 && activeSubjectGroup && (
                  <div
                    ref={filterBarRef}
                    data-filter-bar="true"
                    className="order-2 md:order-3 md:col-span-2 relative z-20"
                  >
                    <div
                      data-filter-scroll="true"
                      className="flex items-center flex-nowrap gap-2.5 overflow-x-auto no-scrollbar pr-2"
                    >
                      {/* Clean Subtle Filter Indicator (Centered directly under ALL) */}
                      <span
                        data-filter-badge="true"
                        className="inline-flex items-center justify-center gap-1.5 h-8 w-[72px] rounded-lg text-[12px] font-medium text-slate-500 dark:text-slate-400 select-none shrink-0"
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
                        <span>Filter</span>
                      </span>
                      <span
                        data-filter-divider="true"
                        aria-hidden="true"
                        className="h-4 w-px bg-[#E2E8F0] dark:bg-slate-800 shrink-0"
                      />

                      {/* Subject Selector Button */}
                      <button
                        type="button"
                        data-subject-trigger="true"
                        aria-label="Select Subject"
                        aria-haspopup="listbox"
                        aria-expanded={openDropdown === 'subject'}
                        onClick={(e) => toggleFilterDropdown('subject', e.currentTarget)}
                        onMouseEnter={() => {
                          if (openDropdown === 'subject') {
                            cancelCloseDropdown();
                          } else if (openDropdown) {
                            closeDropdown();
                          }
                        }}
                        onMouseLeave={() => {
                          if (openDropdown === 'subject') scheduleCloseDropdown();
                        }}
                        className={cn(
                          'h-8 px-3 rounded-lg border transition-colors duration-150 inline-flex items-center gap-1.5 text-[12px] sm:text-[12.5px] font-medium cursor-pointer shrink-0 whitespace-nowrap',
                          openDropdown === 'subject'
                            ? 'bg-[#F8FAFF] dark:bg-slate-900 border-[#155EEF]/55 text-[#155EEF]'
                            : 'bg-white dark:bg-slate-900 border-[#E2E8F0] dark:border-slate-800 text-[#0B1F4B] dark:text-slate-100 hover:border-[#CBD5E1] hover:bg-slate-50/70'
                        )}
                      >
                        <span
                          data-subject-current="true"
                          className="font-medium whitespace-nowrap"
                        >
                          {activeSubjectGroup.name}
                        </span>
                        <ChevronDown
                          className={cn(
                            'w-3.5 h-3.5 transition-transform duration-150 shrink-0',
                            openDropdown === 'subject'
                              ? 'rotate-180 text-[#155EEF]'
                              : 'text-slate-400'
                          )}
                        />
                      </button>

                      {/* Part / Medium Selector Button — ONLY rendered when Admin created Parts */}
                      {activeSubjectGroup.hasParts && activeSubjectGroup.parts.length > 0 && (
                        <button
                          type="button"
                          data-part-trigger="true"
                          aria-label="Select Part"
                          aria-haspopup="listbox"
                          aria-expanded={openDropdown === 'part'}
                          onClick={(e) => toggleFilterDropdown('part', e.currentTarget)}
                          onMouseEnter={() => {
                            if (openDropdown === 'part') {
                              cancelCloseDropdown();
                            } else if (openDropdown) {
                              closeDropdown();
                            }
                          }}
                          onMouseLeave={() => {
                            if (openDropdown === 'part') scheduleCloseDropdown();
                          }}
                          className={cn(
                            'h-8 px-3 rounded-lg border transition-colors duration-150 inline-flex items-center gap-1.5 text-[12px] sm:text-[12.5px] font-medium cursor-pointer shrink-0 whitespace-nowrap',
                            openDropdown === 'part'
                              ? 'bg-[#F8FAFF] dark:bg-slate-900 border-[#155EEF]/55 text-[#155EEF]'
                              : 'bg-white dark:bg-slate-900 border-[#E2E8F0] dark:border-slate-800 text-[#0B1F4B] dark:text-slate-100 hover:border-[#CBD5E1] hover:bg-slate-50/70'
                          )}
                        >
                          <span
                            data-part-current="true"
                            className="font-medium whitespace-nowrap"
                          >
                            {activePartGroup?.name}
                          </span>
                          <ChevronDown
                            className={cn(
                              'w-3.5 h-3.5 transition-transform duration-150 shrink-0',
                              openDropdown === 'part'
                                ? 'rotate-180 text-[#155EEF]'
                                : 'text-slate-400'
                            )}
                          />
                        </button>
                      )}
                    </div>

                    {/* Subject Options Menu (transparent pt-1.5 wrapper keeps hover continuous across trigger->menu gap) */}
                    {openDropdown === 'subject' && (
                      <div
                        style={{ left: `${dropdownLeft}px` }}
                        onMouseEnter={cancelCloseDropdown}
                        onMouseLeave={scheduleCloseDropdown}
                        className="absolute top-full pt-1.5 z-30"
                      >
                        <div
                          role="listbox"
                          aria-label="Subject options"
                          data-subject-menu="true"
                          className="min-w-[190px] max-w-[calc(100vw-24px)] rounded-xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 shadow-[0_8px_20px_-6px_rgba(11,31,75,0.12)] p-1"
                        >
                          {subjectGroups.map((subj) => {
                            const isSelected = subj.name === activeSubjectGroup.name;
                            return (
                              <button
                                key={subj.name}
                                role="option"
                                aria-selected={isSelected}
                                type="button"
                                data-subject-option="true"
                                onClick={() => handleSelectSubject(subj.name)}
                                className={cn(
                                  'w-full px-3 py-2 rounded-lg flex items-center gap-2 text-left text-[12.5px] transition-colors cursor-pointer',
                                  isSelected
                                    ? 'bg-[#EFF6FF] dark:bg-blue-950/40 text-[#155EEF] dark:text-blue-400 font-semibold'
                                    : 'text-[#0B1F4B] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60 font-medium'
                                )}
                              >
                                <span className="flex-1 truncate">{subj.name}</span>
                                {isSelected && <Check className="w-3.5 h-3.5 text-[#155EEF] shrink-0" />}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Part Options Menu (transparent pt-1.5 wrapper keeps hover continuous across trigger->menu gap) */}
                    {openDropdown === 'part' && activeSubjectGroup.hasParts && activeSubjectGroup.parts.length > 0 && (
                      <div
                        style={{ left: `${dropdownLeft}px` }}
                        onMouseEnter={cancelCloseDropdown}
                        onMouseLeave={scheduleCloseDropdown}
                        className="absolute top-full pt-1.5 z-30"
                      >
                        <div
                          role="listbox"
                          aria-label="Part options"
                          data-part-menu="true"
                          className="min-w-[210px] max-w-[calc(100vw-24px)] rounded-xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 shadow-[0_8px_20px_-6px_rgba(11,31,75,0.12)] p-1"
                        >
                          {activeSubjectGroup.parts.map((part) => {
                            const isSelected = part.name === activePartGroup?.name;
                            return (
                              <button
                                key={part.name}
                                role="option"
                                aria-selected={isSelected}
                                type="button"
                                data-part-option="true"
                                onClick={() => handleSelectPart(part.name)}
                                className={cn(
                                  'w-full px-2.5 py-2 rounded-lg flex items-center gap-2 text-left text-[12.5px] transition-colors cursor-pointer',
                                  isSelected
                                    ? 'bg-[#EFF6FF] dark:bg-blue-950/40 text-[#155EEF] dark:text-blue-400 font-semibold'
                                    : 'text-[#0B1F4B] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60 font-medium'
                                )}
                              >
                                <span className="flex-1 truncate">{part.name}</span>
                                {isSelected && <Check className="w-3.5 h-3.5 text-[#155EEF] shrink-0" />}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

            {/* ── 3. FLAGSHIP LEARNING STUDIO WORKSPACE (Video Player + Sleek Chapters Sidebar) ── */}
            {subjectGroups.length > 0 && activeSubjectGroup ? (
              activePartGroup && activePartGroup.chapters.length > 0 && activeChapterGroup ? (
                  <div
                    data-workspace-card="true"
                    className="flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_344px] gap-2.5 sm:gap-3.5 items-start lg:items-stretch bg-white dark:bg-slate-900 border border-[#DCE4F0] dark:border-slate-800 rounded-2xl p-2.5 sm:p-3.5 shadow-[0_14px_36px_-14px_rgba(11,31,75,0.10),0_2px_6px_-1px_rgba(11,31,75,0.04)]"
                  >
                    {/* Video Player Area (Top on Mobile, Left on Desktop with equal 4-side padding) */}
                    <div data-video-column="true" className="w-full min-w-0">
                      {activeVideo ? (
                        <InlineVideoPlayer
                          video={activeVideo}
                          isMountedViewport={true}
                          shouldAutoplay={shouldAutoplay}
                          onStartPlay={() => setShouldAutoplay(true)}
                        />
                      ) : (
                        <div className="py-8 lg:aspect-video lg:py-0 w-full rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-[#E8EDF4] dark:border-slate-800 flex flex-col items-center justify-center text-center px-4">
                          <p className="text-sm font-semibold text-[#0B1F4B] dark:text-white">
                            No topics added to {activeChapterGroup.name} yet
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            Topics with YouTube links added in Admin will appear here.
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Unified Chapters & Topics Container (Balanced navigation sidebar matching Video height on Desktop) */}
                      <div className="w-full lg:relative lg:min-h-0">
                        <div
                          data-desktop-chapters="true"
                          className="w-full border-t border-[#E8EEF5] dark:border-slate-800 lg:border-t-0 divide-y divide-[#E8EEF5] dark:divide-slate-800 lg:absolute lg:inset-x-0 lg:top-0 lg:max-h-full lg:overflow-x-hidden lg:overflow-y-auto no-scrollbar"
                        >
                        {activePartGroup.chapters.map((chapter, chapIdx) => {
                          const isActiveChap = chapter.name === activeChapterGroup.name;
                          const { prefix, title } = splitChapterLabel(chapter.name);
                          const kicker = prefix || `Chapter ${chapIdx + 1}`;

                          return (
                            <div key={chapter.name}>
                              <button
                                type="button"
                                data-chapter-btn="true"
                                aria-expanded={isActiveChap}
                                onClick={() => handleSelectChapter(chapter.name)}
                                className={cn(
                                  'w-full px-2 py-2.5 sm:px-2.5 sm:py-3 flex items-center justify-between gap-2.5 text-left transition-colors duration-150 cursor-pointer',
                                  isActiveChap
                                    ? 'bg-[#F8FAFD] dark:bg-slate-800/50'
                                    : 'bg-transparent hover:bg-[#F8FAFC] dark:hover:bg-slate-800/35'
                                )}
                              >
                                <div className="min-w-0 flex-1">
                                  <span
                                    data-chapter-kicker="true"
                                    className="block text-[11px] font-medium tracking-wide leading-tight text-slate-500 dark:text-slate-400"
                                  >
                                    {kicker}
                                  </span>
                                  {title.toLowerCase() !== kicker.toLowerCase() && (
                                    <span
                                      data-chapter-title="true"
                                      className="block text-[13.5px] sm:text-[14px] font-semibold text-[#0B1F4B] dark:text-slate-100 leading-[1.35] break-words mt-0.5"
                                    >
                                      {title}
                                    </span>
                                  )}
                                </div>

                                <div className="flex items-center shrink-0 ml-1">
                                  <ChevronDown
                                    className={cn(
                                      'w-4 h-4 transition-transform duration-200',
                                      isActiveChap
                                        ? 'rotate-180 text-slate-500 dark:text-slate-400'
                                        : 'text-slate-400 dark:text-slate-500'
                                    )}
                                  />
                                </div>
                              </button>

                              {/* Clean Integrated Vertical Topic List */}
                              {isActiveChap && chapter.videos.length > 0 && (
                                <div
                                  data-chapter-playlist="true"
                                  className="border-t border-[#EEF2F7] dark:border-slate-800/80 divide-y divide-[#EEF2F7]/90 dark:divide-slate-800/80"
                                >
                                  {chapter.videos.map((video, idx) => {
                                    const isActiveVid = video.id === activeVideo?.id;
                                    return (
                                      <button
                                        key={video.id}
                                        type="button"
                                        onClick={() => handleSelectVideo(video)}
                                        className={cn(
                                          'w-full text-left flex items-center gap-2.5 px-2 pl-3 py-2 sm:px-2.5 sm:pl-3.5 sm:py-2 transition-all duration-150 cursor-pointer min-h-[38px] relative',
                                          isActiveVid
                                            ? 'bg-[#EFF6FF]/90 dark:bg-blue-950/35'
                                            : 'bg-transparent hover:bg-slate-50/80 dark:hover:bg-slate-800/35'
                                        )}
                                      >
                                        {isActiveVid && (
                                          <span
                                            aria-hidden="true"
                                            className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-[#155EEF]"
                                          />
                                        )}
                                        <span
                                          data-topic-play-circle={isActiveVid ? 'active' : 'idle'}
                                          className={cn(
                                            'w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-all duration-150',
                                            isActiveVid
                                              ? 'bg-[#155EEF] text-white shadow-[0_2px_8px_-1px_rgba(21,94,239,0.45)] ring-2 ring-[#155EEF]/15'
                                              : 'bg-[#EFF3F8] dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                                          )}
                                        >
                                          <Play className="w-2.5 h-2.5 fill-current ml-[0.5px]" />
                                        </span>

                                        <div className="min-w-0 flex-1">
                                          <span
                                            className={cn(
                                              'block text-[13px] leading-[1.38] break-words transition-colors',
                                              isActiveVid
                                                ? 'font-medium text-[#155EEF] dark:text-blue-400'
                                                : 'font-normal text-slate-700 dark:text-slate-200'
                                            )}
                                          >
                                            {idx + 1}. {video.title}
                                          </span>
                                        </div>
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })}
                        </div>
                      </div>
                  </div>
                ) : (
                  <div className="bg-white dark:bg-slate-900 border border-[#E8EDF4] dark:border-slate-800 rounded-2xl py-10 px-6 text-center text-sm text-slate-500">
                    {activeSubjectGroup.hasParts && activePartGroup
                      ? `No chapters added to ${activePartGroup.name} yet.`
                      : `No chapters added to ${activeSubjectGroup.name} yet.`}
                  </div>
                )
              ) : (
              /* Clean Compact Empty State when active Class has no matching subjects */
              <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl py-10 px-6 text-center max-w-md mx-auto">
                <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#155EEF] flex items-center justify-center mx-auto mb-3">
                  <BookOpen className="w-5 h-5" />
                </div>
                <h2 className="text-[15px] font-bold text-[#0B1F4B] dark:text-white">
                  {searchQuery
                    ? `No matching videos in ${activeClassTab}`
                    : `No subjects added to ${activeClassTab} yet`}
                </h2>
                <p className="text-[12px] text-slate-500 mt-1">
                  {searchQuery
                    ? 'Try clearing your search or checking another class.'
                    : 'Subjects and chapters created in Admin will appear here.'}
                </p>
                {searchQuery && (
                  <div className="mt-4 flex items-center justify-center">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSearchQuery('')}
                      className="text-xs font-bold rounded-lg"
                    >
                      Clear Search
                    </Button>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
