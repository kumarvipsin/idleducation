'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import Script from 'next/script';
import {
  Play,
  Search,
  X,
  ChevronDown,
  ChevronRight,
  BookOpen,
  GraduationCap,
  SlidersHorizontal,
  Check,
  Crown,
  Lock,
  CheckCircle2,
  Loader2,
  Clock,
  Calendar,
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Layers,
  Languages,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { HandDrawnUnderline } from '@/components/ui/hand-drawn-underline';
import { cn } from '@/lib/utils';
import { CourseCardCoverMedia } from './course-cover-media';
import { CourseSampleModal } from './course-sample-modal';
import { useAuth } from '@/context/auth-context';
import { useToast } from '@/hooks/use-toast';
import { getPublicPremiumCourseLibrary } from '@/app/actions/premium-courses';
import { syncServerSessionFromProfile } from '@/app/actions/auth';
import { startPremiumCourseCheckout } from '@/lib/premium-course-checkout';
import { InlineVideoPlayer } from '@/components/course-library/inline-video-player';
import {
  ALL_COURSE_STREAM_OPTIONS,
  COURSE_MEDIUM_OPTIONS,
  filterLibraryClassCourses,
  filterLibraryClassSubjects,
  getCourseCoverThumbnail,
  getCourseSampleVideos,
  getHeroHighlightLabel,
  splitChapterLabel,
  type CourseLibraryGroup,
  type PlayableLibraryVideo,
  type SubjectLibraryGroup,
} from '@/lib/course-library';
import type { TFreeLibraryClass } from '@/app/actions/types';

type BrowseCourseItem = CourseLibraryGroup & { className?: string };

function FreeHeroIllustration() {
  return (
    <svg
      viewBox="0 0 320 165"
      fill="none"
      aria-hidden="true"
      className="w-[132px] min-[400px]:w-[146px] sm:w-[196px] md:w-[225px] lg:w-[270px] h-auto shrink-0 select-none"
    >
      <ellipse cx="170" cy="146" rx="126" ry="10" fill="#C7DDF9" opacity="0.55" />
      <g>
        <rect x="18" y="122" width="74" height="16" rx="4" fill="#2563EB" />
        <rect x="22" y="125" width="54" height="10" rx="2" fill="#DBEAFE" />
        <rect x="26" y="106" width="66" height="16" rx="4" fill="#F59E0B" />
        <rect x="30" y="109" width="48" height="10" rx="2" fill="#FEF3C7" />
        <rect x="34" y="90" width="56" height="16" rx="4" fill="#38BDF8" />
        <rect x="38" y="93" width="40" height="10" rx="2" fill="#E0F2FE" />
      </g>
      <g>
        <rect x="92" y="22" width="154" height="102" rx="9" fill="#0F172A" />
        <rect x="99" y="29" width="140" height="88" rx="4" fill="url(#freeHeroScreenGrad)" />
        <circle cx="169" cy="73" r="21" fill="#FFFFFF" opacity="0.96" />
        <path d="M163 63.5L180 73L163 82.5V63.5Z" fill="#155EEF" />
        <path
          d="M72 124H266C269 124 271 126 271 129C271 134 267 137 262 137H76C71 137 67 134 67 129C67 126 69 124 72 124Z"
          fill="#CBD5E1"
        />
        <rect x="148" y="127" width="42" height="4" rx="2" fill="#94A3B8" />
      </g>
      <g>
        <path d="M271 76L275 96H282L284 76H271Z" fill="#FBBF24" />
        <path d="M284 73L287 96H293L295 73H284Z" fill="#F97316" />
        <path d="M266 92H300L296 138H270L266 92Z" fill="#2563EB" />
        <rect x="264" y="90" width="38" height="6" rx="2" fill="#1D4ED8" />
      </g>
      <defs>
        <linearGradient id="freeHeroScreenGrad" x1="99" y1="29" x2="239" y2="117" gradientUnits="userSpaceOnUse">
          <stop stopColor="#2563EB" />
          <stop offset="1" stopColor="#0EA5E9" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function PremiumHeroIllustration() {
  return (
    <svg
      viewBox="0 0 320 165"
      fill="none"
      aria-hidden="true"
      className="w-[132px] min-[400px]:w-[146px] sm:w-[196px] md:w-[225px] lg:w-[270px] h-auto shrink-0 select-none"
    >
      <ellipse cx="170" cy="146" rx="126" ry="10" fill="#1E3A8A" opacity="0.45" />
      <g>
        <rect x="18" y="122" width="74" height="16" rx="4" fill="#1D4ED8" />
        <rect x="22" y="125" width="54" height="10" rx="2" fill="#DBEAFE" />
        <rect x="26" y="106" width="66" height="16" rx="4" fill="#F59E0B" />
        <rect x="30" y="109" width="48" height="10" rx="2" fill="#FEF3C7" />
        <rect x="34" y="90" width="56" height="16" rx="4" fill="#38BDF8" />
        <rect x="38" y="93" width="40" height="10" rx="2" fill="#E0F2FE" />
      </g>
      <g>
        <rect x="92" y="22" width="154" height="102" rx="9" fill="#060F26" stroke="#334155" strokeWidth="1.5" />
        <rect x="99" y="29" width="140" height="88" rx="4" fill="url(#premHeroScreenGrad)" />
        <circle cx="169" cy="73" r="22" fill="url(#premPlayCircleGrad)" />
        <path d="M163 63.5L180 73L163 82.5V63.5Z" fill="#0B1F4B" />
        <path
          d="M72 124H266C269 124 271 126 271 129C271 134 267 137 262 137H76C71 137 67 134 67 129C67 126 69 124 72 124Z"
          fill="#94A3B8"
        />
        <rect x="148" y="127" width="42" height="4" rx="2" fill="#475569" />
      </g>
      {/* Floating Gold Crown Badge Top Right */}
      <g>
        <rect x="222" y="12" width="38" height="26" rx="7" fill="#FBBF24" />
        <path
          d="M233 28L235 20L241 24L247 20L249 28H233Z"
          fill="#0B1F4B"
          stroke="#0B1F4B"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </g>
      <g>
        <path d="M271 76L275 96H282L284 76H271Z" fill="#FBBF24" />
        <path d="M284 73L287 96H293L295 73H284Z" fill="#FB923C" />
        <path d="M266 92H300L296 138H270L266 92Z" fill="#1E40AF" />
        <rect x="264" y="90" width="38" height="6" rx="2" fill="#FBBF24" />
      </g>
      <defs>
        <linearGradient id="premHeroScreenGrad" x1="99" y1="29" x2="239" y2="117" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0F2764" />
          <stop offset="1" stopColor="#1D4ED8" />
        </linearGradient>
        <linearGradient id="premPlayCircleGrad" x1="147" y1="51" x2="191" y2="95" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FDE68A" />
          <stop offset="1" stopColor="#F59E0B" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function TopicMiniThumbnail({
  thumbnailUrl,
  isLocked,
  isActive,
  isComingSoon = false,
  isPremiumTone = false,
}: {
  thumbnailUrl?: string;
  isLocked: boolean;
  isActive: boolean;
  isComingSoon?: boolean;
  isPremiumTone?: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [thumbnailUrl]);

  const showImg = !isLocked && !isComingSoon && Boolean(thumbnailUrl) && !imgFailed;

  return (
    <span
      data-topic-thumb={isComingSoon ? 'coming-soon' : isActive ? 'active' : 'idle'}
      aria-hidden="true"
      className={cn(
        'w-[52px] sm:w-[56px] aspect-video rounded-[5px] overflow-hidden shrink-0 flex items-center justify-center relative transition-all duration-150',
        isComingSoon
          ? 'bg-gradient-to-br from-[#06112C] via-[#0B1E4B] to-[#132F6E] border border-[#1E3A8A]/65 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
          : isLocked
            ? cn(
                'bg-gradient-to-br from-[#081636] to-[#132F6E] border',
                isActive ? 'border-amber-400/80 ring-1 ring-amber-400/50' : 'border-[#1E3A8A]/55'
              )
            : showImg
              ? cn(
                  'bg-slate-900',
                  isActive
                    ? 'ring-2 ring-[#155EEF]/85 shadow-[0_2px_6px_-2px_rgba(21,94,239,0.45)]'
                    : 'border border-slate-200/85 dark:border-slate-700/80'
                )
              : cn(
                  'bg-gradient-to-br from-slate-800 to-slate-900 border',
                  isActive ? 'border-[#155EEF] ring-1 ring-[#155EEF]/50' : 'border-slate-700/60'
                )
      )}
    >
      {isComingSoon ? (
        <>
          <span className="absolute inset-0 bg-[radial-gradient(circle,_rgba(147,197,253,0.18)_0.75px,_transparent_0.75px)] [background-size:6px_6px] opacity-60 pointer-events-none" />
          <span
            className={cn(
              'relative z-10 w-[18px] h-[18px] rounded-full border flex items-center justify-center',
              isPremiumTone
                ? 'bg-amber-400/15 border-amber-300/45 text-amber-300'
                : 'bg-blue-400/20 border-blue-300/45 text-blue-200'
            )}
          >
            <Play className="w-2 h-2 fill-current ml-[0.5px]" />
          </span>
        </>
      ) : isLocked ? (
        <Lock className="w-3 h-3 text-amber-300" />
      ) : showImg ? (
        <img
          src={thumbnailUrl}
          alt=""
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <Play className="w-3 h-3 text-white/90 fill-current ml-[0.5px]" />
      )}
    </span>
  );
}

interface CourseLibraryWorkspaceProps {
  mode: 'free' | 'premium';
  library: TFreeLibraryClass[];
}

export function CourseLibraryWorkspace({ mode, library }: CourseLibraryWorkspaceProps) {
  const isPremium = mode === 'premium';
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();

  const [libraryData, setLibraryData] = useState<TFreeLibraryClass[]>(library);
  useEffect(() => {
    setLibraryData(library);
  }, [library]);

  // Sync user's purchased courses when logged-in state resolves or changes on Premium page
  useEffect(() => {
    if (!isPremium || !user?.uid) return;
    let active = true;
    (async () => {
      try {
        await syncServerSessionFromProfile({ uid: user.uid, email: user.email });
        const res = await getPublicPremiumCourseLibrary();
        if (active && res.success && res.data) {
          setLibraryData(res.data);
        }
      } catch {
        // Ignore transient sync errors; initial SSR library stays active
      }
    })();
    return () => {
      active = false;
    };
  }, [isPremium, user?.uid, user?.email]);

  const classTabs = useMemo(
    () => libraryData.map((cls) => cls.name.trim()).filter(Boolean),
    [libraryData]
  );

  const initialClass = searchParams.get('class') || '';
  const initialCourseParam = searchParams.get('course') || '';
  const initialSubjectParam = searchParams.get('subject') || '';
  const [selectedClass, setSelectedClass] = useState<string>(() => {
    const trimmed = initialClass.toLowerCase().trim();
    if (!trimmed || trimmed === 'all') return 'ALL';
    const matched = classTabs.find((c) => c.toLowerCase() === trimmed);
    return matched || 'ALL';
  });
  const [returnToAllOnBack, setReturnToAllOnBack] = useState<boolean>(false);
  const [selectedSubject, setSelectedSubject] = useState<string>(initialSubjectParam);
  const [selectedCourseId, setSelectedCourseId] = useState<string>(initialCourseParam);
  const [isFreeStudyActive, setIsFreeStudyActive] = useState<boolean>(
    Boolean(initialCourseParam || initialSubjectParam)
  );
  const [selectedBrowseCourseName, setSelectedBrowseCourseName] = useState<string>('ALL');
  const [selectedBrowseStream, setSelectedBrowseStream] = useState<string>('ALL');
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
  const [selectedPart, setSelectedPart] = useState<string>('');
  const [selectedChapter, setSelectedChapter] = useState<string>('');
  const [selectedVideoId, setSelectedVideoId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [shouldAutoplay, setShouldAutoplay] = useState<boolean>(false);
  const [openDropdown, setOpenDropdown] = useState<
    'browseCourse' | 'browseStream' | 'medium' | 'course' | 'subject' | 'part' | null
  >(null);
  const [dropdownLeft, setDropdownLeft] = useState<number>(0);
  const [processingSubjectId, setProcessingSubjectId] = useState<string | null>(null);
  const [sampleModalCourse, setSampleModalCourse] = useState<BrowseCourseItem | null>(null);

  const filterBarRef = useRef<HTMLDivElement>(null);
  const workspaceCardRef = useRef<HTMLDivElement>(null);
  const videoColumnRef = useRef<HTMLDivElement>(null);
  const chaptersContainerRef = useRef<HTMLDivElement>(null);
  const closeDropdownTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const initialStudyScrollDoneRef = useRef<boolean>(false);
  const openerStudyHandlerRef = useRef<
    ((payload: Record<string, unknown>) => void) | null
  >(null);

  const scrollWorkspaceIntoView = () => {
    if (typeof window === 'undefined') return;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const target = workspaceCardRef.current;
        if (!target) return;
        const rect = target.getBoundingClientRect();
        if (rect.top < 72 || rect.top > 320) {
          const top = rect.top + window.scrollY - 92;
          window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
        }
      });
    });
  };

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

  const showStudyWorkspace = isFreeStudyActive;

  const toggleFilterDropdown = (
    type: 'browseCourse' | 'browseStream' | 'medium' | 'course' | 'subject' | 'part',
    triggerEl: HTMLButtonElement
  ) => {
    cancelCloseDropdown();
    if (openDropdown === type) {
      setOpenDropdown(null);
      return;
    }
    if (filterBarRef.current) {
      const containerRect = filterBarRef.current.getBoundingClientRect();
      const triggerRect = triggerEl.getBoundingClientRect();
      const menuMinWidth =
        type === 'browseCourse' || type === 'course'
          ? 240
          : type === 'medium'
            ? 200
            : type === 'subject'
              ? 190
              : 210;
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

  const isAllClassesSelected = selectedClass.toUpperCase().trim() === 'ALL';

  const activeClassTab = useMemo(() => {
    if (isAllClassesSelected) return 'ALL';
    return (
      classTabs.find((c) => c.toLowerCase() === selectedClass.toLowerCase().trim()) ||
      classTabs[0] ||
      ''
    );
  }, [isAllClassesSelected, classTabs, selectedClass]);

  useEffect(() => {
    const cls = searchParams.get('class');
    const crs = searchParams.get('course') || '';
    const subj = searchParams.get('subject') || '';
    if (cls) {
      if (cls.toLowerCase().trim() === 'all') {
        setSelectedClass('ALL');
        setReturnToAllOnBack(false);
        setSelectedCourseId('');
        setSelectedSubject('');
        setIsFreeStudyActive(false);
        setSelectedPart('');
        setSelectedChapter('');
        setSelectedVideoId('');
        setShouldAutoplay(false);
        return;
      }
      const matched = classTabs.find((c) => c.toLowerCase() === cls.toLowerCase().trim());
      if (matched) {
        setSelectedClass(matched);
        setSelectedCourseId(crs);
        setSelectedSubject(subj);
        setIsFreeStudyActive(Boolean(crs || subj));
        if (!crs && !subj) setReturnToAllOnBack(false);
        setSelectedPart('');
        setSelectedChapter('');
        setSelectedVideoId('');
        setShouldAutoplay(false);
        return;
      }
    }
    if (crs) setSelectedCourseId(crs);
    if (subj) {
      setSelectedSubject(subj);
    }
    if (crs || subj) {
      setIsFreeStudyActive(true);
    }
  }, [searchParams, classTabs]);

  useEffect(() => {
    if (!isFreeStudyActive || initialStudyScrollDoneRef.current) return;
    if (!initialCourseParam && !initialSubjectParam) return;
    initialStudyScrollDoneRef.current = true;
    scrollWorkspaceIntoView();
  }, [isFreeStudyActive, initialCourseParam, initialSubjectParam]);

  const activeClassDoc = useMemo(() => {
    if (isAllClassesSelected) return null;
    return (
      libraryData.find(
        (c) => c.name.toLowerCase().trim() === activeClassTab.toLowerCase().trim()
      ) || null
    );
  }, [isAllClassesSelected, libraryData, activeClassTab]);

  const unfilteredCourseGroups: BrowseCourseItem[] = useMemo(() => {
    if (isAllClassesSelected) {
      return libraryData.flatMap((cls) =>
        filterLibraryClassCourses(cls, '').map((c) => ({ ...c, className: cls.name }))
      );
    }
    return filterLibraryClassCourses(activeClassDoc, '').map((c) => ({
      ...c,
      className: activeClassDoc?.name,
    }));
  }, [isAllClassesSelected, libraryData, activeClassDoc]);

  const searchFilteredCourseGroups: BrowseCourseItem[] = useMemo(() => {
    if (isAllClassesSelected) {
      const q = searchQuery.toLowerCase().trim();
      return libraryData.flatMap((cls) => {
        const clsMatches = Boolean(q && cls.name.toLowerCase().includes(q));
        return filterLibraryClassCourses(cls, clsMatches ? '' : searchQuery).map((c) => ({
          ...c,
          className: cls.name,
        }));
      });
    }
    return filterLibraryClassCourses(activeClassDoc, searchQuery).map((c) => ({
      ...c,
      className: activeClassDoc?.name,
    }));
  }, [isAllClassesSelected, libraryData, activeClassDoc, searchQuery]);

  const matchesSelectedLanguages = (med: string) =>
    selectedLanguages.length === 0 ||
    selectedLanguages.some((l) => l.toLowerCase() === med.toLowerCase());

  const mediumFilteredUnfilteredCourses: BrowseCourseItem[] = useMemo(() => {
    if (selectedLanguages.length === 0) return unfilteredCourseGroups;
    return unfilteredCourseGroups.filter((c) => matchesSelectedLanguages(c.medium));
  }, [unfilteredCourseGroups, selectedLanguages]);

  const courseGroups: BrowseCourseItem[] = useMemo(() => {
    if (selectedLanguages.length === 0) return searchFilteredCourseGroups;
    return searchFilteredCourseGroups.filter((c) => matchesSelectedLanguages(c.medium));
  }, [searchFilteredCourseGroups, selectedLanguages]);

  const activeCourseGroup: CourseLibraryGroup | null = useMemo(() => {
    if (courseGroups.length === 0) return null;
    const requested = selectedCourseId
      ? courseGroups.find(
          (c) =>
            c.id === selectedCourseId ||
            c.name.toLowerCase() === selectedCourseId.toLowerCase()
        )
      : selectedSubject
        ? courseGroups.find((c) =>
            c.subjects.some((s) => s.name.toLowerCase() === selectedSubject.toLowerCase())
          )
        : undefined;
    if (requested && (requested.subjects.length > 0 || !searchQuery)) {
      return requested;
    }
    return (
      courseGroups.find((c) => c.subjects.length > 0) ||
      requested ||
      courseGroups[0]
    );
  }, [courseGroups, selectedCourseId, selectedSubject, searchQuery]);

  const availableBrowseCourseNames = useMemo(
    () => Array.from(new Set(unfilteredCourseGroups.map((c) => c.name))).filter(Boolean),
    [unfilteredCourseGroups]
  );

  const availableBrowseStreams = useMemo(() => {
    const raw = Array.from(
      new Set(unfilteredCourseGroups.map((c) => (c.stream || '').trim()).filter(Boolean))
    );
    const presetOrder = ALL_COURSE_STREAM_OPTIONS.map((s) => s.toLowerCase());
    return raw.sort((a, b) => {
      const ia = presetOrder.indexOf(a.toLowerCase());
      const ib = presetOrder.indexOf(b.toLowerCase());
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.localeCompare(b);
    });
  }, [unfilteredCourseGroups]);

  const availableBrowseMediums: readonly string[] = COURSE_MEDIUM_OPTIONS;

  const carouselCourses: BrowseCourseItem[] = useMemo(
    () => (searchQuery ? courseGroups : mediumFilteredUnfilteredCourses),
    [searchQuery, courseGroups, mediumFilteredUnfilteredCourses]
  );

  const browseCourses: BrowseCourseItem[] = useMemo(() => {
    let list = carouselCourses;
    if (
      !isAllClassesSelected &&
      selectedBrowseCourseName !== 'ALL' &&
      availableBrowseCourseNames.some(
        (n) => n.toLowerCase() === selectedBrowseCourseName.toLowerCase()
      )
    ) {
      list = list.filter(
        (c) => c.name.toLowerCase() === selectedBrowseCourseName.toLowerCase()
      );
    }
    if (
      selectedBrowseStream !== 'ALL' &&
      availableBrowseStreams.some(
        (s) => s.toLowerCase() === selectedBrowseStream.toLowerCase()
      )
    ) {
      list = list.filter(
        (c) => (c.stream || '').trim().toLowerCase() === selectedBrowseStream.toLowerCase()
      );
    }
    return list;
  }, [
    isAllClassesSelected,
    carouselCourses,
    selectedBrowseCourseName,
    availableBrowseCourseNames,
    selectedBrowseStream,
    availableBrowseStreams,
  ]);

  const browseCoursesByClass = useMemo(() => {
    if (!isAllClassesSelected) return [];
    const groups: Array<{ className: string; courses: BrowseCourseItem[] }> = [];
    const map = new Map<string, BrowseCourseItem[]>();
    browseCourses.forEach((crs) => {
      const cls = crs.className || 'Other Courses';
      if (!map.has(cls)) {
        const arr: BrowseCourseItem[] = [];
        map.set(cls, arr);
        groups.push({ className: cls, courses: arr });
      }
      map.get(cls)!.push(crs);
    });
    return groups;
  }, [isAllClassesSelected, browseCourses]);

  const subjectGroups = useMemo(() => {
    if (activeCourseGroup) {
      return activeCourseGroup.subjects;
    }
    return filterLibraryClassSubjects(activeClassDoc, searchQuery);
  }, [activeCourseGroup, activeClassDoc, searchQuery]);

  const activeSubjectGroup: SubjectLibraryGroup | null = useMemo(() => {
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

  const firstFreeSample = useMemo(() => {
    if (!activeSubjectGroup) return null;
    for (const part of activeSubjectGroup.parts) {
      for (const ch of part.chapters) {
        const freeVid = ch.videos.find((v) => !v.isLocked && Boolean(v.youtubeUrl));
        if (freeVid) return { partName: part.name, chapterName: ch.name, video: freeVid };
      }
    }
    return null;
  }, [activeSubjectGroup]);

  const syncUrl = (cls: string, subj?: string, courseId?: string) => {
    if (typeof window === 'undefined' || !cls) return;
    if (cls.toUpperCase() === 'ALL' && !subj && !courseId) {
      window.history.replaceState(null, '', window.location.pathname);
      return;
    }
    const params = new URLSearchParams();
    params.set('class', cls);
    if (courseId) {
      params.set('course', courseId);
    }
    if (subj) params.set('subject', subj);
    window.history.replaceState(null, '', `?${params.toString()}`);
  };

  const handleSelectClass = (cls: string) => {
    setSelectedClass(cls);
    setReturnToAllOnBack(false);
    setSelectedCourseId('');
    setSelectedBrowseCourseName('ALL');
    setSelectedBrowseStream('ALL');
    setSelectedLanguages([]);
    setSelectedSubject('');
    setSelectedPart('');
    setSelectedChapter('');
    setSelectedVideoId('');
    setShouldAutoplay(false);
    setOpenDropdown(null);
    setIsFreeStudyActive(false);
    syncUrl(cls);
  };

  const hasActiveBrowseFilters =
    (!isAllClassesSelected && selectedBrowseCourseName !== 'ALL') ||
    (availableBrowseStreams.length > 0 && selectedBrowseStream !== 'ALL') ||
    selectedLanguages.length > 0;

  const resetBrowseFilters = () => {
    setSelectedBrowseCourseName('ALL');
    setSelectedBrowseStream('ALL');
    setSelectedLanguages([]);
    setOpenDropdown(null);
  };

  const applyLanguagesSelection = (nextLangs: string[]) => {
    setSelectedLanguages(nextLangs);
    if (showStudyWorkspace) {
      const pool =
        nextLangs.length === 0
          ? unfilteredCourseGroups
          : unfilteredCourseGroups.filter((c) =>
              nextLangs.some((l) => l.toLowerCase() === c.medium.toLowerCase())
            );
      if (pool.length === 0) {
        setSelectedPart('');
        setSelectedChapter('');
        setSelectedVideoId('');
        return;
      }
      const alreadyMatches =
        nextLangs.length === 0 ||
        (activeCourseGroup &&
          nextLangs.some((l) => l.toLowerCase() === activeCourseGroup.medium.toLowerCase()));
      if (!alreadyMatches || !activeCourseGroup) {
        const matched =
          (activeCourseGroup &&
            pool.find(
              (c) => c.name.toLowerCase() === activeCourseGroup.name.toLowerCase()
            )) ||
          pool.find((c) => c.subjects.length > 0) ||
          pool[0];
        const nextSubj =
          matched.subjects.find(
            (s) => s.name.toLowerCase() === (activeSubjectGroup?.name || '').toLowerCase()
          )?.name ||
          matched.subjects.find((s) => s.totalVideos > 0)?.name ||
          matched.subjects[0]?.name ||
          '';
        setSelectedCourseId(matched.id);
        setSelectedSubject(nextSubj);
        setSelectedPart('');
        setSelectedChapter('');
        setSelectedVideoId('');
        setShouldAutoplay(false);
        syncUrl(activeClassTab, nextSubj, matched.id);
      }
    }
  };

  const handleToggleLanguage = (lang: string) => {
    const exists = selectedLanguages.some((l) => l.toLowerCase() === lang.toLowerCase());
    const nextLangs = exists
      ? selectedLanguages.filter((l) => l.toLowerCase() !== lang.toLowerCase())
      : [...selectedLanguages, lang];
    applyLanguagesSelection(nextLangs);
  };

  const filterPillBaseClass =
    'h-8 px-3 rounded-full border shadow-[0_1px_2px_rgba(11,31,75,0.025)] transition-colors duration-150 inline-flex items-center gap-1.5 text-[11.5px] sm:text-[12px] font-medium cursor-pointer shrink-0 whitespace-nowrap';

  const filterPillChevronSize = 'w-3 h-3';

  const renderMediumTrigger = () => {
    const labelText =
      selectedLanguages.length === 0 ? 'Languages' : selectedLanguages.join(', ');
    return (
      <button
        type="button"
        data-medium-trigger="true"
        aria-label="Select Languages"
        aria-haspopup="listbox"
        aria-expanded={openDropdown === 'medium'}
        onClick={(e) => toggleFilterDropdown('medium', e.currentTarget)}
        onMouseEnter={() => {
          if (openDropdown === 'medium') {
            cancelCloseDropdown();
          } else if (openDropdown) {
            closeDropdown();
          }
        }}
        onMouseLeave={() => {
          if (openDropdown === 'medium') scheduleCloseDropdown();
        }}
        className={cn(
          filterPillBaseClass,
          openDropdown === 'medium' || selectedLanguages.length > 0
            ? 'bg-[#F8FAFF] dark:bg-slate-900 border-[#155EEF]/55 text-[#155EEF]'
            : 'bg-white dark:bg-slate-900 border-[#E2E8F0] dark:border-slate-800 text-[#0B1F4B] dark:text-slate-100 hover:border-[#CBD5E1] hover:bg-slate-50/70'
        )}
      >
        <span data-medium-current="true" className="font-medium whitespace-nowrap">
          {labelText}
        </span>
        <ChevronDown
          className={cn(
            filterPillChevronSize,
            'transition-transform duration-150 shrink-0',
            openDropdown === 'medium' ? 'rotate-180 text-[#155EEF]' : 'text-slate-400'
          )}
        />
      </button>
    );
  };

  const handleBackToCourses = () => {
    const nextClass = returnToAllOnBack ? 'ALL' : activeClassTab;
    setIsFreeStudyActive(false);
    setReturnToAllOnBack(false);
    if (nextClass === 'ALL') {
      setSelectedClass('ALL');
    }
    setSelectedCourseId('');
    setSelectedSubject('');
    setSelectedPart('');
    setSelectedChapter('');
    setSelectedVideoId('');
    setShouldAutoplay(false);
    setOpenDropdown(null);
    syncUrl(nextClass);
  };

  const handleSelectCourseFromDropdown = (course: BrowseCourseItem) => {
    const targetClass = course.className ? course.className : activeClassTab;
    const nextSubj =
      course.subjects.find((s) => s.totalVideos > 0)?.name || course.subjects[0]?.name || '';
    setSelectedCourseId(course.id);
    setSelectedSubject(nextSubj);
    setSelectedPart('');
    setSelectedChapter('');
    setSelectedVideoId('');
    setShouldAutoplay(false);
    setOpenDropdown(null);
    setIsFreeStudyActive(true);
    syncUrl(targetClass, nextSubj, course.id);
  };

  const handleSelectSubject = (subjName: string) => {
    setSelectedSubject(subjName);
    setSelectedPart('');
    setSelectedChapter('');
    setSelectedVideoId('');
    setShouldAutoplay(false);
    setOpenDropdown(null);
    setIsFreeStudyActive(true);
    syncUrl(activeClassTab, subjName, activeCourseGroup?.id);
  };

  const handleSelectCourseAndSubject = (course: BrowseCourseItem, subjName?: string) => {
    const targetClass = course.className ? course.className : activeClassTab;
    if (isAllClassesSelected && course.className) {
      setReturnToAllOnBack(true);
      setSelectedClass(course.className);
    }
    const nextSubj =
      subjName ||
      course.subjects.find((s) => s.totalVideos > 0)?.name ||
      course.subjects[0]?.name ||
      '';
    setSelectedCourseId(course.id);
    setSelectedSubject(nextSubj);
    setSelectedPart('');
    setSelectedChapter('');
    setSelectedVideoId('');
    setShouldAutoplay(false);
    setOpenDropdown(null);
    setIsFreeStudyActive(true);
    syncUrl(targetClass, nextSubj, course.id);
    scrollWorkspaceIntoView();
  };

  openerStudyHandlerRef.current = (payload: Record<string, unknown>) => {
    if (payload.type === 'IDL_SELECT_CLASS_BROWSE') {
      const targetCls = String(payload.targetClass || 'ALL').trim();
      const nextClass =
        targetCls.toUpperCase() === 'ALL'
          ? 'ALL'
          : classTabs.find((c) => c.toLowerCase() === targetCls.toLowerCase()) || 'ALL';
      handleSelectClass(nextClass);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }
    if (payload.type !== 'IDL_OPEN_COURSE_STUDY') return;
    const clsName = String(payload.className || '').trim();
    const courseId = String(payload.courseId || '').trim();
    const subjectName = payload.subjectName ? String(payload.subjectName).trim() : undefined;
    const matchedClass =
      libraryData.find((c) => c.name.toLowerCase().trim() === clsName.toLowerCase()) ||
      libraryData.find((c) =>
        filterLibraryClassCourses(c, '').some((crs) => crs.id === courseId)
      );
    if (!matchedClass) return;
    const crsObj = filterLibraryClassCourses(matchedClass, '').find((crs) => crs.id === courseId);
    if (!crsObj) return;
    setSelectedBrowseCourseName('ALL');
    setSelectedBrowseStream('ALL');
    setSelectedLanguages([]);
    handleSelectCourseAndSubject(
      { ...crsObj, className: matchedClass.name },
      subjectName || undefined
    );
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data;
      if (
        !data ||
        (data.type !== 'IDL_OPEN_COURSE_STUDY' && data.type !== 'IDL_SELECT_CLASS_BROWSE')
      ) {
        return;
      }
      openerStudyHandlerRef.current?.(data as Record<string, unknown>);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const renderCourseSectionHeading = (
    title: string,
    highlightPhrase?: string
  ) => {
    const trimmedHighlight = highlightPhrase?.trim() || '';
    const highlightIdx = trimmedHighlight
      ? title.toLowerCase().lastIndexOf(trimmedHighlight.toLowerCase())
      : -1;
    const prefix = highlightIdx >= 0 ? title.slice(0, highlightIdx) : title;
    const match =
      highlightIdx >= 0
        ? title.slice(highlightIdx, highlightIdx + trimmedHighlight.length)
        : '';
    const suffix =
      highlightIdx >= 0 ? title.slice(highlightIdx + trimmedHighlight.length) : '';

    return (
      <div className="min-w-0">
        <h2 className="text-[17px] sm:text-[18px] md:text-[20px] font-semibold text-[#0B1F4B] dark:text-white tracking-[-0.015em] leading-snug">
          {match ? (
            <>
              {prefix}
              <HandDrawnUnderline>{match}</HandDrawnUnderline>
              {suffix}
            </>
          ) : (
            title
          )}
        </h2>
      </div>
    );
  };

  const renderCourseCard = (course: BrowseCourseItem) => {
    const isActiveCourse = showStudyWorkspace && course.id === activeCourseGroup?.id;
    const cardKey = `${course.className || activeClassTab}::${course.id}`;
    const fallbackClassLabel = isPremium ? 'Premium Course' : 'Free Course';
    const cardClassLabel = course.className || (isAllClassesSelected ? fallbackClassLabel : activeClassTab);
    const detailBasePath = isPremium ? '/premium-courses' : '/free-courses';
    const mainCourseTitle = course.name;
    const subTitleLabel = course.badgeLabel?.trim() || '';
    const hasDistinctSubtitle =
      Boolean(subTitleLabel) &&
      subTitleLabel.toLowerCase() !== mainCourseTitle.trim().toLowerCase();
    const coverThumbUrl = getCourseCoverThumbnail(course);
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
    const cardDiscountPct =
      isPremium && courseOriginalPrice > coursePrice && coursePrice > 0
        ? Math.round(((courseOriginalPrice - coursePrice) / courseOriginalPrice) * 100)
        : 0;
    const isCardUnlocked = !isPremium || Boolean(course.isPurchased) || coursePrice <= 0;
    const sampleVideos = isPremium && !isCardUnlocked ? getCourseSampleVideos(course) : [];
    const detailsHref =
      cardClassLabel && cardClassLabel !== fallbackClassLabel
        ? `${detailBasePath}/course/${encodeURIComponent(course.id)}?class=${encodeURIComponent(cardClassLabel)}`
        : `${detailBasePath}/course/${encodeURIComponent(course.id)}`;
    const courseChapters = course.subjects.reduce(
      (acc, subj) =>
        acc + subj.parts.reduce((pAcc, part) => pAcc + part.chapters.length, 0),
      0
    );

    return (
      <div
        key={cardKey}
        data-course-card={course.name}
        data-course-card-class={course.className || activeClassTab}
        data-active-course={isActiveCourse ? 'true' : undefined}
        className={cn(
          'group/card rounded-[14px] border bg-white dark:bg-slate-900 overflow-hidden flex flex-col h-full hover:-translate-y-0.5 transition-[border-color,box-shadow,transform] duration-200 ease-out',
          isActiveCourse
            ? 'border-[#155EEF]/55 dark:border-blue-500/60 ring-1 ring-[#155EEF]/15 shadow-[0_6px_18px_-10px_rgba(21,94,239,0.22)] hover:shadow-[0_8px_22px_-10px_rgba(21,94,239,0.28)]'
            : 'border-[#E2E8F0] dark:border-slate-800 hover:border-[#BFD3F8] dark:hover:border-slate-700 shadow-[0_1px_2px_rgba(11,31,75,0.03),0_6px_16px_-10px_rgba(11,31,75,0.08)] hover:shadow-[0_4px_14px_-4px_rgba(11,31,75,0.08),0_10px_22px_-12px_rgba(21,94,239,0.14)]'
        )}
      >
          {/* ── TOP BANNER: SHARP EDGE-CONNECTED COVER ── */}
          <div className="relative shrink-0">
            {isPremium && !isCardUnlocked ? (
              <Link
                href={detailsHref}
                className="block w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#155EEF]"
                aria-label={`View details for ${course.name}`}
              >
                <CourseCardCoverMedia
                  thumbnailUrl={coverThumbUrl}
                  classNameLabel={cardClassLabel}
                  courseTitle={subTitleLabel}
                  courseName={mainCourseTitle}
                  isActive={isActiveCourse}
                  heightClass="h-[140px] sm:h-[146px]"
                />
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => handleSelectCourseAndSubject(course)}
                className="w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#155EEF]"
                aria-label={`Explore ${course.name}`}
              >
                <CourseCardCoverMedia
                  thumbnailUrl={coverThumbUrl}
                  classNameLabel={cardClassLabel}
                  courseTitle={subTitleLabel}
                  courseName={mainCourseTitle}
                  isActive={isActiveCourse}
                  heightClass="h-[140px] sm:h-[146px]"
                />
              </button>
            )}

            {sampleVideos.length > 0 && (
              <button
                type="button"
                onClick={() => setSampleModalCourse(course)}
                data-course-card-sample-btn={course.name}
                className="absolute bottom-2 right-2 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#06112C]/88 hover:bg-[#0B1F4B] backdrop-blur-md border border-amber-300/50 text-amber-200 text-[10.5px] font-extrabold shadow-md transition-all cursor-pointer"
              >
                <Play className="w-2.5 h-2.5 fill-current shrink-0" />
                <span>
                  {sampleVideos[0]?.isIntro && sampleVideos.length === 1
                    ? 'Watch Intro'
                    : sampleVideos.length > 1
                      ? `${sampleVideos.length} Free Demos`
                      : 'Free Demo'}
                </span>
              </button>
            )}
          </div>

          {/* ── COMPACT CARD BODY & FOOTER ── */}
          <div className="flex flex-col justify-between flex-1 px-3.5 pt-3 pb-3.5 sm:px-4 sm:pt-3.5 sm:pb-4 gap-2.5">
            <div>
              {/* Row 1 & 2: Class + Course Name (Left) · Language + Session (Right) */}
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span
                    data-course-card-class-label="true"
                    className="text-[12px] sm:text-[12.5px] font-bold text-[#E05600] dark:text-orange-400 leading-none truncate"
                  >
                    {cardClassLabel}
                  </span>
                  <span
                    data-course-card-medium={course.medium}
                    className="shrink-0 inline-flex items-center px-2 py-[3px] rounded-md bg-slate-100/85 dark:bg-slate-800/90 border border-slate-200/75 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-[10px] font-semibold leading-none"
                  >
                    {course.medium}
                  </span>
                </div>

                <div className="flex items-baseline justify-between gap-2">
                  {isPremium && !isCardUnlocked ? (
                    <Link
                      href={detailsHref}
                      className="text-left min-w-0 flex-1 cursor-pointer group/title"
                    >
                      <h3
                        data-course-card-title={mainCourseTitle}
                        className="font-bold text-[15px] sm:text-[15.5px] text-[#0B1F4B] dark:text-white tracking-[-0.01em] leading-[1.3] group-hover/title:text-[#155EEF] transition-colors line-clamp-1"
                      >
                        {mainCourseTitle}
                      </h3>
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleSelectCourseAndSubject(course)}
                      className="text-left min-w-0 flex-1 cursor-pointer group/title"
                    >
                      <h3
                        data-course-card-title={mainCourseTitle}
                        className="font-bold text-[15px] sm:text-[15.5px] text-[#0B1F4B] dark:text-white tracking-[-0.01em] leading-[1.3] group-hover/title:text-[#155EEF] transition-colors line-clamp-1"
                      >
                        {mainCourseTitle}
                      </h3>
                    </button>
                  )}
                  {course.academicYear && (
                    <span
                      data-course-card-session={course.academicYear}
                      className="shrink-0 text-[10.5px] font-medium text-slate-400 dark:text-slate-400 leading-none whitespace-nowrap tabular-nums"
                    >
                      Session: {course.academicYear}
                    </span>
                  )}
                </div>
              </div>

              {/* Metadata rows */}
              <div className="space-y-1.5 mt-2">
                {hasDistinctSubtitle && (
                  <div
                    data-course-card-name-row={subTitleLabel}
                    className="flex items-center gap-1.5 text-[11.5px] sm:text-[12px] font-semibold text-slate-700 dark:text-slate-200 leading-snug min-w-0"
                  >
                    <BookOpen className="w-[13px] h-[13px] text-slate-400/90 dark:text-slate-500 stroke-[1.85] shrink-0" />
                    <span className="truncate">{subTitleLabel}</span>
                  </div>
                )}

                {course.stream && (
                  <div
                    data-course-card-stream={course.stream}
                    className="flex items-center gap-1.5 text-[11.5px] sm:text-[12px] font-medium text-slate-500 dark:text-slate-400 leading-snug min-w-0"
                  >
                    <GraduationCap className="w-[13px] h-[13px] text-slate-400/90 dark:text-slate-500 stroke-[1.85] shrink-0" />
                    <span className="truncate">Stream: {course.stream}</span>
                  </div>
                )}

                {validityText && (
                  <div
                    data-course-card-validity={validityText}
                    className="flex items-center gap-1.5 text-[11.5px] sm:text-[12px] font-medium text-slate-500 dark:text-slate-400 leading-snug min-w-0"
                  >
                    <Calendar className="w-[13px] h-[13px] text-slate-400/90 dark:text-slate-500 stroke-[1.85] shrink-0" />
                    <span className="truncate">Validity: {validityText}</span>
                  </div>
                )}

                <div
                  data-course-card-stats="true"
                  className="flex items-center gap-1.5 text-[11.5px] sm:text-[12px] font-medium text-slate-500 dark:text-slate-400 leading-snug tabular-nums min-w-0"
                >
                  <Layers className="w-[13px] h-[13px] text-slate-400/90 dark:text-slate-500 stroke-[1.85] shrink-0" />
                  <span className="truncate">
                    {course.subjects.length}{' '}
                    {course.subjects.length === 1 ? 'Subject' : 'Subjects'} ·{' '}
                    {courseChapters} {courseChapters === 1 ? 'Chapter' : 'Chapters'} ·{' '}
                    {course.totalVideos}{' '}
                    {course.totalVideos === 1 ? 'Video' : 'Videos'}
                  </span>
                </div>
              </div>
            </div>

            {/* Footer: Subtle Hairline Divider, Price Row & Aligned Action Buttons */}
            <div className="pt-2.5 border-t border-[#EDF2F7] dark:border-slate-800/80 space-y-2.5">
              <div
                data-course-card-price="true"
                className="flex items-baseline justify-between gap-2 min-w-0"
              >
                <div className="flex items-baseline gap-1.5 min-w-0 leading-none">
                  <span
                    data-course-price-selling="true"
                    className="text-[15.5px] sm:text-[16px] font-bold tracking-tight text-[#0B1F4B] dark:text-white tabular-nums"
                  >
                    ₹{coursePrice.toFixed(2)}
                  </span>
                  {(courseOriginalPrice > coursePrice || !isPremium) && (
                    <span
                      data-course-price-mrp="true"
                      className="text-[11.5px] text-slate-400 dark:text-slate-500 line-through font-normal tabular-nums"
                    >
                      ₹{courseOriginalPrice.toFixed(2)}
                    </span>
                  )}
                </div>
                {coursePrice === 0 ? (
                  <span className="self-center inline-flex shrink-0 items-center px-1.5 py-[3px] rounded-md bg-emerald-50/75 dark:bg-emerald-950/35 border border-emerald-200/65 dark:border-emerald-800/40 text-emerald-700 dark:text-emerald-300 text-[9.5px] font-semibold uppercase tracking-wider leading-none">
                    FREE
                  </span>
                ) : isPremium && course.isPurchased ? (
                  <span className="self-center inline-flex shrink-0 items-center px-1.5 py-[3px] rounded-md bg-emerald-50/85 dark:bg-emerald-950/40 border border-emerald-200/75 dark:border-emerald-800/50 text-emerald-700 dark:text-emerald-300 text-[9.5px] font-bold uppercase tracking-wider leading-none">
                    ENROLLED
                  </span>
                ) : cardDiscountPct > 0 ? (
                  <span className="self-center inline-flex shrink-0 items-center px-1.5 py-[3px] rounded-md bg-amber-50/90 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/50 text-amber-700 dark:text-amber-300 text-[9.5px] font-bold uppercase tracking-wider leading-none">
                    {cardDiscountPct}% OFF
                  </span>
                ) : null}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Link
                  href={detailsHref}
                  data-course-details-btn={course.name}
                  className="h-[42px] sm:h-[44px] w-full px-3 rounded-[5px] border border-[#DCE3ED] dark:border-slate-700 bg-white dark:bg-slate-800/90 hover:bg-[#F8FAFF] hover:border-[#155EEF]/45 text-[#0B1F4B] dark:text-slate-100 hover:text-[#155EEF] text-[12px] sm:text-[12.5px] font-semibold inline-flex items-center justify-center shadow-[0_1px_2px_rgba(11,31,75,0.04)] whitespace-nowrap cursor-pointer transition-colors duration-150"
                >
                  <span>Course Details</span>
                </Link>
                {isPremium && !isCardUnlocked ? (
                  <button
                    type="button"
                    data-course-buy-btn={course.name}
                    disabled={processingSubjectId === course.id}
                    onClick={() => handleBuyBrowseCourse(course)}
                    className="h-[42px] sm:h-[44px] w-full px-3 rounded-[5px] bg-gradient-to-b from-amber-300 to-amber-400 hover:from-amber-200 hover:to-amber-300 text-[#0B1F4B] text-[12px] sm:text-[12.5px] font-extrabold inline-flex items-center justify-center gap-1.5 shadow-[0_1px_2px_rgba(11,31,75,0.12)] whitespace-nowrap cursor-pointer transition-colors duration-150 disabled:opacity-60"
                  >
                    {processingSubjectId === course.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                    ) : (
                      <Crown className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>{processingSubjectId === course.id ? 'Processing...' : 'Buy Now'}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    data-course-open-btn={course.name}
                    onClick={() => handleSelectCourseAndSubject(course)}
                    className="h-[42px] sm:h-[44px] w-full px-3 rounded-[5px] bg-[#0B1F4B] hover:bg-[#155EEF] dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-[12px] sm:text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 shadow-[0_1px_2px_rgba(11,31,75,0.12)] whitespace-nowrap cursor-pointer transition-colors duration-150 group/cta"
                  >
                    <span>Explore</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover/cta:translate-x-0.5 shrink-0" />
                  </button>
                )}
              </div>
          </div>
        </div>
      </div>
    );
  };

  const handleSelectPart = (partName: string) => {
    setSelectedPart(partName);
    setSelectedChapter('');
    setSelectedVideoId('');
    setShouldAutoplay(false);
    setOpenDropdown(null);
  };

  const handleSelectChapter = (chapterName: string, triggerEl?: HTMLButtonElement | null) => {
    const prevTop = triggerEl ? triggerEl.getBoundingClientRect().top : null;
    setSelectedChapter(chapterName);
    setSelectedVideoId('');
    setShouldAutoplay(false);

    if (typeof window !== 'undefined') {
      requestAnimationFrame(() => {
        const container = chaptersContainerRef.current;
        const activeBtn = (container || workspaceCardRef.current)?.querySelector(
          '[data-chapter-btn="true"][aria-expanded="true"]'
        ) as HTMLElement | null;
        if (!activeBtn) return;

        // Desktop: smoothly scroll clicked chapter to the top of the playlist sidebar so its topics are immediately visible
        if (window.innerWidth >= 1024 && container) {
          const delta =
            activeBtn.getBoundingClientRect().top - container.getBoundingClientRect().top;
          container.scrollTo({
            top: Math.max(0, container.scrollTop + delta),
            behavior: 'smooth',
          });
          return;
        }

        // Mobile / tablet (< 1024px): keep tapped chapter & its expanded topics cleanly visible below the pinned video player
        if (window.innerWidth < 1024) {
          const videoBottom = videoColumnRef.current?.getBoundingClientRect().bottom ?? 75;
          const activeWrapper = activeBtn.parentElement;
          const playlistEl = activeWrapper?.querySelector(
            '[data-chapter-playlist="true"]'
          ) as HTMLElement | null;
          const nextTop = activeBtn.getBoundingClientRect().top;
          const contentBottom = playlistEl
            ? playlistEl.getBoundingClientRect().bottom
            : activeBtn.getBoundingClientRect().bottom;
          const minVisibleTop = videoBottom + 6;

          if (nextTop < minVisibleTop || contentBottom > window.innerHeight - 16) {
            window.scrollBy({
              top: nextTop - minVisibleTop,
              behavior: prevTop !== null && nextTop < minVisibleTop ? 'auto' : 'smooth',
            });
          }
        }
      });
    }
  };

  const handleSelectVideo = (video: PlayableLibraryVideo) => {
    setSelectedChapter(video.chapterName);
    setSelectedVideoId(video.id);
    setShouldAutoplay(!video.isLocked);

    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      requestAnimationFrame(() => {
        const videoEl = videoColumnRef.current;
        if (!videoEl) return;
        const rect = videoEl.getBoundingClientRect();
        if (rect.top < 72 || rect.bottom > window.innerHeight - 16) {
          const cardTop = workspaceCardRef.current?.getBoundingClientRect().top ?? rect.top;
          window.scrollTo({
            top: Math.max(0, window.scrollY + cardTop - 78),
            behavior: 'smooth',
          });
        }
      });
    }
  };

  const runPremiumCheckout = async ({
    processingKey,
    classDoc,
    batchCourseId,
    subjectId,
    subjectName,
    price,
    validity,
    batchName,
    medium,
    callbackUrl,
  }: {
    processingKey: string;
    classDoc: TFreeLibraryClass;
    batchCourseId?: string;
    subjectId: string;
    subjectName: string;
    price: number;
    validity?: string;
    batchName?: string;
    medium?: string;
    callbackUrl: string;
  }) => {
    setProcessingSubjectId(processingKey);
    await startPremiumCourseCheckout({
      user: user ? { uid: user.uid, email: user.email, name: user.name } : null,
      classId: classDoc.id,
      className: classDoc.name,
      batchCourseId,
      subjectId,
      subjectName,
      price,
      validity,
      batchName,
      medium,
      toast,
      onLoginRequired: () => {
        setProcessingSubjectId(null);
        router.push(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
      },
      onSuccess: async () => {
        const refreshed = await getPublicPremiumCourseLibrary();
        if (refreshed.success && refreshed.data) {
          setLibraryData(refreshed.data);
        }
      },
      onFinally: () => setProcessingSubjectId(null),
    });
  };

  const handleBuyBrowseCourse = async (course: BrowseCourseItem) => {
    const targetClassDoc =
      (course.className
        ? libraryData.find((c) => c.name.toLowerCase().trim() === course.className!.toLowerCase().trim())
        : undefined) ||
      libraryData.find((c) =>
        filterLibraryClassCourses(c, '').some((crs) => crs.id === course.id)
      ) ||
      activeClassDoc;
    if (!targetClassDoc) return;

    const firstPricedSubj = course.subjects.find((s) => (s.price ?? 0) > 0) || course.subjects[0];
    const price =
      course.price > 0
        ? course.price
        : (firstPricedSubj?.price ?? 0) > 0
          ? firstPricedSubj!.price
          : 1999;

    await runPremiumCheckout({
      processingKey: course.id,
      classDoc: targetClassDoc,
      batchCourseId: course.id,
      subjectId: course.subjects[0]?.id || course.id,
      subjectName: course.name,
      price,
      validity: course.validity || firstPricedSubj?.validity,
      batchName: course.name,
      medium: course.medium,
      callbackUrl: `/premium-courses/course/${encodeURIComponent(course.id)}?class=${encodeURIComponent(
        targetClassDoc.name
      )}`,
    });
  };

  const handleBuySubject = async (subj?: SubjectLibraryGroup | null) => {
    if (!activeClassDoc) return;
    if (!subj && !activeCourseGroup) return;
    const price =
      (subj?.price ?? 0) > 0
        ? subj!.price
        : (activeCourseGroup?.price ?? 0) > 0
          ? activeCourseGroup!.price
          : 1999;

    const targetId = subj?.id || activeCourseGroup?.id || '';
    const targetName = subj?.name || activeCourseGroup?.name || 'Course';
    const params = new URLSearchParams();
    params.set('class', activeClassDoc.name);
    if (activeCourseGroup?.id) params.set('course', activeCourseGroup.id);
    if (subj?.name) params.set('subject', subj.name);

    await runPremiumCheckout({
      processingKey: targetId,
      classDoc: activeClassDoc,
      batchCourseId: activeCourseGroup?.id,
      subjectId: subj?.id || activeCourseGroup?.id || '',
      subjectName: targetName,
      price,
      validity: subj?.validity || activeCourseGroup?.validity,
      batchName: activeCourseGroup?.name || subj?.batchName,
      medium: activeCourseGroup?.medium || subj?.medium,
      callbackUrl: `/premium-courses?${params.toString()}`,
    });
  };

  const heroHighlight = useMemo(() => getHeroHighlightLabel(classTabs), [classTabs]);

  const activeDisplayPrice =
    (activeSubjectGroup?.price ?? 0) > 0
      ? activeSubjectGroup!.price
      : (activeCourseGroup?.price ?? 0);
  const activeDisplayOrigPrice =
    (activeSubjectGroup?.originalPrice ?? 0) > 0
      ? activeSubjectGroup!.originalPrice
      : (activeCourseGroup?.originalPrice ?? 0);

  const isSubjectUnlocked =
    !isPremium ||
    Boolean(activeSubjectGroup?.isPurchased) ||
    Boolean(activeCourseGroup?.isPurchased) ||
    activeDisplayPrice <= 0;

  const discountPct =
    activeDisplayOrigPrice > activeDisplayPrice && activeDisplayPrice > 0
      ? Math.round(
          ((activeDisplayOrigPrice - activeDisplayPrice) / activeDisplayOrigPrice) * 100
        )
      : 0;

  /** Renders the dark-blue 16:9 empty video player placeholder shared across empty-chapter and empty-course Explore states. */
  const renderEmptyVideoPanel = (
    kickerText: string,
    titleText: string,
    subtitleText: string,
    sampleAction?: React.ReactNode
  ) => (
    <div
      data-empty-video-panel="true"
      className="relative w-full aspect-video rounded-xl overflow-hidden bg-gradient-to-br from-[#06112C] via-[#0B1E4B] to-[#132F6E] border border-[#1E3A8A]/50 flex flex-col items-center justify-center text-center px-3.5 py-2.5 sm:px-6 sm:py-5 select-none"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle,_rgba(147,197,253,0.09)_1px,_transparent_1px)] [background-size:18px_18px] opacity-30 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(59,130,246,0.12)_0%,_rgba(11,30,75,0.06)_45%,_transparent_75%)] pointer-events-none"
      />

      <div className="relative z-10 w-full max-w-[290px] sm:max-w-[380px] rounded-xl sm:rounded-2xl bg-white/[0.045] backdrop-blur-md border border-white/[0.11] shadow-[0_18px_40px_-14px_rgba(0,0,0,0.55)] px-3.5 py-2.5 sm:px-6 sm:py-5 flex flex-col items-center">
        <div
          className={cn(
            'w-7 h-7 sm:w-10 sm:h-10 rounded-full flex items-center justify-center mb-1.5 sm:mb-2.5 border',
            isPremium
              ? 'bg-amber-400/15 border-amber-300/35 text-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.20)]'
              : 'bg-blue-400/15 border-blue-300/35 text-blue-300 shadow-[0_0_20px_rgba(96,165,250,0.22)]'
          )}
        >
          <Play className="w-3.5 h-3.5 sm:w-[17px] sm:h-[17px] fill-current ml-[1px]" />
        </div>

        <span
          className={cn(
            'text-[9px] sm:text-[10px] font-semibold tracking-[0.08em] uppercase max-w-full truncate',
            isPremium ? 'text-amber-300/90' : 'text-blue-200/90'
          )}
        >
          {kickerText}
        </span>

        <h2 className="text-[12.5px] sm:text-[16px] font-bold tracking-[-0.01em] text-white leading-snug mt-0.5 sm:mt-1 max-w-full">
          {titleText}
        </h2>

        <p className="hidden sm:block text-[11.5px] text-slate-300/85 mt-1 leading-relaxed max-w-xs">
          {subtitleText}
        </p>

        {sampleAction}
      </div>
    </div>
  );

  /** Renders 1-tap subject selector pills inside Study Mode when multiple subjects exist. */
  const renderStudySubjectTabs = () => {
    if (!activeCourseGroup || subjectGroups.length <= 1) return null;
    return (
      <div
        data-study-subject-tabs="true"
        role="tablist"
        aria-label="Course subjects"
        className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-2 sm:py-2.5"
      >
        {subjectGroups.map((subj) => {
          const isSelected = subj.name.toLowerCase() === activeSubjectGroup?.name.toLowerCase();
          const subjChapters = subj.parts.reduce((acc, part) => acc + part.chapters.length, 0);
          return (
            <button
              key={subj.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => handleSelectSubject(subj.name)}
              className={cn(
                'inline-flex items-center gap-1.5 h-8 px-3 rounded-[5px] border text-[12px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150',
                isSelected
                  ? 'bg-[#0B1F4B] border-[#0B1F4B] text-white dark:bg-blue-600 dark:border-blue-600 shadow-[0_1px_2px_rgba(11,31,75,0.12)]'
                  : 'bg-[#F8FAFC] dark:bg-slate-800/70 border-[#E2E8F0] dark:border-slate-700 text-[#0B1F4B] dark:text-slate-200 hover:bg-[#EFF6FF] hover:border-[#BFDBFE] hover:text-[#155EEF]'
              )}
            >
              <span>{subj.name}</span>
              <span
                className={cn(
                  'text-[10.5px] font-medium tabular-nums',
                  isSelected ? 'text-blue-200 dark:text-blue-100' : 'text-slate-400 dark:text-slate-400'
                )}
              >
                ({subjChapters})
              </span>
            </button>
          );
        })}
      </div>
    );
  };

  /** Right-hand enrollment status or Buy CTA for Premium Study Workspace headers. */
  const renderPremiumStatusSlot = () => {
    if (!isPremium) return null;
    if (isSubjectUnlocked) {
      return (
        <span
          data-premium-enrolled="true"
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold"
        >
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>
            {activeSubjectGroup?.isPurchased || activeCourseGroup?.isPurchased
              ? 'Enrolled · Full Access'
              : 'Free Access Unlocked'}
          </span>
        </span>
      );
    }

    const activeBuyKey = activeSubjectGroup?.id || activeCourseGroup?.id || '';
    const isProcessing = Boolean(activeBuyKey) && processingSubjectId === activeBuyKey;
    return (
      <>
        <div className="flex items-baseline gap-1 sm:gap-1.5 tabular-nums">
          <span className="text-[13.5px] sm:text-[15px] font-extrabold text-[#0B1F4B] dark:text-white">
            ₹{activeDisplayPrice.toLocaleString('en-IN')}
          </span>
          {activeDisplayOrigPrice > activeDisplayPrice && (
            <span className="text-[10.5px] sm:text-[11px] line-through text-slate-400">
              ₹{activeDisplayOrigPrice.toLocaleString('en-IN')}
            </span>
          )}
          {discountPct > 0 && (
            <span className="hidden sm:inline-flex px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200/80 text-amber-700 text-[10px] font-bold">
              {discountPct}% OFF
            </span>
          )}
        </div>
        <button
          type="button"
          data-buy-course-btn="true"
          disabled={isProcessing}
          onClick={() => handleBuySubject(activeSubjectGroup)}
          className="h-7 sm:h-8 px-2.5 sm:px-3.5 rounded-[5px] bg-[#0B1F4B] hover:bg-[#14306B] text-white text-[11px] sm:text-[12px] font-bold inline-flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer disabled:opacity-60"
        >
          {isProcessing ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-300" />
          ) : (
            <Crown className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-300 shrink-0" />
          )}
          <span>{isProcessing ? 'Processing...' : 'Buy Course'}</span>
        </button>
      </>
    );
  };

  /** Unified header bar shared across populated, empty-subject, and empty-course Study Workspace cards. */
  const renderWorkspaceHeader = ({
    desktopTitle,
    chapterCountText,
    rightSlot,
  }: {
    desktopTitle: string;
    chapterCountText?: string;
    rightSlot?: React.ReactNode;
  }) => {
    const hasSubjectTabs = Boolean(activeCourseGroup) && subjectGroups.length > 1;
    return (
      <div
        data-workspace-header="true"
        data-premium-purchase-bar={isPremium ? 'true' : undefined}
        className={cn(
          'flex items-center justify-between gap-2 pb-2.5 sm:pb-3 border-b border-[#EDF1F7] dark:border-slate-800',
          hasSubjectTabs ? 'mb-0' : 'mb-0 lg:mb-3.5'
        )}
      >
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            data-back-to-courses="true"
            onClick={handleBackToCourses}
            aria-label="Back to courses"
            className="inline-flex items-center gap-1 h-7 px-2.5 rounded-[5px] border border-[#DCE4F0] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/80 hover:bg-[#EFF6FF] hover:border-[#BFDBFE] hover:text-[#155EEF] text-[#0B1F4B] dark:text-slate-200 text-[11.5px] font-semibold transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            <span>Courses</span>
          </button>
          <span className="text-[12.5px] sm:text-[14px] font-bold text-[#0B1F4B] dark:text-white truncate">
            {activeCourseGroup ? (
              <>
                <span className="sm:hidden">{activeCourseGroup.name}</span>
                <span className="hidden sm:inline">{desktopTitle}</span>
              </>
            ) : (
              desktopTitle
            )}
          </span>
          {activeCourseGroup && (
            <span
              data-active-course-badge="true"
              className="hidden sm:inline-flex items-center px-2 py-0.5 rounded bg-[#EFF6FF] dark:bg-blue-950/40 border border-[#BFDBFE]/80 dark:border-blue-800/50 text-[#155EEF] dark:text-blue-400 text-[10.5px] font-semibold truncate shrink-0"
            >
              {activeCourseGroup.name} · {activeCourseGroup.medium} · {activeCourseGroup.academicYear}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {rightSlot ??
            (isPremium ? (
              renderPremiumStatusSlot()
            ) : (
              <>
                {chapterCountText && (
                  <span className="hidden sm:inline text-[11.5px] font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                    {chapterCountText}
                  </span>
                )}
                <span
                  data-free-badge="true"
                  className="inline-flex items-center gap-1.5 h-7 sm:h-8 px-2.5 sm:px-3.5 rounded-[5px] bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 text-[11px] sm:text-[12px] font-bold"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Free Course</span>
                </span>
              </>
            ))}
        </div>
      </div>
    );
  };

  /** Renders a course list as a horizontal swipe carousel on mobile (when >1 course) and 2/3-col grid on md+/lg+. */
  const renderResponsiveCourseStrip = (
    courses: BrowseCourseItem[],
    keyPrefix: string,
    containerDataAttr: Record<string, string | undefined>
  ) => (
    <div
      className={cn(
        'relative min-w-0',
        courses.length > 1 && '-mx-3.5 md:mx-0'
      )}
    >
      <div
        {...containerDataAttr}
        className={cn(
          courses.length === 1
            ? 'flex justify-center md:block md:max-w-[358px]'
            : 'flex gap-3.5 overflow-x-auto snap-x snap-mandatory no-scrollbar px-3.5 scroll-px-3.5 pt-0.5 pb-2.5 -mb-1.5 md:px-0 md:scroll-px-0 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-5 md:overflow-visible md:pt-0 md:pb-0 md:mb-0'
        )}
      >
        {courses.map((course) => (
          <div
            key={`${keyPrefix}::${course.id}`}
            className={cn(
              courses.length === 1
                ? 'w-full max-w-[340px] md:max-w-none'
                : 'w-[min(308px,78vw)] shrink-0 snap-start md:w-auto md:shrink',
              'h-full'
            )}
          >
            {renderCourseCard(course)}
          </div>
        ))}
      </div>
      {courses.length > 1 && (
        <div
          aria-hidden="true"
          className="pointer-events-none md:hidden absolute inset-y-0 right-0 w-7 bg-gradient-to-l from-[#F7F9FC] via-[#F7F9FC]/60 to-transparent dark:from-slate-950 dark:via-slate-950/60"
        />
      )}
    </div>
  );

  return (
    <div
      data-page={isPremium ? 'premium-courses' : 'free-courses'}
      className="text-[#0B1F4B] dark:text-slate-100 overflow-x-clip bg-[#F7F9FC] bg-[linear-gradient(180deg,#F7F9FC_0%,#F7F9FC_82%,#EEF3FA_100%)] dark:bg-none dark:bg-slate-950 pb-14 sm:pb-20 border-b border-[#E4ECF7] dark:border-slate-800/80"
    >
      {isPremium && (
        <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      )}

      <div className="max-w-[1160px] mx-auto pt-3 sm:pt-4 px-3.5 sm:px-6 space-y-3.5 sm:space-y-4">
        {/* ── 1. EXCLUSIVE STUDIO HERO BANNER (Light Sky for Free, Royal Navy-Gold for Premium) ── */}
        <section
          data-hero-banner="true"
          className={cn(
            'relative overflow-hidden rounded-2xl px-3.5 py-3 sm:px-6 sm:py-4 border',
            isPremium
              ? 'bg-gradient-to-br from-[#081636] via-[#0E2457] to-[#16367D] border-[#1E3A8A]/45 shadow-[0_12px_30px_-14px_rgba(11,31,75,0.36),inset_0_1px_0_0_rgba(255,255,255,0.12)]'
              : 'bg-gradient-to-br from-[#F5F9FF] via-[#EEF4FF] to-[#E5EEFD] dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 border-[#D8E5FA] dark:border-slate-800 shadow-[0_4px_16px_-8px_rgba(11,31,75,0.08),inset_0_1px_0_0_rgba(255,255,255,0.9)]'
          )}
        >
          <div
            aria-hidden="true"
            className={cn(
              'absolute inset-0 [background-size:18px_18px] pointer-events-none',
              isPremium
                ? 'bg-[radial-gradient(circle,_rgba(251,191,36,0.14)_1px,_transparent_1px)] opacity-35'
                : 'bg-[radial-gradient(circle,_rgba(21,94,239,0.08)_1px,_transparent_1px)] opacity-25'
            )}
          />
          <div
            aria-hidden="true"
            className={cn(
              'hidden sm:block absolute -right-10 -top-12 w-[380px] h-[230px] rounded-full pointer-events-none',
              isPremium
                ? 'bg-[radial-gradient(circle,_rgba(251,191,36,0.14)_0%,_rgba(251,191,36,0)_70%)]'
                : 'bg-[radial-gradient(circle,_rgba(255,255,255,0.75)_0%,_rgba(255,255,255,0)_70%)] dark:bg-blue-500/5'
            )}
          />

          <div className="relative z-10 flex items-center justify-between gap-2.5 sm:gap-4">
            <div data-hero-text="true" className="min-w-0 flex-1 max-w-xl">
              <div
                data-hero-badge="true"
                className={cn(
                  'inline-flex items-center gap-1.5 px-2.5 py-[3px] rounded-full backdrop-blur-md border',
                  isPremium
                    ? 'bg-amber-400/[0.12] border-amber-300/35 shadow-[0_2px_10px_-2px_rgba(0,0,0,0.25)]'
                    : 'bg-white/95 dark:bg-slate-800 border-[#D8E5FA] dark:border-slate-700 shadow-[0_1px_3px_rgba(11,31,75,0.04)]'
                )}
              >
                {isPremium ? (
                  <Crown className="w-3.5 h-3.5 text-amber-300 stroke-[2.2] shrink-0" />
                ) : (
                  <GraduationCap className="w-3.5 h-3.5 text-[#155EEF] dark:text-blue-400 stroke-[2.2] shrink-0" />
                )}
                <span
                  className={cn(
                    'text-[9.5px] font-bold tracking-wider uppercase',
                    isPremium ? 'text-amber-100 sm:text-[10.5px] font-extrabold' : 'text-[#0B1F4B] dark:text-slate-100 sm:text-[10px]'
                  )}
                >
                  {isPremium ? 'IDL PREMIUM COURSES' : 'IDL FREE COURSES'}
                </span>
              </div>

              <h1
                className={cn(
                  'text-[19px] sm:text-[28px] lg:text-[31px] font-extrabold tracking-[-0.02em] leading-[1.15] mt-1.5 sm:mt-2',
                  isPremium ? 'text-white' : 'text-[#0B1F4B] dark:text-white'
                )}
              >
                {isPremium ? 'Premium Learning ' : 'Free Learning '}
                <span className="hidden sm:inline">{classTabs.length > 0 ? 'for ' : ''}</span>
                <br className="sm:hidden" />
                <span className={isPremium ? 'text-amber-300' : 'text-[#155EEF] dark:text-blue-400'}>
                  {heroHighlight}
                </span>
              </h1>

              <p
                className={cn(
                  'text-[11px] sm:text-[13px] font-medium mt-1',
                  isPremium ? 'text-slate-300' : 'text-slate-600 dark:text-slate-300'
                )}
              >
                {isPremium
                  ? 'Chapter-wise video courses · Free sample lessons'
                  : 'Chapter-wise video lessons · All Subjects'}
                <span className="hidden sm:inline">
                  {isPremium ? ' · Complete Exam Mastery' : ' · Completely Free'}
                </span>
              </p>
            </div>

            <div data-hero-illustration="true" className="flex items-center justify-end shrink-0">
              {isPremium ? <PremiumHeroIllustration /> : <FreeHeroIllustration />}
            </div>
          </div>
        </section>

        {classTabs.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl py-14 px-6 text-center max-w-lg mx-auto shadow-xs">
            <div
              className={cn(
                'w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3',
                isPremium ? 'bg-amber-50 text-amber-600' : 'bg-blue-50 text-[#155EEF]'
              )}
            >
              {isPremium ? <Crown className="w-6 h-6" /> : <BookOpen className="w-6 h-6" />}
            </div>
            <h2 className="text-base font-bold text-[#0B1F4B] dark:text-white">
              {isPremium ? 'No premium courses added yet' : 'No classes created yet'}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              {isPremium
                ? 'Add classes, subjects, chapters, and sample or locked video lessons in Admin › Premium Courses to publish them here.'
                : 'Add classes, subjects, chapters, and YouTube topics in Admin › Free Courses to publish them here.'}
            </p>
          </div>
        ) : (
          <>
            {/* ── 2. CLEAN CONTROLS ROW: ALL + CLASS TABS | SEARCH BAR | FILTER + SUBJECT & PART DROPDOWNS ── */}
            <div className="flex flex-col md:grid md:grid-cols-[minmax(0,1fr)_270px] lg:grid-cols-[minmax(0,1fr)_310px] gap-3 md:gap-x-5 md:gap-y-3">
              <div className="order-1 flex items-center gap-2.5 border-b border-[#E2E8F0] dark:border-slate-800 min-w-0">
                <button
                  type="button"
                  role="tab"
                  aria-selected={isAllClassesSelected}
                  data-class-all-label="true"
                  onClick={() => handleSelectClass('ALL')}
                  className={cn(
                    'relative inline-flex items-center justify-center w-[72px] pb-2.5 text-[13px] tracking-wide shrink-0 transition-colors cursor-pointer',
                    isAllClassesSelected
                      ? 'font-semibold text-[#155EEF] dark:text-blue-400'
                      : 'font-medium text-slate-500 dark:text-slate-400 hover:text-[#0B1F4B] dark:hover:text-slate-200'
                  )}
                >
                  ALL
                  {isAllClassesSelected && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 inset-x-2 h-[2px] rounded-full bg-[#155EEF] dark:bg-blue-400"
                    />
                  )}
                </button>
                <span
                  data-class-divider="true"
                  aria-hidden="true"
                  className="h-4 w-px bg-[#E2E8F0] dark:bg-slate-800 mb-2 shrink-0"
                />

                <div
                  role="tablist"
                  aria-label="Select Class"
                  data-class-tabs="true"
                  className="flex items-center gap-5 sm:gap-6 overflow-x-auto no-scrollbar min-w-0 flex-1 pr-2"
                >
                  {classTabs.map((cls) => {
                    const isActive = cls === activeClassTab;
                    return (
                      <button
                        key={cls}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => handleSelectClass(cls)}
                        className={cn(
                          'relative pb-2.5 px-0.5 text-[13px] sm:text-[13.5px] whitespace-nowrap shrink-0 transition-colors cursor-pointer',
                          isActive
                            ? 'font-semibold text-[#155EEF] dark:text-blue-400'
                            : 'font-medium text-slate-500 dark:text-slate-400 hover:text-[#0B1F4B] dark:hover:text-slate-200'
                        )}
                      >
                        {cls}
                        {isActive && (
                          <span
                            aria-hidden="true"
                            className="absolute bottom-0 inset-x-0 h-[2px] rounded-full bg-[#155EEF] dark:bg-blue-400"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="order-3 md:order-2 flex items-center">
                <div className="relative w-full md:w-[270px] lg:w-[310px] shrink-0">
                  <div
                    data-search-box="true"
                    className="w-full h-9 rounded-[5px] bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 flex items-center px-3.5 gap-2 shadow-[0_1px_2px_rgba(11,31,75,0.025)] focus-within:border-[#155EEF]/55 focus-within:ring-2 focus-within:ring-[#155EEF]/10 transition-all"
                  >
                    <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search subject, chapter or video..."
                      aria-label="Search subject, chapter or video"
                      className="w-full bg-transparent text-[12.5px] text-[#0B1F4B] dark:text-white placeholder:text-slate-400 focus:outline-none"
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

              {((!showStudyWorkspace && unfilteredCourseGroups.length > 0) ||
                (showStudyWorkspace &&
                  ((subjectGroups.length > 0 && Boolean(activeSubjectGroup)) ||
                    unfilteredCourseGroups.length > 0))) && (
                <div
                  ref={filterBarRef}
                  data-filter-bar="true"
                  className="order-2 md:order-3 md:col-span-2 relative z-30"
                >
                  <div
                    data-filter-scroll="true"
                    className="flex items-center flex-nowrap gap-2 sm:gap-2.5 overflow-x-auto no-scrollbar pr-2 py-0.5"
                  >
                    <span
                      data-filter-badge="true"
                      className="inline-flex items-center justify-center gap-1.5 w-[72px] h-8 rounded-full font-medium text-[11.5px] sm:text-[12px] text-slate-500 dark:text-slate-400 select-none shrink-0"
                    >
                      <SlidersHorizontal className="w-3 h-3 text-slate-400 dark:text-slate-500 shrink-0" />
                      <span>Filter</span>
                    </span>
                    <span
                      data-filter-divider="true"
                      aria-hidden="true"
                      className="h-4 w-px bg-[#E2E8F0] dark:bg-slate-800 shrink-0"
                    />

                    {!showStudyWorkspace ? (
                      <>
                        {!isAllClassesSelected && (
                          <button
                            type="button"
                            data-browse-course-trigger="true"
                            aria-label="Filter by Course"
                            aria-haspopup="listbox"
                            aria-expanded={openDropdown === 'browseCourse'}
                            onClick={(e) => toggleFilterDropdown('browseCourse', e.currentTarget)}
                            onMouseEnter={() => {
                              if (openDropdown === 'browseCourse') {
                                cancelCloseDropdown();
                              } else if (openDropdown) {
                                closeDropdown();
                              }
                            }}
                            onMouseLeave={() => {
                              if (openDropdown === 'browseCourse') scheduleCloseDropdown();
                            }}
                            className={cn(
                              filterPillBaseClass,
                              openDropdown === 'browseCourse' || selectedBrowseCourseName !== 'ALL'
                                ? 'bg-[#F8FAFF] dark:bg-slate-900 border-[#155EEF]/55 text-[#155EEF]'
                                : 'bg-white dark:bg-slate-900 border-[#E2E8F0] dark:border-slate-800 text-[#0B1F4B] dark:text-slate-100 hover:border-[#CBD5E1] hover:bg-slate-50/70'
                            )}
                          >
                            <span data-browse-course-current="true" className="font-medium whitespace-nowrap">
                              {selectedBrowseCourseName === 'ALL'
                                ? 'All Courses'
                                : selectedBrowseCourseName}
                            </span>
                            <ChevronDown
                              className={cn(
                                filterPillChevronSize,
                                'transition-transform duration-150 shrink-0',
                                openDropdown === 'browseCourse'
                                  ? 'rotate-180 text-[#155EEF]'
                                  : 'text-slate-400'
                              )}
                            />
                          </button>
                        )}

                        {availableBrowseStreams.length > 0 && (
                          <button
                            type="button"
                            data-stream-trigger="true"
                            aria-label="Filter by Stream"
                            aria-haspopup="listbox"
                            aria-expanded={openDropdown === 'browseStream'}
                            onClick={(e) => toggleFilterDropdown('browseStream', e.currentTarget)}
                            onMouseEnter={() => {
                              if (openDropdown === 'browseStream') {
                                cancelCloseDropdown();
                              } else if (openDropdown) {
                                closeDropdown();
                              }
                            }}
                            onMouseLeave={() => {
                              if (openDropdown === 'browseStream') scheduleCloseDropdown();
                            }}
                            className={cn(
                              filterPillBaseClass,
                              openDropdown === 'browseStream' || selectedBrowseStream !== 'ALL'
                                ? 'bg-[#F8FAFF] dark:bg-slate-900 border-[#155EEF]/55 text-[#155EEF]'
                                : 'bg-white dark:bg-slate-900 border-[#E2E8F0] dark:border-slate-800 text-[#0B1F4B] dark:text-slate-100 hover:border-[#CBD5E1] hover:bg-slate-50/70'
                            )}
                          >
                            <span data-stream-current="true" className="font-medium whitespace-nowrap">
                              {selectedBrowseStream === 'ALL'
                                ? 'All Streams'
                                : selectedBrowseStream}
                            </span>
                            <ChevronDown
                              className={cn(
                                filterPillChevronSize,
                                'transition-transform duration-150 shrink-0',
                                openDropdown === 'browseStream'
                                  ? 'rotate-180 text-[#155EEF]'
                                  : 'text-slate-400'
                              )}
                            />
                          </button>
                        )}

                        {renderMediumTrigger()}

                        {hasActiveBrowseFilters && (
                          <button
                            type="button"
                            data-reset-browse-filters="true"
                            onClick={resetBrowseFilters}
                            className="h-8 px-3 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 text-[11.5px] sm:text-[12px] font-semibold text-slate-600 dark:text-slate-300 inline-flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap"
                          >
                            <X className="w-3 h-3" />
                            <span>Clear</span>
                          </button>
                        )}
                      </>
                    ) : (
                      <>
                        {activeCourseGroup && (
                          <button
                            type="button"
                            data-course-trigger="true"
                            aria-label="Select Course"
                            aria-haspopup="listbox"
                            aria-expanded={openDropdown === 'course'}
                            onClick={(e) => toggleFilterDropdown('course', e.currentTarget)}
                            onMouseEnter={() => {
                              if (openDropdown === 'course') {
                                cancelCloseDropdown();
                              } else if (openDropdown) {
                                closeDropdown();
                              }
                            }}
                            onMouseLeave={() => {
                              if (openDropdown === 'course') scheduleCloseDropdown();
                            }}
                            className={cn(
                              filterPillBaseClass,
                              openDropdown === 'course'
                                ? 'bg-[#F8FAFF] dark:bg-slate-900 border-[#155EEF]/55 text-[#155EEF]'
                                : 'bg-white dark:bg-slate-900 border-[#E2E8F0] dark:border-slate-800 text-[#0B1F4B] dark:text-slate-100 hover:border-[#CBD5E1] hover:bg-slate-50/70'
                            )}
                          >
                            <span data-course-current="true" className="font-medium whitespace-nowrap">
                              {activeCourseGroup.name}
                            </span>
                            {mediumFilteredUnfilteredCourses.filter(
                              (c) => c.name.toLowerCase() === activeCourseGroup.name.toLowerCase()
                            ).length > 1 && (
                              <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                                ({activeCourseGroup.medium})
                              </span>
                            )}
                            <ChevronDown
                              className={cn(
                                filterPillChevronSize,
                                'transition-transform duration-150 shrink-0',
                                openDropdown === 'course'
                                  ? 'rotate-180 text-[#155EEF]'
                                  : 'text-slate-400'
                              )}
                            />
                          </button>
                        )}
                        {activeSubjectGroup && (
                          <>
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
                                filterPillBaseClass,
                                openDropdown === 'subject'
                                  ? 'bg-[#F8FAFF] dark:bg-slate-900 border-[#155EEF]/55 text-[#155EEF]'
                                  : 'bg-white dark:bg-slate-900 border-[#E2E8F0] dark:border-slate-800 text-[#0B1F4B] dark:text-slate-100 hover:border-[#CBD5E1] hover:bg-slate-50/70'
                              )}
                            >
                              <span data-subject-current="true" className="font-medium whitespace-nowrap">
                                {activeSubjectGroup.name}
                              </span>
                              <ChevronDown
                                className={cn(
                                  filterPillChevronSize,
                                  'transition-transform duration-150 shrink-0',
                                  openDropdown === 'subject'
                                    ? 'rotate-180 text-[#155EEF]'
                                    : 'text-slate-400'
                                )}
                              />
                            </button>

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
                                  filterPillBaseClass,
                                  openDropdown === 'part'
                                    ? 'bg-[#F8FAFF] dark:bg-slate-900 border-[#155EEF]/55 text-[#155EEF]'
                                    : 'bg-white dark:bg-slate-900 border-[#E2E8F0] dark:border-slate-800 text-[#0B1F4B] dark:text-slate-100 hover:border-[#CBD5E1] hover:bg-slate-50/70'
                                )}
                              >
                                <span data-part-current="true" className="font-medium whitespace-nowrap">
                                  {activePartGroup?.name}
                                </span>
                                <ChevronDown
                                  className={cn(
                                    filterPillChevronSize,
                                    'transition-transform duration-150 shrink-0',
                                    openDropdown === 'part'
                                      ? 'rotate-180 text-[#155EEF]'
                                      : 'text-slate-400'
                                  )}
                                />
                              </button>
                            )}
                          </>
                        )}
                        {renderMediumTrigger()}
                      </>
                    )}
                  </div>

                  {openDropdown === 'browseCourse' && !showStudyWorkspace && (
                    <div
                      style={{ left: `${dropdownLeft}px` }}
                      onMouseEnter={cancelCloseDropdown}
                      onMouseLeave={scheduleCloseDropdown}
                      className="absolute top-full pt-1.5 z-30"
                    >
                      <div
                        role="listbox"
                        aria-label="Course filter options"
                        data-browse-course-menu="true"
                        className="min-w-[240px] max-w-[calc(100vw-24px)] rounded-xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 shadow-[0_8px_20px_-6px_rgba(11,31,75,0.12)] p-1"
                      >
                        <button
                          role="option"
                          aria-selected={selectedBrowseCourseName === 'ALL'}
                          type="button"
                          data-browse-course-option="ALL"
                          onClick={() => {
                            setSelectedBrowseCourseName('ALL');
                            closeDropdown();
                          }}
                          className={cn(
                            'w-full px-3 py-2 rounded-lg flex items-center gap-2 text-left text-[12.5px] transition-colors cursor-pointer',
                            selectedBrowseCourseName === 'ALL'
                              ? 'bg-[#EFF6FF] dark:bg-blue-950/40 text-[#155EEF] dark:text-blue-400 font-semibold'
                              : 'text-[#0B1F4B] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60 font-medium'
                          )}
                        >
                          <span className="flex-1 truncate">All Courses</span>
                          <span className="text-[10.5px] text-slate-400 tabular-nums">
                            {unfilteredCourseGroups.length}
                          </span>
                          {selectedBrowseCourseName === 'ALL' && (
                            <Check className="w-3.5 h-3.5 text-[#155EEF] shrink-0" />
                          )}
                        </button>
                        {availableBrowseCourseNames.map((cname) => {
                          const isSelected =
                            selectedBrowseCourseName.toLowerCase() === cname.toLowerCase();
                          const count = unfilteredCourseGroups.filter(
                            (c) => c.name.toLowerCase() === cname.toLowerCase()
                          ).length;
                          return (
                            <button
                              key={cname}
                              role="option"
                              aria-selected={isSelected}
                              type="button"
                              data-browse-course-option={cname}
                              onClick={() => {
                                setSelectedBrowseCourseName(cname);
                                closeDropdown();
                              }}
                              className={cn(
                                'w-full px-3 py-2 rounded-lg flex items-center gap-2 text-left text-[12.5px] transition-colors cursor-pointer',
                                isSelected
                                  ? 'bg-[#EFF6FF] dark:bg-blue-950/40 text-[#155EEF] dark:text-blue-400 font-semibold'
                                  : 'text-[#0B1F4B] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60 font-medium'
                              )}
                            >
                              <span className="flex-1 truncate">{cname}</span>
                              <span className="text-[10.5px] text-slate-400 tabular-nums">
                                {count}
                              </span>
                              {isSelected && (
                                <Check className="w-3.5 h-3.5 text-[#155EEF] shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {openDropdown === 'browseStream' &&
                    !showStudyWorkspace &&
                    availableBrowseStreams.length > 0 && (
                    <div
                      style={{ left: `${dropdownLeft}px` }}
                      onMouseEnter={cancelCloseDropdown}
                      onMouseLeave={scheduleCloseDropdown}
                      className="absolute top-full pt-1.5 z-30"
                    >
                      <div
                        role="listbox"
                        aria-label="Stream filter options"
                        data-stream-menu="true"
                        className="min-w-[220px] max-w-[calc(100vw-24px)] rounded-xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 shadow-[0_8px_20px_-6px_rgba(11,31,75,0.12)] p-1"
                      >
                        <button
                          role="option"
                          aria-selected={selectedBrowseStream === 'ALL'}
                          type="button"
                          data-stream-option="ALL"
                          onClick={() => {
                            setSelectedBrowseStream('ALL');
                            closeDropdown();
                          }}
                          className={cn(
                            'w-full px-3 py-2 rounded-lg flex items-center gap-2 text-left text-[12.5px] transition-colors cursor-pointer',
                            selectedBrowseStream === 'ALL'
                              ? 'bg-[#EFF6FF] dark:bg-blue-950/40 text-[#155EEF] dark:text-blue-400 font-semibold'
                              : 'text-[#0B1F4B] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60 font-medium'
                          )}
                        >
                          <span className="flex-1 truncate">All Streams</span>
                          <span className="text-[10.5px] text-slate-400 tabular-nums">
                            {unfilteredCourseGroups.length}
                          </span>
                          {selectedBrowseStream === 'ALL' && (
                            <Check className="w-3.5 h-3.5 text-[#155EEF] shrink-0" />
                          )}
                        </button>
                        {availableBrowseStreams.map((streamName) => {
                          const isSelected =
                            selectedBrowseStream.toLowerCase() === streamName.toLowerCase();
                          const count = unfilteredCourseGroups.filter(
                            (c) => (c.stream || '').trim().toLowerCase() === streamName.toLowerCase()
                          ).length;
                          return (
                            <button
                              key={streamName}
                              role="option"
                              aria-selected={isSelected}
                              type="button"
                              data-stream-option={streamName}
                              onClick={() => {
                                setSelectedBrowseStream(streamName);
                                closeDropdown();
                              }}
                              className={cn(
                                'w-full px-3 py-2 rounded-lg flex items-center gap-2 text-left text-[12.5px] transition-colors cursor-pointer',
                                isSelected
                                  ? 'bg-[#EFF6FF] dark:bg-blue-950/40 text-[#155EEF] dark:text-blue-400 font-semibold'
                                  : 'text-[#0B1F4B] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60 font-medium'
                              )}
                            >
                              <span className="flex-1 truncate">{streamName}</span>
                              <span className="text-[10.5px] text-slate-400 tabular-nums">
                                {count}
                              </span>
                              {isSelected && (
                                <Check className="w-3.5 h-3.5 text-[#155EEF] shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {openDropdown === 'medium' && (
                    <div
                      style={{ left: `${dropdownLeft}px` }}
                      onMouseEnter={cancelCloseDropdown}
                      onMouseLeave={scheduleCloseDropdown}
                      className="absolute top-full pt-1.5 z-30"
                    >
                      <div
                        role="listbox"
                        aria-label="Languages options"
                        aria-multiselectable="true"
                        data-medium-menu="true"
                        className="min-w-[215px] max-w-[calc(100vw-24px)] rounded-xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 shadow-[0_10px_28px_-8px_rgba(11,31,75,0.16)] overflow-hidden divide-y divide-slate-100 dark:divide-slate-800 p-1"
                      >
                        {availableBrowseMediums.map((lang) => {
                          const isChecked = selectedLanguages.some(
                            (l) => l.toLowerCase() === lang.toLowerCase()
                          );
                          return (
                            <button
                              key={lang}
                              role="option"
                              aria-selected={isChecked}
                              type="button"
                              data-medium-option={lang}
                              onClick={() => handleToggleLanguage(lang)}
                              className="w-full px-3.5 py-2.5 rounded-lg flex items-center justify-between gap-3 text-left text-[13px] text-[#0B1F4B] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
                            >
                              <span className={cn('truncate', isChecked ? 'font-semibold' : 'font-medium')}>
                                {lang}
                              </span>
                              <span
                                data-language-checkbox={isChecked ? 'checked' : 'unchecked'}
                                className={cn(
                                  'w-4 h-4 rounded-[4px] border flex items-center justify-center shrink-0 transition-colors',
                                  isChecked
                                    ? 'bg-[#0B1F4B] dark:bg-blue-600 border-[#0B1F4B] dark:border-blue-600 text-white'
                                    : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600'
                                )}
                              >
                                {isChecked && <Check className="w-3 h-3 stroke-[2.75]" />}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {openDropdown === 'course' &&
                    showStudyWorkspace &&
                    mediumFilteredUnfilteredCourses.length >= 1 && (
                    <div
                      style={{ left: `${dropdownLeft}px` }}
                      onMouseEnter={cancelCloseDropdown}
                      onMouseLeave={scheduleCloseDropdown}
                      className="absolute top-full pt-1.5 z-30"
                    >
                      <div
                        role="listbox"
                        aria-label="Course options"
                        data-course-menu="true"
                        className="min-w-[240px] max-w-[calc(100vw-24px)] rounded-xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 shadow-[0_8px_20px_-6px_rgba(11,31,75,0.12)] p-1"
                      >
                        {mediumFilteredUnfilteredCourses.map((course) => {
                          const isSelected = course.id === activeCourseGroup?.id;
                          return (
                            <button
                              key={course.id}
                              role="option"
                              aria-selected={isSelected}
                              type="button"
                              data-course-option={course.name}
                              onClick={() => handleSelectCourseFromDropdown(course)}
                              className={cn(
                                'w-full px-3 py-2 rounded-lg flex items-center gap-2 text-left text-[12.5px] transition-colors cursor-pointer',
                                isSelected
                                  ? 'bg-[#EFF6FF] dark:bg-blue-950/40 text-[#155EEF] dark:text-blue-400 font-semibold'
                                  : 'text-[#0B1F4B] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60 font-medium'
                              )}
                            >
                              <div className="flex-1 min-w-0">
                                <div className="truncate">{course.name}</div>
                                <div className="text-[10.5px] text-slate-400 font-medium tabular-nums">
                                  {course.academicYear} · {course.medium} · {course.subjects.length}{' '}
                                  {course.subjects.length === 1 ? 'Subject' : 'Subjects'}
                                </div>
                              </div>
                              {isSelected && (
                                <Check className="w-3.5 h-3.5 text-[#155EEF] shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {openDropdown === 'subject' && showStudyWorkspace && activeSubjectGroup && (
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
                        className="min-w-[205px] max-w-[calc(100vw-24px)] rounded-xl bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 shadow-[0_8px_20px_-6px_rgba(11,31,75,0.12)] p-1"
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
                              {isPremium && (
                                <span
                                  className={cn(
                                    'text-[10.5px] font-semibold tabular-nums shrink-0',
                                    subj.isPurchased || activeCourseGroup?.isPurchased
                                      ? 'text-emerald-600'
                                      : 'text-slate-400'
                                  )}
                                >
                                  {subj.isPurchased || activeCourseGroup?.isPurchased
                                    ? 'Owned'
                                    : (subj.price > 0 ? subj.price : activeCourseGroup?.price ?? 0) > 0
                                      ? `₹${(subj.price > 0 ? subj.price : activeCourseGroup?.price ?? 0).toLocaleString('en-IN')}`
                                      : 'Free'}
                                </span>
                              )}
                              {isSelected && (
                                <Check className="w-3.5 h-3.5 text-[#155EEF] shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {openDropdown === 'part' &&
                    showStudyWorkspace &&
                    activeSubjectGroup &&
                    activeSubjectGroup.hasParts &&
                    activeSubjectGroup.parts.length > 0 && (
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
                                {isSelected && (
                                  <Check className="w-3.5 h-3.5 text-[#155EEF] shrink-0" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                </div>
              )}
            </div>

            {/* ── 3. STEP 1: COURSE & SUBJECT BROWSER OR STEP 2: STUDY WORKSPACE ── */}
            {!showStudyWorkspace ? (
              <section
                data-course-browser="true"
                aria-label={isAllClassesSelected ? 'All Courses across all classes' : `Courses in ${activeClassTab}`}
                className="space-y-3.5 sm:space-y-4 pt-1 sm:pt-2"
              >
                {!isAllClassesSelected && (
                  <div className="px-0.5 pb-1">
                    {renderCourseSectionHeading(
                      `Explore ${activeClassTab} Courses`,
                      `${activeClassTab} Courses`
                    )}
                  </div>
                )}

                {browseCourses.length > 0 ? (
                  isAllClassesSelected ? (
                    <div
                      data-course-browser-grid="true"
                      className="space-y-6 sm:space-y-7"
                    >
                      {browseCoursesByClass.map(({ className: clsName, courses: clsCourses }) => (
                        <div
                          key={clsName}
                          data-all-class-section={clsName}
                          className="space-y-3.5 sm:space-y-4"
                        >
                          <div className="flex items-center justify-between gap-3 px-0.5 pb-1">
                            {renderCourseSectionHeading(
                              `Explore ${clsName} Courses`,
                              `${clsName} Courses`
                            )}
                            <button
                              type="button"
                              onClick={() => handleSelectClass(clsName)}
                              className="group text-[12px] sm:text-[12.5px] font-semibold text-[#155EEF] hover:text-[#0B46C6] hover:underline inline-flex items-center gap-0.5 cursor-pointer shrink-0 transition-colors"
                            >
                              <span>View Class</span>
                              <ChevronRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                            </button>
                          </div>

                          {renderResponsiveCourseStrip(clsCourses, clsName, {
                            'data-all-class-scroll': clsName,
                          })}
                        </div>
                      ))}
                    </div>
                  ) : (
                    renderResponsiveCourseStrip(browseCourses, activeClassTab, {
                      'data-course-browser-grid': 'true',
                    })
                  )
                ) : (
                  <div className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-[14px] shadow-[0_1px_2px_rgba(11,31,75,0.03),0_6px_16px_-10px_rgba(11,31,75,0.08)] py-10 px-6 text-center max-w-md mx-auto">
                    <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#155EEF] flex items-center justify-center mx-auto mb-3">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <h2 className="text-[15px] font-bold text-[#0B1F4B] dark:text-white">
                      {searchQuery
                        ? isAllClassesSelected
                          ? 'No matching courses found'
                          : `No matching courses in ${activeClassTab}`
                        : hasActiveBrowseFilters
                          ? isAllClassesSelected
                            ? 'No courses match selected filters'
                            : `No courses match selected filters in ${activeClassTab}`
                          : isAllClassesSelected
                            ? isPremium
                              ? 'No premium courses added yet'
                              : 'No free courses added yet'
                            : `No courses added to ${activeClassTab} yet`}
                    </h2>
                    <p className="text-[12px] text-slate-500 mt-1">
                      {searchQuery || hasActiveBrowseFilters
                        ? 'Try clearing your search or changing course/medium filters.'
                        : 'Courses created in Admin will appear here.'}
                    </p>
                    {(searchQuery || hasActiveBrowseFilters) && (
                      <div className="mt-4 flex items-center justify-center gap-2">
                        {searchQuery && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSearchQuery('')}
                            className="text-xs font-bold rounded-lg"
                          >
                            Clear Search
                          </Button>
                        )}
                        {hasActiveBrowseFilters && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={resetBrowseFilters}
                            className="text-xs font-bold rounded-lg"
                          >
                            Show All Courses
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </section>
            ) : subjectGroups.length > 0 && activeSubjectGroup ? (
              activePartGroup && activePartGroup.chapters.length > 0 && activeChapterGroup ? (
                <div
                  ref={workspaceCardRef}
                  data-workspace-card="true"
                  className="bg-white dark:bg-slate-900 border border-[#DCE4F0] dark:border-slate-800 rounded-2xl p-2.5 sm:p-3.5 shadow-[0_14px_36px_-14px_rgba(11,31,75,0.10),0_2px_6px_-1px_rgba(11,31,75,0.04)]"
                >
                  {renderWorkspaceHeader({
                    desktopTitle: `${activeClassTab} · ${activeSubjectGroup.name}`,
                    chapterCountText: `${activePartGroup.chapters.length} ${
                      activePartGroup.chapters.length === 1 ? 'Chapter' : 'Chapters'
                    }`,
                  })}
                  {renderStudySubjectTabs()}

                  {/* Two-Column Split: Video Player (Sticky Mobile) + Chapter Playlist */}
                  <div className="flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_344px] gap-0 lg:gap-3.5 items-stretch">
                    <div
                      ref={videoColumnRef}
                      data-video-column="true"
                      className="min-w-0 free-courses-mobile-sticky z-20 -mx-2.5 mt-0 px-2.5 pt-2.5 pb-2.5 sm:-mx-3.5 sm:mt-0 sm:px-3.5 sm:pt-3.5 sm:pb-3.5 bg-white dark:bg-slate-900 border-b border-[#E8EEF5] dark:border-slate-800 shadow-[0_3px_10px_-8px_rgba(11,31,75,0.12)] lg:static lg:m-0 lg:p-0 lg:w-full lg:bg-transparent lg:border-b-0 lg:rounded-none lg:shadow-none rounded-t-none"
                    >
                      {activeVideo ? (
                        isPremium && activeVideo.isLocked ? (
                          <div
                            data-locked-video-panel="true"
                            className="relative w-full aspect-video rounded-xl overflow-hidden bg-gradient-to-br from-[#06112C] via-[#0B1E4B] to-[#132F6E] border border-[#1E3A8A]/50 flex flex-col items-center justify-center text-center px-3.5 py-2.5 sm:px-6 sm:py-5 select-none"
                          >
                            <div
                              aria-hidden="true"
                              className="absolute inset-0 bg-[radial-gradient(circle,_rgba(251,191,36,0.09)_1px,_transparent_1px)] [background-size:18px_18px] opacity-30 pointer-events-none"
                            />
                            <div
                              aria-hidden="true"
                              className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(251,191,36,0.10)_0%,_rgba(37,99,235,0.08)_40%,_transparent_72%)] pointer-events-none"
                            />

                            <div className="relative z-10 w-full max-w-[290px] sm:max-w-[390px] rounded-xl sm:rounded-2xl bg-white/[0.045] backdrop-blur-md border border-white/[0.11] shadow-[0_18px_40px_-14px_rgba(0,0,0,0.55)] px-3.5 py-2.5 sm:px-6 sm:py-5 flex flex-col items-center">
                              <div className="w-7 h-7 sm:w-10 sm:h-10 rounded-full bg-amber-400/15 border border-amber-300/35 shadow-[0_0_20px_rgba(251,191,36,0.22)] flex items-center justify-center mb-1.5 sm:mb-2.5">
                                <Lock className="w-3.5 h-3.5 sm:w-[18px] sm:h-[18px] text-amber-300" />
                              </div>

                              <span className="text-[9px] sm:text-[10px] font-semibold tracking-[0.08em] uppercase text-amber-300/90 max-w-full truncate">
                                {splitChapterLabel(activeChapterGroup.name).prefix || activeChapterGroup.name} · Locked Lesson
                              </span>

                              <h2 className="text-[12.5px] sm:text-[16px] font-bold tracking-[-0.01em] text-white leading-snug line-clamp-1 sm:line-clamp-2 mt-0.5 sm:mt-1 max-w-full">
                                {activeVideo.title}
                              </h2>

                              <p className="hidden sm:block text-[11.5px] text-slate-300/85 mt-1 leading-relaxed max-w-xs">
                                Unlock {activeClassTab}{' '}
                                {activeCourseGroup?.name || activeSubjectGroup.name} to access all
                                lessons.
                              </p>

                              <div className="flex items-center justify-center gap-2 mt-2 sm:mt-3.5">
                                <button
                                  type="button"
                                  data-locked-buy-btn="true"
                                  disabled={
                                    processingSubjectId ===
                                    (activeSubjectGroup.id || activeCourseGroup?.id || '')
                                  }
                                  onClick={() => handleBuySubject(activeSubjectGroup)}
                                  className="h-7 sm:h-9 px-3 sm:px-4 rounded-lg bg-gradient-to-b from-amber-300 to-amber-400 hover:from-amber-200 hover:to-amber-300 text-[#0B1F4B] text-[10.5px] sm:text-[12px] font-extrabold inline-flex items-center gap-1.5 shadow-[0_6px_18px_-4px_rgba(251,191,36,0.45)] transition-all cursor-pointer disabled:opacity-60 shrink-0"
                                >
                                  {processingSubjectId ===
                                  (activeSubjectGroup.id || activeCourseGroup?.id || '') ? (
                                    <Loader2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 animate-spin" />
                                  ) : (
                                    <Crown className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                                  )}
                                  <span>
                                    Buy Now · ₹{activeDisplayPrice.toLocaleString('en-IN')}
                                  </span>
                                </button>

                                {firstFreeSample && (
                                  <button
                                    type="button"
                                    data-watch-free-sample-btn="true"
                                    onClick={() => {
                                      if (firstFreeSample.partName && activeSubjectGroup.hasParts) {
                                        setSelectedPart(firstFreeSample.partName);
                                      }
                                      handleSelectVideo(firstFreeSample.video);
                                    }}
                                    className="h-7 sm:h-9 px-2.5 sm:px-3.5 rounded-lg bg-white/[0.08] hover:bg-white/[0.15] text-white border border-white/15 text-[10.5px] sm:text-[11.5px] font-semibold inline-flex items-center gap-1.5 backdrop-blur-xs transition-all cursor-pointer shrink-0"
                                  >
                                    <Play className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-current" />
                                    <span>Watch Sample</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        ) : (
                          <>
                            <InlineVideoPlayer
                              video={activeVideo}
                              isMountedViewport={true}
                              shouldAutoplay={shouldAutoplay}
                              onStartPlay={() => setShouldAutoplay(true)}
                            />
                            <div
                              data-now-playing="true"
                              className="mt-2 px-0.5 flex items-center justify-between gap-2 text-[11.5px] sm:text-[12px] min-w-0"
                            >
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span className="inline-flex items-center gap-1 px-1.5 py-[2px] rounded bg-[#EFF6FF] dark:bg-blue-950/50 text-[#155EEF] dark:text-blue-400 text-[10px] font-bold uppercase tracking-wider shrink-0">
                                  <Play className="w-2.5 h-2.5 fill-current" />
                                  <span>Playing</span>
                                </span>
                                <span className="font-semibold text-[#0B1F4B] dark:text-slate-100 truncate">
                                  {activeVideo.title}
                                </span>
                              </div>
                              <span className="hidden sm:inline text-[11px] font-medium text-slate-400 dark:text-slate-500 shrink-0 truncate max-w-[180px]">
                                {splitChapterLabel(activeChapterGroup.name).prefix || activeChapterGroup.name}
                              </span>
                            </div>
                          </>
                        )
                      ) : (
                        renderEmptyVideoPanel(
                          `${splitChapterLabel(activeChapterGroup.name).prefix || activeChapterGroup.name} · Coming Soon`,
                          'Videos Coming Soon',
                          'Lessons for this chapter will be available shortly.',
                          isPremium && firstFreeSample ? (
                            <div className="mt-2 sm:mt-3.5">
                              <button
                                type="button"
                                data-watch-free-sample-btn="true"
                                onClick={() => {
                                  if (firstFreeSample.partName && activeSubjectGroup.hasParts) {
                                    setSelectedPart(firstFreeSample.partName);
                                  }
                                  handleSelectVideo(firstFreeSample.video);
                                }}
                                className="h-7 sm:h-8 px-3 sm:px-3.5 rounded-lg bg-white/[0.08] hover:bg-white/[0.15] text-white border border-white/15 text-[10.5px] sm:text-[11.5px] font-semibold inline-flex items-center gap-1.5 backdrop-blur-xs transition-all cursor-pointer shrink-0"
                              >
                                <Play className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-current" />
                                <span>Watch Sample</span>
                              </button>
                            </div>
                          ) : undefined
                        )
                      )}
                    </div>

                    {/* Unified Chapters & Topics Container */}
                    <div className="w-full lg:relative lg:min-h-0">
                      {/* Mobile-only curriculum section framing */}
                      <div className="lg:hidden flex items-center justify-between px-0.5 pt-3 pb-2">
                        <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-slate-400">
                          Course Curriculum
                        </span>
                        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                          {activePartGroup.chapters.length}{' '}
                          {activePartGroup.chapters.length === 1 ? 'Chapter' : 'Chapters'}
                        </span>
                      </div>

                      <div
                        ref={chaptersContainerRef}
                        data-desktop-chapters="true"
                        className="w-full space-y-2 lg:space-y-0 lg:rounded-xl lg:bg-[#F8FAFC] dark:lg:bg-slate-800/35 lg:border lg:border-[#E2E8F0]/90 dark:lg:border-slate-800/80 lg:divide-y lg:divide-[#E8EEF5]/90 dark:lg:divide-slate-800/75 lg:overflow-x-hidden lg:overflow-y-auto lg:absolute lg:inset-x-0 lg:top-0 lg:max-h-full no-scrollbar"
                      >
                        {activePartGroup.chapters.map((chapter, chapIdx) => {
                          const isActiveChap = chapter.name === activeChapterGroup.name;
                          const { prefix, title } = splitChapterLabel(chapter.name);
                          const kicker = prefix || `Chapter ${chapIdx + 1}`;
                          const chapNumLabel = String(chapIdx + 1).padStart(2, '0');
                          const lessonCount = chapter.videos.length;
                          const freeDemoCount = isPremium && !isSubjectUnlocked
                            ? chapter.videos.filter((v) => !v.isLocked).length
                            : 0;

                          return (
                            <div
                              key={chapter.name}
                              className={cn(
                                'overflow-hidden transition-colors duration-150 rounded-xl border lg:rounded-none lg:border-0',
                                isActiveChap
                                  ? 'bg-white dark:bg-slate-900 border-[#CBD5E1]/95 dark:border-slate-700 shadow-[0_6px_18px_-10px_rgba(11,31,75,0.14)] lg:shadow-none'
                                  : 'bg-[#F8FAFC]/90 dark:bg-slate-800/40 border-[#E6ECF5] dark:border-slate-800/80 lg:bg-transparent'
                              )}
                            >
                              <button
                                type="button"
                                data-chapter-btn="true"
                                aria-expanded={isActiveChap}
                                onClick={(e) => handleSelectChapter(chapter.name, e.currentTarget)}
                                className={cn(
                                  'w-full px-3 py-2.5 sm:px-3.5 sm:py-3 flex items-center justify-between gap-2.5 sm:gap-3 text-left transition-colors duration-150 cursor-pointer',
                                  isActiveChap
                                    ? 'bg-white dark:bg-slate-900/80'
                                    : 'bg-transparent hover:bg-white/70 dark:hover:bg-slate-800/55 lg:hover:bg-slate-900/[0.025]'
                                )}
                              >
                                <div className="flex items-start gap-2.5 sm:gap-3 min-w-0 flex-1">
                                  <span
                                    aria-hidden="true"
                                    className={cn(
                                      'w-7 h-7 sm:w-[30px] sm:h-[30px] rounded-lg flex items-center justify-center text-[11px] font-bold tabular-nums shrink-0 mt-0.5 transition-colors duration-150',
                                      isActiveChap
                                        ? isPremium
                                          ? 'bg-gradient-to-br from-[#0B1F4B] to-[#16367D] text-amber-300 shadow-[0_2px_6px_-1px_rgba(11,31,75,0.28)]'
                                          : 'bg-[#0B1F4B] dark:bg-blue-600 text-white shadow-[0_2px_6px_-1px_rgba(11,31,75,0.22)]'
                                        : 'bg-white dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 text-slate-500 dark:text-slate-400'
                                    )}
                                  >
                                    {chapNumLabel}
                                  </span>

                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      <span
                                        data-chapter-kicker="true"
                                        className="text-[10.5px] font-semibold uppercase tracking-[0.04em] leading-none text-[#64748B] dark:text-slate-400"
                                      >
                                        {kicker}
                                      </span>
                                      <span
                                        aria-hidden="true"
                                        className="text-[10px] leading-none text-slate-300 dark:text-slate-600"
                                      >
                                        •
                                      </span>
                                      <span className="text-[10.5px] font-medium leading-none text-slate-400 dark:text-slate-500 tabular-nums">
                                        {lessonCount > 0
                                          ? `${lessonCount} ${lessonCount === 1 ? 'Lesson' : 'Lessons'}`
                                          : 'Upcoming'}
                                      </span>
                                    </div>
                                    {title.toLowerCase() !== kicker.toLowerCase() && (
                                      <span
                                        data-chapter-title="true"
                                        className={cn(
                                          'block text-[13px] sm:text-[13.5px] leading-[1.38] break-words mt-1',
                                          isActiveChap
                                            ? 'font-bold text-[#0B1F4B] dark:text-white tracking-[-0.01em]'
                                            : 'font-semibold text-[#1E293B] dark:text-slate-200'
                                        )}
                                      >
                                        {title}
                                      </span>
                                    )}
                                  </div>
                                </div>

                                <div className="flex items-center justify-center gap-2 shrink-0">
                                  {freeDemoCount > 0 && (
                                    <span className="px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/45 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 text-[9.5px] font-bold uppercase tracking-wide">
                                      {freeDemoCount} Free
                                    </span>
                                  )}
                                  <span
                                    className={cn(
                                      'w-6 h-6 rounded-full flex items-center justify-center transition-colors lg:w-auto lg:h-auto lg:bg-transparent',
                                      isActiveChap
                                        ? 'bg-slate-100 dark:bg-slate-800'
                                        : 'bg-slate-200/55 dark:bg-slate-800/70'
                                    )}
                                  >
                                    <ChevronDown
                                      className={cn(
                                        'w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-200',
                                        isActiveChap
                                          ? 'rotate-180 text-slate-600 dark:text-slate-300'
                                          : 'text-slate-400 dark:text-slate-500'
                                      )}
                                    />
                                  </span>
                                </div>
                              </button>

                              {isActiveChap && (
                                chapter.videos.length > 0 ? (
                                  <div
                                    data-chapter-playlist="true"
                                    className="bg-white dark:bg-slate-900/55 border-t border-[#EDF1F7] dark:border-slate-800/75 p-1.5 sm:p-2 space-y-1"
                                  >
                                    {chapter.videos.map((video, idx) => {
                                      const isActiveVid = video.id === activeVideo?.id;
                                      const lockedTopic = Boolean(isPremium && video.isLocked);
                                      const showFreeBadge =
                                        Boolean(isPremium && !isSubjectUnlocked && !lockedTopic);

                                      return (
                                        <button
                                          key={video.id}
                                          type="button"
                                          data-topic-row={lockedTopic ? 'locked' : 'unlocked'}
                                          onClick={() => handleSelectVideo(video)}
                                          className={cn(
                                            'group w-full text-left flex items-center gap-2.5 pl-3 pr-2.5 py-2 rounded-lg transition-colors duration-150 cursor-pointer min-h-[40px] relative',
                                            isActiveVid
                                              ? lockedTopic
                                                ? 'bg-amber-50/85 dark:bg-amber-950/30 ring-1 ring-amber-200/80 dark:ring-amber-800/50'
                                                : 'bg-[#EFF6FF] dark:bg-blue-950/40 ring-1 ring-[#BFDBFE]/75 dark:ring-blue-800/50'
                                              : 'bg-transparent hover:bg-slate-50 dark:hover:bg-slate-800/45'
                                          )}
                                        >
                                          {isActiveVid && (
                                            <span
                                              aria-hidden="true"
                                              className={cn(
                                                'absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full',
                                                lockedTopic ? 'bg-amber-500' : 'bg-[#155EEF]'
                                              )}
                                            />
                                          )}

                                          <TopicMiniThumbnail
                                            thumbnailUrl={video.thumbnailUrl}
                                            isLocked={lockedTopic}
                                            isActive={isActiveVid}
                                          />

                                          <div className="min-w-0 flex-1">
                                            <span
                                              className={cn(
                                                'block text-[12.5px] sm:text-[13px] leading-[1.38] break-words transition-colors',
                                                lockedTopic
                                                  ? isActiveVid
                                                    ? 'font-semibold text-amber-900 dark:text-amber-300'
                                                    : 'font-medium text-slate-600 dark:text-slate-300 group-hover:text-slate-900'
                                                  : isActiveVid
                                                    ? 'font-semibold text-[#155EEF] dark:text-blue-400'
                                                    : 'font-medium text-slate-700 dark:text-slate-300 group-hover:text-[#0B1F4B] dark:group-hover:text-white'
                                              )}
                                            >
                                              {idx + 1}. {video.title}
                                            </span>
                                          </div>

                                          {showFreeBadge && (
                                            <span
                                              data-topic-free-badge="true"
                                              className="px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/45 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 text-[9px] font-bold uppercase tracking-wider shrink-0"
                                            >
                                              FREE
                                            </span>
                                          )}
                                          {lockedTopic && (
                                            <Lock className="w-3 h-3 text-slate-400 shrink-0" />
                                          )}
                                        </button>
                                      );
                                    })}
                                  </div>
                                ) : (
                                  <div
                                    data-chapter-playlist="true"
                                    className="bg-white dark:bg-slate-900/55 border-t border-[#EDF1F7] dark:border-slate-800/75 p-1.5 sm:p-2"
                                  >
                                    <div
                                      data-chapter-empty="true"
                                      className="relative pl-3 pr-2.5 py-2 min-h-[40px] rounded-lg flex items-center gap-2.5 bg-slate-100/80 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/50"
                                    >
                                      <span
                                        aria-hidden="true"
                                        className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-slate-400 dark:bg-slate-500"
                                      />
                                      <TopicMiniThumbnail
                                        isLocked={false}
                                        isActive={false}
                                        isComingSoon={true}
                                        isPremiumTone={isPremium}
                                      />
                                      <span className="text-[12px] sm:text-[12.5px] font-semibold text-slate-600 dark:text-slate-300">
                                        Videos Coming Soon
                                      </span>
                                      <Clock
                                        aria-hidden="true"
                                        className="w-3.5 h-3.5 text-slate-400/85 shrink-0 ml-auto"
                                      />
                                    </div>
                                  </div>
                                )
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  ref={workspaceCardRef}
                  data-workspace-card="true"
                  className="bg-white dark:bg-slate-900 border border-[#DCE4F0] dark:border-slate-800 rounded-2xl p-2.5 sm:p-3.5 shadow-[0_14px_36px_-14px_rgba(11,31,75,0.10),0_2px_6px_-1px_rgba(11,31,75,0.04)]"
                >
                  {renderWorkspaceHeader({
                    desktopTitle: `${activeClassTab} · ${activeSubjectGroup.name}`,
                    chapterCountText: '0 Chapters',
                  })}
                  {renderStudySubjectTabs()}
                  <div className="py-8 text-center space-y-3">
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {activeSubjectGroup.hasParts && activePartGroup
                        ? `No chapters added to ${activePartGroup.name} yet.`
                        : `No chapters added to ${activeSubjectGroup.name} yet.`}
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleBackToCourses}
                      className="text-xs font-bold rounded-[5px]"
                    >
                      ← Back to All Courses
                    </Button>
                  </div>
                </div>
              )
            ) : activeCourseGroup && !searchQuery ? (
              <div
                ref={workspaceCardRef}
                data-workspace-card="true"
                data-empty-course-workspace="true"
                className="bg-white dark:bg-slate-900 border border-[#DCE4F0] dark:border-slate-800 rounded-2xl p-2.5 sm:p-3.5 shadow-[0_14px_36px_-14px_rgba(11,31,75,0.10),0_2px_6px_-1px_rgba(11,31,75,0.04)]"
              >
                {renderWorkspaceHeader({
                  desktopTitle: `${activeClassTab} · ${activeCourseGroup.name}`,
                  chapterCountText: '0 Chapters',
                })}

                {/* Two-Column Split: Empty Video Player (Left) + Empty Curriculum Sidebar (Right) */}
                <div className="flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_344px] gap-0 lg:gap-3.5 items-stretch">
                  <div
                    ref={videoColumnRef}
                    data-video-column="true"
                    className="min-w-0 free-courses-mobile-sticky z-20 -mx-2.5 mt-0 px-2.5 pt-2.5 pb-2.5 sm:-mx-3.5 sm:mt-0 sm:px-3.5 sm:pt-3.5 sm:pb-3.5 bg-white dark:bg-slate-900 border-b border-[#E8EEF5] dark:border-slate-800 shadow-[0_3px_10px_-8px_rgba(11,31,75,0.12)] lg:static lg:m-0 lg:p-0 lg:w-full lg:bg-transparent lg:border-b-0 lg:rounded-none lg:shadow-none rounded-t-none"
                  >
                    {renderEmptyVideoPanel(
                      `${activeCourseGroup.name} · Coming Soon`,
                      'Video Lessons Coming Soon',
                      'Video lessons will appear here once subjects and chapters are added.'
                    )}
                  </div>

                  <div className="w-full lg:relative lg:min-h-0">
                    {/* Mobile-only curriculum section framing */}
                    <div className="lg:hidden flex items-center justify-between px-0.5 pt-3 pb-2">
                      <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-slate-400">
                        Course Curriculum
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                        0 Chapters
                      </span>
                    </div>

                    <div
                      data-desktop-chapters="true"
                      className="w-full rounded-xl bg-[#F8FAFC] dark:bg-slate-800/35 border border-[#E2E8F0]/90 dark:border-slate-800/80 lg:overflow-x-hidden lg:overflow-y-auto lg:absolute lg:inset-x-0 lg:top-0 lg:h-full no-scrollbar flex flex-col items-center justify-center text-center px-5 py-8 lg:py-6"
                    >
                      <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] dark:bg-blue-950/50 border border-[#DBEAFE] dark:border-blue-800/50 text-[#155EEF] dark:text-blue-400 flex items-center justify-center mb-2.5">
                        <BookOpen className="w-5 h-5" />
                      </div>
                      <p className="text-[13px] sm:text-[13.5px] font-bold text-[#0B1F4B] dark:text-white leading-snug">
                        No subjects or chapters yet
                      </p>
                      <p className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-1 max-w-[240px] leading-relaxed">
                        Subjects and chapters for {activeCourseGroup.name} will appear here once added.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl py-10 px-6 text-center max-w-md mx-auto">
                <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#155EEF] flex items-center justify-center mx-auto mb-3">
                  <BookOpen className="w-5 h-5" />
                </div>
                <h2 className="text-[15px] font-bold text-[#0B1F4B] dark:text-white">
                  {searchQuery
                    ? `No matching videos in ${activeClassTab}`
                    : selectedLanguages.length > 0 && !activeCourseGroup
                      ? `No ${selectedLanguages.join(' / ')} courses in ${activeClassTab} yet`
                      : activeCourseGroup
                        ? `No subjects added to ${activeCourseGroup.name} yet`
                        : `No subjects added to ${activeClassTab} yet`}
                </h2>
                <p className="text-[12px] text-slate-500 mt-1">
                  {searchQuery
                    ? 'Try clearing your search or checking another class.'
                    : selectedLanguages.length > 0 && !activeCourseGroup
                      ? 'Switch the language filter above or return to view all courses.'
                      : 'Subjects and chapters created in Admin will appear here.'}
                </p>
                <div className="mt-4 flex items-center justify-center gap-2">
                  {searchQuery && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSearchQuery('')}
                      className="text-xs font-bold rounded-lg"
                    >
                      Clear Search
                    </Button>
                  )}
                  {selectedLanguages.length > 0 && !activeCourseGroup && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => applyLanguagesSelection([])}
                      data-show-all-mediums="true"
                      className="text-xs font-bold rounded-lg"
                    >
                      Show All Languages
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleBackToCourses}
                    data-back-to-courses="true"
                    className="text-xs font-bold rounded-lg"
                  >
                    ← Back to Courses
                  </Button>
                </div>
              </div>
            )}

            {/* ── 4. OTHER COURSES IN ACTIVE CLASS (Shown in Study Mode when multiple courses exist) ── */}
            {showStudyWorkspace && carouselCourses.length > 1 && (
              <section
                data-more-courses-strip="true"
                aria-label={`Other Courses in ${activeClassTab}`}
                className="pt-2 sm:pt-3 space-y-3.5 sm:space-y-4"
              >
                <div className="px-0.5 pb-1">
                  {renderCourseSectionHeading(
                    `Other Courses in ${activeClassTab}`,
                    `Courses in ${activeClassTab}`
                  )}
                </div>

                <div className="relative min-w-0 -mx-3.5 md:mx-0">
                  <div
                    data-more-courses-scroll="true"
                    className="flex flex-row gap-3.5 md:gap-5 overflow-x-auto snap-x snap-mandatory no-scrollbar px-3.5 scroll-px-3.5 md:px-0 md:scroll-px-0 pt-0.5 pb-2.5 -mb-1.5 md:pb-2 md:-mb-1 flex-nowrap"
                  >
                    {carouselCourses.map((course) => (
                      <div
                        key={`${course.className || activeClassTab}::strip::${course.id}`}
                        className="w-[min(308px,78vw)] md:w-[calc((100%-20px)/2)] lg:w-[calc((100%-40px)/3)] shrink-0 snap-start h-full"
                      >
                        {renderCourseCard(course)}
                      </div>
                    ))}
                  </div>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none md:hidden absolute inset-y-0 right-0 w-7 bg-gradient-to-l from-[#F7F9FC] via-[#F7F9FC]/60 to-transparent dark:from-slate-950 dark:via-slate-950/60"
                  />
                </div>
              </section>
            )}
          </>
        )}
      </div>

      <CourseSampleModal
        open={Boolean(sampleModalCourse)}
        onOpenChange={(open) => {
          if (!open) setSampleModalCourse(null);
        }}
        className={sampleModalCourse?.className || activeClassTab}
        course={sampleModalCourse}
        sampleVideos={getCourseSampleVideos(sampleModalCourse)}
        isPremium={isPremium}
        isUnlocked={
          !isPremium ||
          Boolean(sampleModalCourse?.isPurchased) ||
          (sampleModalCourse?.price ?? 0) <= 0
        }
        processingBuy={
          Boolean(sampleModalCourse?.id) && processingSubjectId === sampleModalCourse?.id
        }
        detailsHref={
          sampleModalCourse
            ? sampleModalCourse.className &&
              sampleModalCourse.className !== (isPremium ? 'Premium Course' : 'Free Course')
              ? `${isPremium ? '/premium-courses' : '/free-courses'}/course/${encodeURIComponent(
                  sampleModalCourse.id
                )}?class=${encodeURIComponent(sampleModalCourse.className)}`
              : `${isPremium ? '/premium-courses' : '/free-courses'}/course/${encodeURIComponent(
                  sampleModalCourse.id
                )}`
            : undefined
        }
        onBuyCourse={() => {
          if (!sampleModalCourse) return;
          const target = sampleModalCourse;
          setSampleModalCourse(null);
          handleBuyBrowseCourse(target);
        }}
        onOpenFullCourse={() => {
          if (!sampleModalCourse) return;
          handleSelectCourseAndSubject(sampleModalCourse);
        }}
      />
    </div>
  );
}
