'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Atom,
  BookOpen,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  GraduationCap,
  Layers,
  MapPin,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Stethoscope,
  Users,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import {
  formatStreamOptionLabel,
  STUDIO_FOUNDATION_CLASSES,
  STUDIO_PRE_FOUNDATION_CLASSES,
  STUDIO_SESSIONS,
  type ClassroomProgramPageKey,
  type ProgramPageConfig,
  type StreamOption,
} from './program-catalog';
import {
  getActiveCatalogBranches,
  resolveCatalogClassesForProgram,
  resolveCatalogProgramConfig,
  resolveCatalogStreamGroupsForClass,
  type CourseOfferingsCatalog,
} from '@/lib/course-offerings-config';
import { useCourseOfferingsCatalog } from '@/hooks/use-course-offerings';

export * from './program-catalog';

function JeeAtomHeroIcon({ className }: { className?: string }) {
  return (
    <div
      data-jee-atom-icon="true"
      className={cn(
        'relative flex items-center justify-center shrink-0 select-none pointer-events-none',
        className ?? 'w-[168px] h-[168px] md:w-[196px] md:h-[196px] lg:w-[216px] lg:h-[216px]'
      )}
    >
      {/* Subtle ambient navy-blue halo behind the atom */}
      <div
        aria-hidden="true"
        className="absolute inset-3 rounded-full blur-xl"
        style={{
          background:
            'radial-gradient(circle, rgba(96,165,250,0.22) 0%, rgba(37,99,235,0.08) 50%, transparent 76%)',
        }}
      />
      <svg
        viewBox="0 0 220 200"
        fill="none"
        aria-hidden="true"
        className="relative w-full h-full drop-shadow-[0_0_12px_rgba(96,165,250,0.18)]"
      >
        <defs>
          <linearGradient id="jeeOrbitGrad" x1="0" y1="0" x2="220" y2="200" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.92" />
            <stop offset="50%" stopColor="#93C5FD" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#60A5FA" stopOpacity="0.88" />
          </linearGradient>
          <radialGradient id="jeeNucleusGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FCD34D" stopOpacity="0.55" />
            <stop offset="60%" stopColor="#F59E0B" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="jeeNucleusCore" cx="38%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="55%" stopColor="#FCD34D" />
            <stop offset="100%" stopColor="#F59E0B" />
          </radialGradient>
        </defs>

        {/* Subtle circular outer guide frame */}
        <circle
          cx="110"
          cy="100"
          r="84"
          stroke="#93C5FD"
          strokeOpacity="0.16"
          strokeWidth="1"
          strokeDasharray="3 5"
        />

        {/* Orbit 1 (-30°) + electron */}
        <g transform="rotate(-30 110 100)">
          <ellipse
            cx="110"
            cy="100"
            rx="70"
            ry="26"
            stroke="url(#jeeOrbitGrad)"
            strokeWidth="2.1"
          />
          <circle cx="172" cy="88" r="5" fill="#93C5FD" fillOpacity="0.28" />
          <circle cx="172" cy="88" r="2.8" fill="#E0F2FE" />
        </g>

        {/* Orbit 2 (+30°) + electron */}
        <g transform="rotate(30 110 100)">
          <ellipse
            cx="110"
            cy="100"
            rx="70"
            ry="26"
            stroke="url(#jeeOrbitGrad)"
            strokeWidth="2.1"
          />
          <circle cx="48" cy="112" r="5" fill="#60A5FA" fillOpacity="0.3" />
          <circle cx="48" cy="112" r="2.8" fill="#BAE6FD" />
        </g>

        {/* Orbit 3 (90°) + gold electron */}
        <g transform="rotate(90 110 100)">
          <ellipse
            cx="110"
            cy="100"
            rx="70"
            ry="26"
            stroke="url(#jeeOrbitGrad)"
            strokeWidth="2.1"
          />
          <circle cx="40" cy="100" r="6" fill="#FCD34D" fillOpacity="0.28" />
          <circle cx="40" cy="100" r="3" fill="#FDE047" />
        </g>

        {/* Warm glowing gold nucleus (matches 2027-2028 accent) */}
        <circle cx="110" cy="100" r="22" fill="url(#jeeNucleusGlow)" />
        <circle cx="110" cy="100" r="9.5" fill="url(#jeeNucleusCore)" />
        <circle cx="107" cy="97" r="2.5" fill="#FFFFFF" fillOpacity="0.72" />
      </svg>
    </div>
  );
}

function StudioBoardIllustration() {
  return (
    <svg
      viewBox="0 0 264 172"
      fill="none"
      aria-hidden="true"
      className="w-[185px] md:w-[220px] lg:w-[248px] h-auto shrink-0 select-none"
    >
      {/* Subtle grounded shadow */}
      <ellipse cx="132" cy="156" rx="92" ry="7" fill="#040B1C" opacity="0.28" />

      {/* Back depth card (centered, understated) */}
      <rect
        x="36"
        y="12"
        width="192"
        height="122"
        rx="13"
        fill="#FFFFFF"
        fillOpacity="0.04"
        stroke="#93C5FD"
        strokeOpacity="0.16"
        strokeWidth="1"
      />

      {/* Main balanced glass board card */}
      <rect
        x="24"
        y="22"
        width="216"
        height="124"
        rx="14"
        fill="url(#studioBoardSurface)"
        stroke="#BFDBFE"
        strokeOpacity="0.24"
        strokeWidth="1.2"
      />

      {/* Clean header strip */}
      <path
        d="M24 36C24 28.268 30.268 22 38 22H226C233.732 22 240 28.268 240 36V48H24V36Z"
        fill="#FFFFFF"
        fillOpacity="0.05"
      />
      <line x1="24" y1="48" x2="240" y2="48" stroke="#BFDBFE" strokeOpacity="0.14" strokeWidth="1" />
      <circle cx="40" cy="35" r="3" fill="#FBBF24" />
      <rect x="50" y="32.5" width="58" height="5" rx="2.5" fill="#E2E8F0" fillOpacity="0.55" />
      <rect x="192" y="32" width="32" height="6" rx="3" fill="#93C5FD" fillOpacity="0.22" />

      {/* Left: 3 clean structured curriculum rows */}
      <g>
        <rect
          x="40"
          y="63"
          width="18"
          height="18"
          rx="5"
          fill="#FBBF24"
          fillOpacity="0.14"
          stroke="#FBBF24"
          strokeOpacity="0.4"
          strokeWidth="1"
        />
        <path
          d="M45.5 72L48.2 74.6L52.8 69.5"
          stroke="#FCD34D"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="66" y="66.5" width="76" height="4.5" rx="2.25" fill="#FFFFFF" fillOpacity="0.82" />
        <rect x="66" y="74.5" width="48" height="3.2" rx="1.6" fill="#93C5FD" fillOpacity="0.42" />
      </g>

      <g>
        <rect
          x="40"
          y="89"
          width="18"
          height="18"
          rx="5"
          fill="#10B981"
          fillOpacity="0.14"
          stroke="#34D399"
          strokeOpacity="0.38"
          strokeWidth="1"
        />
        <path
          d="M45.5 98L48.2 100.6L52.8 95.5"
          stroke="#6EE7B7"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="66" y="92.5" width="68" height="4.5" rx="2.25" fill="#FFFFFF" fillOpacity="0.78" />
        <rect x="66" y="100.5" width="42" height="3.2" rx="1.6" fill="#93C5FD" fillOpacity="0.4" />
      </g>

      <g>
        <rect
          x="40"
          y="115"
          width="18"
          height="18"
          rx="5"
          fill="#38BDF8"
          fillOpacity="0.14"
          stroke="#7DD3FC"
          strokeOpacity="0.36"
          strokeWidth="1"
        />
        <path
          d="M45.5 124L48.2 126.6L52.8 121.5"
          stroke="#7DD3FC"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="66" y="118.5" width="72" height="4.5" rx="2.25" fill="#FFFFFF" fillOpacity="0.74" />
        <rect x="66" y="126.5" width="38" height="3.2" rx="1.6" fill="#93C5FD" fillOpacity="0.38" />
      </g>

      {/* Subtle inner divider */}
      <line x1="158" y1="62" x2="158" y2="134" stroke="#BFDBFE" strokeOpacity="0.14" strokeWidth="1" />

      {/* Right: understated upward progress bars */}
      <g>
        <rect x="172" y="112" width="10" height="20" rx="3" fill="#60A5FA" fillOpacity="0.38" />
        <rect x="186" y="100" width="10" height="32" rx="3" fill="#60A5FA" fillOpacity="0.58" />
        <rect x="200" y="88" width="10" height="44" rx="3" fill="#34D399" fillOpacity="0.72" />
        <rect x="214" y="72" width="10" height="60" rx="3" fill="#FBBF24" fillOpacity="0.88" />
        <path
          d="M174 102L190 90L205 78L220 63"
          stroke="#FDE68A"
          strokeOpacity="0.75"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="220" cy="63" r="2.6" fill="#FCD34D" />
      </g>

      <defs>
        <linearGradient id="studioBoardSurface" x1="24" y1="22" x2="240" y2="146" gradientUnits="userSpaceOnUse">
          <stop stopColor="#122B68" stopOpacity="0.9" />
          <stop offset="1" stopColor="#0C1F4D" stopOpacity="0.95" />
        </linearGradient>
      </defs>
    </svg>
  );
}

const ACCENT_MAP: Record<
  ClassroomProgramPageKey,
  {
    pillBg: string;
    pillText: string;
    accentBar: string;
    primaryBtn: string;
    subtleBorder: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  jee: {
    pillBg: 'bg-blue-50 dark:bg-blue-950/50 border-blue-200/80 dark:border-blue-800/60',
    pillText: 'text-[#155EEF] dark:text-blue-400',
    accentBar: 'bg-[#155EEF]',
    primaryBtn: 'bg-[#155EEF] hover:bg-[#1049C4] text-white',
    subtleBorder: 'hover:border-[#155EEF]/50',
    Icon: Atom,
  },
  neet: {
    pillBg: 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200/80 dark:border-emerald-800/60',
    pillText: 'text-emerald-700 dark:text-emerald-400',
    accentBar: 'bg-emerald-600',
    primaryBtn: 'bg-emerald-600 hover:bg-emerald-700 text-white',
    subtleBorder: 'hover:border-emerald-500/50',
    Icon: Stethoscope,
  },
  cbse: {
    pillBg: 'bg-amber-50 dark:bg-amber-950/50 border-amber-200/80 dark:border-amber-800/60',
    pillText: 'text-amber-700 dark:text-amber-400',
    accentBar: 'bg-amber-500',
    primaryBtn: 'bg-[#06122E] hover:bg-[#0D2152] text-white',
    subtleBorder: 'hover:border-amber-500/60',
    Icon: GraduationCap,
  },
  foundation: {
    pillBg: 'bg-amber-50 dark:bg-amber-950/50 border-amber-200/80 dark:border-amber-800/60',
    pillText: 'text-amber-700 dark:text-amber-400',
    accentBar: 'bg-amber-500',
    primaryBtn: 'bg-[#0B1F4B] hover:bg-[#143272] text-white',
    subtleBorder: 'hover:border-amber-500/60',
    Icon: BookOpen,
  },
  'pre-foundation': {
    pillBg: 'bg-sky-50 dark:bg-sky-950/50 border-sky-200/80 dark:border-sky-800/60',
    pillText: 'text-[#155EEF] dark:text-blue-400',
    accentBar: 'bg-[#155EEF]',
    primaryBtn: 'bg-[#155EEF] hover:bg-[#1049C4] text-white',
    subtleBorder: 'hover:border-[#155EEF]/50',
    Icon: Layers,
  },
};

function StudioFilterDropdown({
  id,
  label,
  valueLabel,
  active = false,
  disabled = false,
  disabledValue,
  wrapperClassName,
  contentClassName,
  children,
}: {
  id: string;
  label: string;
  valueLabel: string;
  active?: boolean;
  disabled?: boolean;
  disabledValue?: string;
  wrapperClassName?: string;
  contentClassName?: string;
  children?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const pointerRef = useRef<{
    x: number;
    y: number;
    scrollLeft: number;
    wasOpen: boolean;
    scroller: HTMLElement | null;
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    const scroller = pointerRef.current?.scroller;
    if (!scroller) return;
    const closeOnScroll = () => setOpen(false);
    scroller.addEventListener('scroll', closeOnScroll, { passive: true });
    return () => scroller.removeEventListener('scroll', closeOnScroll);
  }, [open]);

  const handleOpenChange = (nextOpen: boolean) => {
    // Never auto-open on pointerdown so mobile horizontal swipes never pop open menus;
    // open strictly on intentional manual click/tap or keyboard Enter/Space.
    if (nextOpen) return;
    setOpen(false);
  };

  return (
    <div className={cn('min-w-0', wrapperClassName)}>
      {disabled ? (
        <div
          id={id}
          aria-disabled="true"
          aria-label={label}
          className="inline-flex items-center gap-1 py-1 text-[13px] font-medium text-slate-400 select-none"
        >
          <span className="truncate">{disabledValue || valueLabel}</span>
        </div>
      ) : (
        <DropdownMenu modal={false} open={open} onOpenChange={handleOpenChange}>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              id={id}
              aria-label={label}
              onPointerDown={(e) => {
                const scroller = e.currentTarget.closest(
                  '[data-studio-filter-bar="true"]'
                ) as HTMLElement | null;
                pointerRef.current = {
                  x: e.clientX,
                  y: e.clientY,
                  scrollLeft: scroller?.scrollLeft ?? 0,
                  wasOpen: open,
                  scroller,
                };
              }}
              onClick={(e) => {
                // Keyboard activation (Enter / Space) always toggles cleanly
                if (e.detail === 0) {
                  setOpen((prev) => !prev);
                  return;
                }
                const start = pointerRef.current;
                pointerRef.current = null;
                if (!start) return;
                // Ignore accidental taps during horizontal scrolling or finger drag
                const moved = Math.hypot(e.clientX - start.x, e.clientY - start.y);
                const scrolled = Math.abs((start.scroller?.scrollLeft ?? 0) - start.scrollLeft);
                if (moved > 8 || scrolled > 3) return;
                // If already open before pointerdown, keep closed instead of re-opening
                if (start.wasOpen) {
                  setOpen(false);
                  return;
                }
                setOpen(true);
              }}
              className={cn(
                'group inline-flex items-center gap-1 h-[30px] px-2.5 sm:px-3 rounded-full text-[11px] sm:text-[11.5px] font-semibold uppercase tracking-[0.045em] leading-none transition-all duration-150 outline-none focus-visible:ring-2 focus-visible:ring-[#155EEF]/25 cursor-pointer whitespace-nowrap shrink-0 touch-pan-x',
                active
                  ? 'bg-[#EFF5FF] dark:bg-blue-950/60 text-[#155EEF] dark:text-blue-400 ring-1 ring-inset ring-[#C9DDFB] dark:ring-blue-800/60'
                  : 'bg-transparent text-[#334155] dark:text-slate-200 hover:bg-[#F3F7FD] dark:hover:bg-slate-800/80 hover:text-[#0B1F4B] dark:hover:text-white data-[state=open]:bg-[#F3F7FD] dark:data-[state=open]:bg-slate-800/80 data-[state=open]:text-[#0B1F4B] dark:data-[state=open]:text-white'
              )}
            >
              <span className="whitespace-nowrap shrink-0">{valueLabel}</span>
              <ChevronDown
                className={cn(
                  'w-3 h-3 shrink-0 stroke-[2.2] transition-all duration-150 group-data-[state=open]:rotate-180',
                  active
                    ? 'text-[#155EEF] dark:text-blue-400'
                    : 'text-slate-400 group-hover:text-[#0B1F4B] group-data-[state=open]:text-[#0B1F4B]'
                )}
              />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            sideOffset={8}
            collisionPadding={12}
            className={cn(
              'min-w-[190px] bg-white dark:bg-slate-900 border-[#DCE5F2] dark:border-slate-800 rounded-xl p-1.5 shadow-[0_12px_28px_-8px_rgba(11,31,75,0.14)] z-50',
              contentClassName
            )}
          >
            {children}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}

function FilterMenuOption({
  label,
  hint,
  active,
  onClick,
}: {
  label: string;
  hint?: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <DropdownMenuItem
      onClick={onClick}
      className={cn(
        'flex items-center justify-between gap-3 px-2.5 py-2 rounded-lg cursor-pointer text-xs transition-colors',
        active
          ? 'bg-[#EEF4FF] dark:bg-blue-950/70 text-[#1354C4] dark:text-blue-400 font-bold'
          : 'text-[#0B1F4B] dark:text-slate-200 font-medium hover:bg-slate-100 dark:hover:bg-slate-800'
      )}
    >
      <span className="min-w-0">
        <span className="block truncate">{label}</span>
        {hint && (
          <span className="block text-[10.5px] font-normal text-slate-400 dark:text-slate-500">
            {hint}
          </span>
        )}
      </span>
      {active && <Check className="w-3.5 h-3.5 text-[#1354C4] dark:text-blue-400 shrink-0" />}
    </DropdownMenuItem>
  );
}

export function ProgramDetailPage({
  config: initialConfig,
  initialCatalog,
}: {
  config: ProgramPageConfig;
  initialCatalog?: CourseOfferingsCatalog;
}) {
  const catalog = useCourseOfferingsCatalog(initialCatalog);
  const config =
    initialConfig.key === 'foundation' || initialConfig.key === 'pre-foundation'
      ? initialConfig
      : resolveCatalogProgramConfig(catalog, initialConfig.key);
  const activeBranches = getActiveCatalogBranches(catalog);
  const [selectedClass, setSelectedClass] = useState<string>('All');
  const [selectedCenter, setSelectedCenter] = useState<string | null>(null);
  const [session, setSession] = useState<string>('2027–28');
  const [sessionSelected, setSessionSelected] = useState<boolean>(false);
  const [selectedStream, setSelectedStream] = useState<StreamOption | null>(null);
  const [filtersOpen, setFiltersOpen] = useState<boolean>(true);
  const filterScrollRef = useRef<HTMLDivElement | null>(null);
  const [showFilterLeftFade, setShowFilterLeftFade] = useState<boolean>(false);
  const [showFilterRightFade, setShowFilterRightFade] = useState<boolean>(true);

  const updateFilterScrollFade = useCallback(() => {
    const el = filterScrollRef.current;
    if (!el) return;
    setShowFilterLeftFade(el.scrollLeft > 4);
    setShowFilterRightFade(el.scrollWidth - el.clientWidth - el.scrollLeft > 4);
  }, []);

  useEffect(() => {
    updateFilterScrollFade();
    const el = filterScrollRef.current;
    if (!el) return;
    el.addEventListener('scroll', updateFilterScrollFade, { passive: true });
    window.addEventListener('resize', updateFilterScrollFade);
    const ro =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateFilterScrollFade) : null;
    ro?.observe(el);
    return () => {
      el.removeEventListener('scroll', updateFilterScrollFade);
      window.removeEventListener('resize', updateFilterScrollFade);
      ro?.disconnect();
    };
  }, [
    updateFilterScrollFade,
    filtersOpen,
    selectedClass,
    selectedCenter,
    selectedStream,
    sessionSelected,
  ]);

  const accent = ACCENT_MAP[config.key];
  const HeroIcon = accent.Icon;
  const isStudio = config.heroVariant === 'studio';
  const showClassTabs = config.key === 'cbse' || isStudio;
  const programClasses =
    config.key === 'foundation'
      ? STUDIO_FOUNDATION_CLASSES
      : config.key === 'pre-foundation'
        ? STUDIO_PRE_FOUNDATION_CLASSES
        : resolveCatalogClassesForProgram(catalog, config.key);

  useEffect(() => {
    if (!isStudio || typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const allowedClasses =
      config.key === 'foundation'
        ? STUDIO_FOUNDATION_CLASSES
        : config.key === 'pre-foundation'
          ? STUDIO_PRE_FOUNDATION_CLASSES
          : resolveCatalogClassesForProgram(catalog, config.key);
    const allowedStreams =
      config.key === 'foundation' || config.key === 'pre-foundation'
        ? []
        : resolveCatalogStreamGroupsForClass(catalog, 'All', config.key).flatMap((g) => g.items);

    const centerParam = params.get('center');
    if (centerParam) {
      const matchedCenter = activeBranches.find(
        (c) =>
          c.name.toLowerCase() === centerParam.toLowerCase() ||
          c.id.toLowerCase() === centerParam.toLowerCase()
      );
      if (matchedCenter) setSelectedCenter(matchedCenter.name);
    }

    const sessionParam = params.get('session');
    if (sessionParam && (STUDIO_SESSIONS as readonly string[]).includes(sessionParam)) {
      setSession(sessionParam);
    }

    const classParam = params.get('class');
    if (classParam) {
      const matchedClass = allowedClasses.find((c) => c.toLowerCase() === classParam.toLowerCase());
      if (matchedClass) setSelectedClass(matchedClass);
    }

    const streamParam = params.get('stream');
    if (streamParam) {
      const normalized = streamParam.trim().toLowerCase();
      const matchedStream =
        config.key === 'cbse' && (normalized === 'humanities' || normalized === 'humanities/arts')
          ? 'Arts'
          : allowedStreams.find((s) => s.toLowerCase() === normalized);
      if (matchedStream) setSelectedStream(matchedStream);
    }
  }, [config.key, isStudio]);

  const handleSelectClass = (nextClass: string) => {
    setSelectedClass(nextClass);
    const allowedStreams =
      config.key === 'foundation' || config.key === 'pre-foundation'
        ? []
        : resolveCatalogStreamGroupsForClass(catalog, nextClass, config.key).flatMap(
          (g) => g.items
        );
    if (selectedStream && !allowedStreams.includes(selectedStream)) {
      setSelectedStream(null);
    }
  };

  const handleResetFilters = () => {
    setSelectedCenter(null);
    setSession('2027–28');
    setSessionSelected(false);
    setSelectedClass('All');
    setSelectedStream(null);
  };

  const hasActiveStudioFilters =
    selectedCenter !== null ||
    sessionSelected ||
    selectedClass !== 'All' ||
    selectedStream !== null;

  const streamGroups =
    config.key === 'foundation' || config.key === 'pre-foundation'
      ? []
      : resolveCatalogStreamGroupsForClass(catalog, selectedClass, config.key);
  const availableStudioStreams = streamGroups.flatMap((g) => g.items);
  const showStreamControl = availableStudioStreams.length > 1 || selectedStream !== null;

  const JEE_STREAM_ORDER: Record<string, number> = {
    'JEE Main': 0,
    JEE: 1,
    'JEE Main+Adv.': 2,
  };
  const JEE_CLASS_ORDER: Record<string, number> = {
    'Class 11': 0,
    'Class 12': 1,
    'Class 12 PASS': 2,
  };

  const visibleTracks = config.tracks
    .filter((track) => {
      const matchesMode = track.modes.includes('Offline');
      const matchesClass = !showClassTabs || selectedClass === 'All' || track.classGroup === selectedClass;
      const matchesStream =
        !isStudio || !selectedStream || Boolean(track.streams?.includes(selectedStream));
      return matchesMode && matchesClass && matchesStream;
    })
    .sort((a, b) => {
      if (config.key !== 'jee') return 0;
      const clsDiff =
        (JEE_CLASS_ORDER[a.classGroup ?? ''] ?? 99) -
        (JEE_CLASS_ORDER[b.classGroup ?? ''] ?? 99);
      if (clsDiff !== 0) return clsDiff;
      return (
        (JEE_STREAM_ORDER[a.streams?.[0] ?? ''] ?? 99) -
        (JEE_STREAM_ORDER[b.streams?.[0] ?? ''] ?? 99)
      );
    });

  const buildStudioTrackHref = (baseHref: string) => {
    const [pathname, rawQuery = ''] = baseHref.split('?');
    const params = new URLSearchParams(rawQuery);
    params.set('mode', 'Offline');
    if (selectedCenter) params.set('center', selectedCenter);
    if (session !== '2026–27') params.set('session', session);
    if (selectedStream) params.set('stream', selectedStream);
    const qs = params.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  };

  return (
    <div
      data-program-page={config.key}
      className={cn(
        'bg-[#F6F8FC] dark:bg-slate-950 text-[#06122E] dark:text-slate-100',
        config.hideBottomSections ? 'pb-12 sm:pb-16' : 'min-h-screen pb-16 sm:pb-20'
      )}
    >
      <div
        className={cn(
          isStudio
            ? 'w-full pt-3 sm:pt-5 space-y-6 sm:space-y-7'
            : cn(
              'mx-auto max-w-5xl px-4 sm:px-6',
              config.hideTopBar ? 'pt-4 sm:pt-6 space-y-6 sm:space-y-8' : 'pt-5 sm:pt-8 space-y-7 sm:space-y-9'
            )
        )}
      >
        {/* Top Back Navigation */}
        {!config.hideTopBar && (
          <div className={cn('flex items-center justify-between gap-3', isStudio && 'w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8')}>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 h-8.5 px-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 text-[12.5px] font-bold text-[#06122E] dark:text-slate-200 hover:border-[#155EEF]/45 hover:text-[#155EEF] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </Link>

            <span
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-extrabold uppercase tracking-wider',
                accent.pillBg,
                accent.pillText
              )}
            >
              <HeroIcon className="w-3.5 h-3.5" />
              <span>{config.badge}</span>
            </span>
          </div>
        )}

        {/* Hero Card */}
        {isStudio ? (
          <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
            {config.key === 'jee' || config.key === 'neet' || config.key === 'cbse' ? (
              <section
                data-studio-hero="true"
                className="relative overflow-hidden rounded-[16px] sm:rounded-[20px] bg-gradient-to-br from-[#05122D] via-[#091F4C] to-[#113172] border border-[#1E3A8A]/35 px-5 py-5 sm:px-8 sm:py-6 lg:px-12 lg:py-7 shadow-[0_14px_32px_-16px_rgba(5,18,45,0.46),inset_0_1px_0_0_rgba(255,255,255,0.11)]"
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[radial-gradient(circle,_rgba(255,255,255,0.10)_1px,_transparent_1px)] [background-size:24px_24px] opacity-[0.09] pointer-events-none"
                />
                {/* Soft ambient bloom behind the 3D glass emblem */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute right-[-24px] sm:right-4 lg:right-12 top-1/2 -translate-y-1/2 w-[180px] h-[180px] sm:w-[280px] sm:h-[280px] lg:w-[340px] lg:h-[340px] rounded-full"
                  style={{
                    background:
                      config.key === 'neet'
                        ? 'radial-gradient(circle, rgba(20,184,166,0.22) 0%, rgba(59,130,246,0.09) 46%, transparent 72%)'
                        : config.key === 'cbse'
                          ? 'radial-gradient(circle, rgba(99,102,241,0.22) 0%, rgba(59,130,246,0.09) 46%, transparent 72%)'
                          : 'radial-gradient(circle, rgba(59,130,246,0.24) 0%, rgba(37,99,235,0.09) 46%, transparent 72%)',
                  }}
                />

                {/* Responsive Two-Column Composition */}
                <div className="relative z-10 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-5 sm:gap-x-8 sm:gap-y-4 lg:gap-x-10 lg:max-w-[1000px] lg:mx-auto">
                  {/* Text Block: Spans Full Width on Mobile, Left Column on sm+ */}
                  <div className="col-span-2 sm:col-span-1 sm:col-start-1 sm:row-start-1 sm:self-end min-w-0">
                    <div
                      aria-hidden="true"
                      className="w-8 h-[3px] rounded-full bg-[#FBBF24] mb-3"
                    />
                    <h1 className="text-[22px] min-[390px]:text-[24px] sm:text-[29px] lg:text-[34px] font-extrabold tracking-[-0.025em] text-white leading-[1.14]">
                      {config.key === 'neet'
                        ? 'NEET UG Medical Entrance'
                        : config.key === 'cbse'
                          ? 'CBSE Board & Foundation'
                          : 'JEE Main & Advanced'}
                    </h1>
                    <p className="mt-2.5 text-[12.5px] min-[390px]:text-[13px] sm:text-[14.5px] lg:text-[15px] text-slate-200/85 leading-[1.54] sm:leading-[1.58] max-w-[650px]">
                      {config.key === 'jee' &&
                      config.subtitle?.trim() ===
                        'Structured Physics, Chemistry, and Mathematics batches for Class 11, Class 12, and Class 12 PASS students targeting JEE, JEE Main, and JEE Main+Adv.'
                        ? 'IDL ensures to provide quality education for the optimum results and success of students, so far, we have acquired remarkable selection ratios in competitive exams.'
                        : config.subtitle}
                    </p>
                  </div>

                  {/* Signature Golden Primary CTA Button */}
                  <div className="col-start-1 row-start-2 sm:self-start pt-0.5 sm:pt-1.5">
                    <Link
                      href="/student-enquiry"
                      className="group inline-flex items-center justify-center gap-2 h-[44px] sm:h-[46px] px-5 sm:px-6 rounded-[10px] bg-[#FBBF24] hover:bg-[#F59E0B] text-[#061433] text-[13.5px] sm:text-[14px] font-bold tracking-[0.005em] shadow-[0_6px_16px_-6px_rgba(0,0,0,0.36)] hover:shadow-[0_10px_22px_-8px_rgba(0,0,0,0.42)] hover:-translate-y-[1px] active:translate-y-0 transition-all duration-200 ease-out whitespace-nowrap"
                    >
                      <span>Student Enquiry</span>
                      <ArrowRight className="w-4 h-4 stroke-[2.2] text-[#061433] transition-transform duration-200 group-hover:translate-x-0.5" />
                    </Link>
                  </div>

                  {/* 3D Frosted Glass & Champagne Gold Emblem */}
                  <div
                    data-studio-hero-illustration="true"
                    data-jee-3d-emblem={config.key === 'jee' ? 'true' : undefined}
                    data-neet-3d-emblem={config.key === 'neet' ? 'true' : undefined}
                    data-cbse-3d-emblem={config.key === 'cbse' ? 'true' : undefined}
                    className="col-start-2 row-start-2 sm:col-start-2 sm:row-start-1 sm:row-span-2 flex items-center justify-center self-center shrink-0 pointer-events-none select-none"
                  >
                    <div className="relative w-[86px] h-[86px] min-[390px]:w-[96px] min-[390px]:h-[96px] sm:w-[164px] sm:h-[164px] md:w-[192px] md:h-[192px] lg:w-[222px] lg:h-[222px]">
                      <Image
                        src={
                          config.key === 'neet'
                            ? '/images/neet-hero-3d-emblem.png'
                            : config.key === 'cbse'
                              ? '/images/cbse-hero-3d-emblem.png'
                              : '/images/jee-hero-3d-emblem.png'
                        }
                        alt={
                          config.key === 'neet'
                            ? '3D sapphire glass and gold stethoscope emblem'
                            : config.key === 'cbse'
                              ? '3D sapphire glass and gold graduation cap emblem'
                              : '3D sapphire glass and gold science emblem'
                        }
                        fill
                        priority
                        sizes="(min-width: 1024px) 222px, (min-width: 768px) 192px, (min-width: 640px) 164px, 96px"
                        className="object-contain drop-shadow-[0_14px_26px_rgba(2,8,23,0.45)]"
                      />
                    </div>
                  </div>
                </div>
              </section>
            ) : (
            <section
              data-studio-hero="true"
              className="relative overflow-hidden rounded-2xl sm:rounded-[20px] bg-gradient-to-br from-[#071430] via-[#0B2150] to-[#123272] border border-[#1E3A8A]/40 px-4 py-5 sm:px-8 sm:py-7 lg:px-10 lg:py-8 shadow-[0_14px_34px_-18px_rgba(7,20,48,0.45),inset_0_1px_0_0_rgba(255,255,255,0.08)]"
            >
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(circle,_rgba(255,255,255,0.12)_1px,_transparent_1px)] [background-size:20px_20px] opacity-[0.18] pointer-events-none"
            />
            <div
              aria-hidden="true"
              className="hidden sm:block absolute -right-12 -top-14 w-[360px] h-[220px] rounded-full bg-[radial-gradient(circle,_rgba(251,191,36,0.10)_0%,_rgba(251,191,36,0)_70%)] opacity-60 pointer-events-none"
            />

            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6 lg:gap-12">
              <div className="min-w-0 flex-1 max-w-2xl space-y-3">
                <div
                  aria-hidden="true"
                  className="w-8 h-[3px] rounded-full bg-[#FBBF24]"
                />

                <h1 className="text-[22px] sm:text-[29px] lg:text-[34px] font-extrabold tracking-[-0.025em] text-white leading-[1.15]">
                  {config.key === 'foundation' ? (
                    <>
                      Foundation Classroom Program{' '}
                      <span className="text-[#FCD34D] whitespace-nowrap">
                        (Classes 9 &amp; 10)
                      </span>
                    </>
                  ) : config.key === 'pre-foundation' ? (
                    <>
                      Pre-Foundation Program{' '}
                      <span className="text-[#FCD34D] whitespace-nowrap">
                        (Classes 6, 7 &amp; 8)
                      </span>
                    </>
                  ) : (
                    config.title
                  )}
                </h1>

                <p className="text-[13.5px] sm:text-[15px] text-slate-200/85 leading-[1.6] max-w-[560px]">
                  {config.subtitle}
                </p>

                {!config.hideHeroMeta && config.meta.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {config.meta.map((item) => (
                      <div
                        key={item.label}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/10 border border-white/15 text-[11.5px]"
                      >
                        <span className="font-medium text-slate-300">{item.label}:</span>
                        <span className="font-bold text-white">{item.value}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  <Link
                    href="/student-enquiry"
                    className="inline-flex items-center justify-center gap-1.5 h-10 sm:h-11 px-4 sm:px-5 rounded-[10px] bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.18] hover:border-white/30 text-white text-[12.5px] sm:text-[13.5px] font-semibold transition-colors whitespace-nowrap"
                  >
                    <span>Student Enquiry</span>
                  </Link>
                </div>
              </div>

              <div
                data-studio-hero-illustration="true"
                className="hidden sm:flex items-center justify-center shrink-0 pr-1 lg:pr-2"
              >
                <StudioBoardIllustration />
              </div>
            </div>
          </section>
            )}
          </div>
        ) : (
          <section className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl p-5 sm:p-8 shadow-[0_1px_3px_rgba(6,18,46,0.04)]">
            <div className="max-w-2xl space-y-3 sm:space-y-4">
              <h1 className="text-[24px] sm:text-[34px] font-extrabold tracking-tight text-[#06122E] dark:text-white leading-[1.18]">
                {config.title}
              </h1>
              <p className="text-[13.5px] sm:text-[15.5px] text-slate-600 dark:text-slate-300 leading-relaxed">
                {config.subtitle}
              </p>

              {/* Minimal Meta Row */}
              {!config.hideHeroMeta && config.meta.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {config.meta.map((item) => (
                    <div
                      key={item.label}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 text-[11.5px]"
                    >
                      <span className="font-medium text-slate-500 dark:text-slate-400">{item.label}:</span>
                      <span className="font-bold text-[#06122E] dark:text-white">{item.value}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Primary Actions */}
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <Link
                  href="/book-demo"
                  className={cn(
                    'inline-flex items-center justify-center gap-1.5 h-10 px-4 sm:px-5 rounded-lg text-[13px] font-bold transition-colors',
                    accent.primaryBtn
                  )}
                >
                  <span>Book Free Demo</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/student-enquiry"
                  className="inline-flex items-center justify-center gap-1.5 h-10 px-4 sm:px-5 rounded-lg bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 text-[#06122E] dark:text-white text-[13px] font-bold transition-colors"
                >
                  <span>Student Enquiry</span>
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* Programs / Batches Section & Lower Content (Budh Vihar Inset Width on Studio Pages) */}
        <div
          className={cn(
            isStudio
              ? 'w-full max-w-[1164px] mx-auto px-6 sm:px-10 md:px-12 lg:px-16 space-y-6 sm:space-y-7'
              : 'space-y-7 sm:space-y-9'
          )}
        >
        <section className="space-y-4 sm:space-y-5">
          {isStudio ? (
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3.5 lg:gap-6 border-b border-[#E8EEF6] dark:border-slate-800 pb-3.5 min-w-0">
              {/* Left: Section Heading */}
              <div className="flex items-center gap-2.5 shrink-0">
                <span
                  className={cn('w-[3px] h-5 rounded-full shrink-0', accent.accentBar)}
                  aria-hidden="true"
                />
                <h2 className="text-[19px] sm:text-[22px] font-bold text-[#0B1F4B] dark:text-white tracking-[-0.02em] leading-snug whitespace-nowrap">
                  {config.tracksHeading?.trim() === 'Choose Your Class & Stream'
                    ? config.key === 'jee'
                      ? 'JEE Courses'
                      : config.key === 'neet'
                        ? 'NEET Courses'
                        : config.key === 'cbse'
                          ? 'CBSE Class 9-12'
                          : config.tracksHeading
                    : config.tracksHeading}
                </h2>
              </div>

              {/* Right: Unified Premium Filter Capsule (Pinned Filters Pill + Scrollable Options on Mobile) */}
              <div
                data-studio-filter-capsule="true"
                className={cn(
                  'inline-flex items-center h-[40px] lg:h-[38px] p-1 rounded-full bg-white dark:bg-slate-900 border border-[#DCE5F2] dark:border-slate-800 shadow-[0_1px_2px_rgba(11,31,75,0.03),0_6px_16px_-10px_rgba(11,31,75,0.10)] min-w-0 max-w-full lg:w-auto',
                  filtersOpen ? 'w-full lg:w-auto' : 'self-start lg:self-auto'
                )}
              >
                <button
                  type="button"
                  id="studio-filters-toggle"
                  aria-expanded={filtersOpen}
                  onClick={() => setFiltersOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 h-[30px] px-2.5 sm:px-3 rounded-full bg-[#F3F7FD] hover:bg-[#E8F0FC] dark:bg-slate-800 dark:hover:bg-slate-700/80 text-[#0B1F4B] dark:text-slate-100 text-[11.5px] font-semibold tracking-[0.01em] transition-colors shrink-0 whitespace-nowrap cursor-pointer"
                >
                  <SlidersHorizontal className="w-[13px] h-[13px] stroke-[2] text-[#155EEF] dark:text-blue-400 shrink-0" />
                  <span>Filters</span>
                </button>

                {filtersOpen && (
                  <>
                    <span
                      aria-hidden="true"
                      className="inline-block w-[1px] h-4 bg-[#E2E8F2] dark:bg-slate-700 mx-1.5 shrink-0"
                    />

                    <div
                      ref={filterScrollRef}
                      data-studio-filter-bar="true"
                      style={{
                        WebkitOverflowScrolling: 'touch',
                        maskImage:
                          showFilterLeftFade && showFilterRightFade
                            ? 'linear-gradient(to right, transparent 0%, #000 22px, #000 calc(100% - 26px), transparent 100%)'
                            : showFilterLeftFade
                              ? 'linear-gradient(to right, transparent 0%, #000 22px, #000 100%)'
                              : showFilterRightFade
                                ? 'linear-gradient(to right, #000 0%, #000 calc(100% - 26px), transparent 100%)'
                                : undefined,
                        WebkitMaskImage:
                          showFilterLeftFade && showFilterRightFade
                            ? 'linear-gradient(to right, transparent 0%, #000 22px, #000 calc(100% - 26px), transparent 100%)'
                            : showFilterLeftFade
                              ? 'linear-gradient(to right, transparent 0%, #000 22px, #000 100%)'
                              : showFilterRightFade
                                ? 'linear-gradient(to right, #000 0%, #000 calc(100% - 26px), transparent 100%)'
                                : undefined,
                      }}
                      className="flex flex-nowrap items-center gap-1 min-w-0 flex-1 pr-2 lg:pr-0 overflow-x-auto overflow-y-hidden touch-pan-x overscroll-x-contain [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden lg:overflow-visible lg:flex-none"
                    >
                      {/* 1. Session Dropdown (2027–28 only) */}
                      <StudioFilterDropdown
                        id="studio-session-pill"
                        label="SESSION"
                        valueLabel={sessionSelected ? session : 'SESSION'}
                        active={sessionSelected}
                        wrapperClassName="shrink-0"
                      >
                        <FilterMenuOption
                          label="2027–28"
                          active={session === '2027–28'}
                          onClick={() => {
                            setSession('2027–28');
                            setSessionSelected((prev) => !prev);
                          }}
                        />
                      </StudioFilterDropdown>

                      <span
                        aria-hidden="true"
                        className="w-[1px] h-3.5 bg-[#E6ECF5] dark:bg-slate-800 shrink-0"
                      />

                      {/* 2. Class Dropdown */}
                      <StudioFilterDropdown
                        id="studio-class-pill"
                        label="CLASS"
                        valueLabel={selectedClass !== 'All' ? selectedClass : 'CLASS'}
                        active={selectedClass !== 'All'}
                        wrapperClassName="shrink-0"
                      >
                        {programClasses.map((cls) => (
                          <FilterMenuOption
                            key={cls}
                            label={cls}
                            active={selectedClass === cls}
                            onClick={() => handleSelectClass(selectedClass === cls ? 'All' : cls)}
                          />
                        ))}
                      </StudioFilterDropdown>

                      {/* 3. Stream Dropdown (when applicable) */}
                      {showStreamControl && (
                        <>
                          <span
                            aria-hidden="true"
                            className="w-[1px] h-3.5 bg-[#E6ECF5] dark:bg-slate-800 shrink-0"
                          />
                          <StudioFilterDropdown
                            id="studio-stream-pill"
                            label="STREAM"
                            valueLabel={
                              selectedStream ? formatStreamOptionLabel(selectedStream) : 'STREAM'
                            }
                            active={selectedStream !== null}
                            wrapperClassName="shrink-0"
                            contentClassName="min-w-[200px]"
                          >
                            {streamGroups.map((group, groupIdx) => (
                              <React.Fragment key={group.label}>
                                {groupIdx > 0 && (
                                  <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
                                )}
                                {group.items.map((st) => (
                                  <FilterMenuOption
                                    key={st}
                                    label={formatStreamOptionLabel(st)}
                                    active={selectedStream === st}
                                    onClick={() =>
                                      setSelectedStream(selectedStream === st ? null : st)
                                    }
                                  />
                                ))}
                              </React.Fragment>
                            ))}
                          </StudioFilterDropdown>
                        </>
                      )}

                      <span
                        aria-hidden="true"
                        className="w-[1px] h-3.5 bg-[#E6ECF5] dark:bg-slate-800 shrink-0"
                      />

                      {/* 4. Branch Dropdown */}
                      <StudioFilterDropdown
                        id="studio-center-selector"
                        label="BRANCH"
                        valueLabel={selectedCenter || 'BRANCH'}
                        active={selectedCenter !== null}
                        wrapperClassName="shrink-0"
                      >
                        {activeBranches.map((branch) => (
                          <FilterMenuOption
                            key={branch.id}
                            label={branch.name}
                            active={selectedCenter === branch.name}
                            onClick={() =>
                              setSelectedCenter(selectedCenter === branch.name ? null : branch.name)
                            }
                          />
                        ))}
                      </StudioFilterDropdown>

                      {hasActiveStudioFilters && (
                        <>
                          <span
                            aria-hidden="true"
                            className="w-[1px] h-3.5 bg-[#E6ECF5] dark:bg-slate-800 shrink-0"
                          />
                          <button
                            type="button"
                            id="studio-reset-filters"
                            onClick={handleResetFilters}
                            className="inline-flex items-center gap-1 h-[28px] px-2.5 rounded-full bg-[#EFF5FF] hover:bg-[#E1ECFE] dark:bg-blue-950/60 dark:hover:bg-blue-900/70 text-[11px] font-semibold text-[#155EEF] dark:text-blue-400 transition-colors shrink-0 whitespace-nowrap cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3 stroke-[2.2]" />
                            <span>Reset</span>
                          </button>
                        </>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          ) : (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className={cn('w-1 h-4.5 rounded-full shrink-0', accent.accentBar)} aria-hidden="true" />
                  <h2 className="text-[16px] sm:text-[18px] font-bold text-[#06122E] dark:text-white tracking-tight">
                    {config.tracksHeading}
                  </h2>
                </div>

                {/* Classroom Program Indicator */}
                <div className="inline-flex items-center gap-1.5 bg-white dark:bg-slate-900 border rounded-lg px-3 py-1 self-start sm:self-auto border-slate-200/90 dark:border-slate-800 text-[12px] font-bold text-[#0B1F4B] dark:text-white">
                  <Building2 className="w-3.5 h-3.5 text-[#155EEF]" />
                  <span>Classroom Mode</span>
                </div>
              </div>

              {/* CBSE Class Quick Filter */}
              {showClassTabs && (
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  {['All', 'Class 9', 'Class 10', 'Class 11', 'Class 12'].map((cls) => {
                    const active = selectedClass === cls;
                    return (
                      <button
                        key={cls}
                        type="button"
                        onClick={() => setSelectedClass(cls)}
                        className={cn(
                          'h-7.5 sm:h-8 px-2.5 sm:px-3 rounded-lg border text-[11.5px] sm:text-[12px] font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0',
                          active
                            ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-400 text-amber-800 dark:text-amber-300'
                            : 'bg-white dark:bg-slate-900 border-[#DCE4F0] dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-[#0B1F4B]'
                        )}
                      >
                        {cls === 'All' ? 'All Classes' : cls}
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* Clean Course Cards Grid */}
          <div
            className={cn(
              'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 items-stretch',
              isStudio ? 'gap-4 sm:gap-5 lg:gap-6' : 'gap-4'
            )}
          >
            {visibleTracks.map((track) => {
              if (isStudio) {
                const modeBadgeLabel = 'CLASSROOM';
                const streamKey = config.key === 'jee' ? track.streams?.[0] : undefined;
                const isUnifiedCard =
                  config.key === 'jee' || config.key === 'neet' || config.key === 'cbse';

                const jeeBatchWatermark =
                  track.classGroup === 'Class 11'
                    ? 'Nurture'
                    : track.classGroup === 'Class 12'
                      ? 'Enthuse'
                      : 'Dropper';

                const jeeTierStyle =
                  config.key === 'jee'
                    ? streamKey === 'JEE Main'
                      ? {
                          wmTop: 'JEE',
                          wmMain: jeeBatchWatermark,
                          wmTopColor: 'rgba(21,94,239,0.48)',
                          wmMainColor: 'rgba(21,94,239,0.28)',
                          topLineColor: '#1D4ED8',
                          ribbonBg: '#1D4ED8',
                          bulletClass:
                            'bg-[#2563EB] ring-[#2563EB]/15 dark:bg-blue-400 dark:ring-blue-400/20',
                          points: [
                            'Concept-driven Physics, Chemistry & Maths',
                            'NCERT foundation & JEE Main PYQ mastery',
                            'NTA-pattern CBT mock tests & speed drills',
                            'Dedicated doubt clinics & mentorship',
                          ],
                          titleHover: 'group-hover:text-[#155EEF] dark:group-hover:text-blue-400',
                          arrowHover: 'group-hover:text-[#155EEF] dark:group-hover:text-blue-400',
                        }
                      : streamKey === 'JEE'
                        ? {
                            wmTop: 'JEE',
                            wmMain: jeeBatchWatermark,
                            wmTopColor: 'rgba(79,70,229,0.48)',
                            wmMainColor: 'rgba(79,70,229,0.28)',
                            topLineColor: '#4338CA',
                            ribbonBg: '#4338CA',
                            bulletClass:
                              'bg-[#6366F1] ring-[#6366F1]/15 dark:bg-indigo-400 dark:ring-indigo-400/20',
                            points: [
                              'Deep multi-concept IIT-level problem solving',
                              'Graded rank-booster sheets & archive sets',
                              'Simulated Paper 1 & Paper 2 mock exams',
                              'Personalised analysis & faculty guidance',
                            ],
                            titleHover:
                              'group-hover:text-[#4338CA] dark:group-hover:text-indigo-400',
                            arrowHover:
                              'group-hover:text-[#4F46E5] dark:group-hover:text-indigo-400',
                          }
                        : streamKey === 'JEE Main+Adv.'
                          ? {
                              wmTop: 'JEE',
                              wmMain: jeeBatchWatermark,
                              wmTopColor: 'rgba(180,83,9,0.48)',
                              wmMainColor: 'rgba(180,83,9,0.28)',
                              topLineColor: '#B45309',
                              ribbonBg: '#B45309',
                              bulletClass:
                                'bg-[#D97706] ring-[#D97706]/15 dark:bg-amber-400 dark:ring-amber-400/20',
                              points: [
                                'Complete Main + Advanced integrated syllabus',
                                'Daily practice sheets (DPPs) & printed modules',
                                'Board, Main & Advanced full test series',
                                '1-on-1 doubt support & performance tracking',
                              ],
                              titleHover:
                                'group-hover:text-[#A16207] dark:group-hover:text-amber-400',
                              arrowHover:
                                'group-hover:text-[#D97706] dark:group-hover:text-amber-400',
                            }
                          : null
                    : config.key === 'neet'
                      ? track.classGroup === 'Class 11'
                        ? {
                            wmTop: 'NEET',
                            wmMain: 'Nurture',
                            wmTopColor: 'rgba(4,120,87,0.48)',
                            wmMainColor: 'rgba(4,120,87,0.26)',
                            topLineColor: '#047857',
                            ribbonBg: '#047857',
                            bulletClass:
                              'bg-[#059669] ring-[#059669]/15 dark:bg-emerald-400 dark:ring-emerald-400/20',
                            points: [
                              'Complete Physics, Chemistry & Biology',
                              'Line-by-line NCERT mastery & strong basics',
                              'Daily DPPs & 720-mark OMR mock tests',
                              'Dedicated doubt clinics & mentorship',
                            ],
                            titleHover:
                              'group-hover:text-[#047857] dark:group-hover:text-emerald-400',
                            arrowHover:
                              'group-hover:text-[#059669] dark:group-hover:text-emerald-400',
                          }
                        : track.classGroup === 'Class 12'
                          ? {
                              wmTop: 'NEET',
                              wmMain: 'Enthuse',
                              wmTopColor: 'rgba(15,118,110,0.48)',
                              wmMainColor: 'rgba(15,118,110,0.26)',
                              topLineColor: '#0F766E',
                              ribbonBg: '#0F766E',
                              bulletClass:
                                'bg-[#0D9488] ring-[#0D9488]/15 dark:bg-teal-400 dark:ring-teal-400/20',
                              points: [
                                'Board + NEET UG integrated syllabus',
                                'NCERT revision & assertion-reason banks',
                                'Full-length 720-mark OMR mock test series',
                                'Speed drills & personal doubt desks',
                              ],
                              titleHover:
                                'group-hover:text-[#0F766E] dark:group-hover:text-teal-400',
                              arrowHover:
                                'group-hover:text-[#0D9488] dark:group-hover:text-teal-400',
                            }
                          : {
                              wmTop: 'NEET',
                              wmMain: 'Dropper',
                              wmTopColor: 'rgba(6,95,70,0.50)',
                              wmMainColor: 'rgba(6,95,70,0.26)',
                              topLineColor: '#065F46',
                              ribbonBg: '#065F46',
                              bulletClass:
                                'bg-[#047857] ring-[#047857]/15 dark:bg-emerald-400 dark:ring-emerald-400/20',
                              points: [
                                'Intensive 1-year NEET UG rank booster',
                                'Complete Class 11 + 12 NCERT & PYQs',
                                'Weekly 720-mark simulated OMR exams',
                                '1-on-1 error analysis & faculty guidance',
                              ],
                              titleHover:
                                'group-hover:text-[#065F46] dark:group-hover:text-emerald-400',
                              arrowHover:
                                'group-hover:text-[#047857] dark:group-hover:text-emerald-400',
                            }
                      : config.key === 'cbse'
                        ? track.id.includes('commerce')
                          ? {
                              wmTop: 'STREAM',
                              wmMain: 'Commerce',
                              wmTopColor: 'rgba(79,70,229,0.48)',
                              wmMainColor: 'rgba(79,70,229,0.26)',
                              topLineColor: '#4338CA',
                              ribbonBg: '#4338CA',
                              bulletClass:
                                'bg-[#6366F1] ring-[#6366F1]/15 dark:bg-indigo-400 dark:ring-indigo-400/20',
                              points: [
                                'Accountancy, Economics & Business Studies',
                                'Practical & case-study problem solving',
                                'Board-pattern tests & answer writing',
                                'Personalised doubt support & mentorship',
                              ],
                              titleHover:
                                'group-hover:text-[#4338CA] dark:group-hover:text-indigo-400',
                              arrowHover:
                                'group-hover:text-[#4F46E5] dark:group-hover:text-indigo-400',
                            }
                          : track.id.includes('arts')
                            ? {
                                wmTop: 'STREAM',
                                wmMain: 'Humanities',
                                wmTopColor: 'rgba(180,83,9,0.48)',
                                wmMainColor: 'rgba(180,83,9,0.26)',
                                topLineColor: '#B45309',
                                ribbonBg: '#B45309',
                                bulletClass:
                                  'bg-[#D97706] ring-[#D97706]/15 dark:bg-amber-400 dark:ring-amber-400/20',
                                points: [
                                  'History, Pol. Science, Geography & Eco.',
                                  'Structured NCERT notes & crisp summaries',
                                  'Board-pattern descriptive & MCQ tests',
                                  'Answer-writing feedback & doubt clinics',
                                ],
                                titleHover:
                                  'group-hover:text-[#A16207] dark:group-hover:text-amber-400',
                                arrowHover:
                                  'group-hover:text-[#D97706] dark:group-hover:text-amber-400',
                              }
                            : track.id.includes('science')
                              ? {
                                  wmTop: 'STREAM',
                                  wmMain: 'Science',
                                  wmTopColor: 'rgba(21,94,239,0.48)',
                                  wmMainColor: 'rgba(21,94,239,0.26)',
                                  topLineColor: '#1D4ED8',
                                  ribbonBg: '#1D4ED8',
                                  bulletClass:
                                    'bg-[#2563EB] ring-[#2563EB]/15 dark:bg-blue-400 dark:ring-blue-400/20',
                                  points: [
                                    'Physics, Chemistry, Maths & Biology',
                                    'NCERT mastery & numerical practice drills',
                                    'CBSE board-pattern tests & practical prep',
                                    'Dedicated doubt desks & revision plans',
                                  ],
                                  titleHover:
                                    'group-hover:text-[#155EEF] dark:group-hover:text-blue-400',
                                  arrowHover:
                                    'group-hover:text-[#155EEF] dark:group-hover:text-blue-400',
                                }
                              : {
                                  wmTop: 'CBSE',
                                  wmMain: 'Foundation',
                                  wmTopColor: 'rgba(21,94,239,0.48)',
                                  wmMainColor: 'rgba(21,94,239,0.26)',
                                  topLineColor: '#1D4ED8',
                                  ribbonBg: '#1D4ED8',
                                  bulletClass:
                                    'bg-[#2563EB] ring-[#2563EB]/15 dark:bg-blue-400 dark:ring-blue-400/20',
                                  points: [
                                    'Maths, Science, English & Social Studies',
                                    'NCERT textbook & exemplar mastery',
                                    'Board-pattern mock tests & PYQ drills',
                                    'Regular doubt clinics & progress reports',
                                  ],
                                  titleHover:
                                    'group-hover:text-[#155EEF] dark:group-hover:text-blue-400',
                                  arrowHover:
                                    'group-hover:text-[#155EEF] dark:group-hover:text-blue-400',
                                }
                        : null;

                const jeeTargetLabel =
                  track.classGroup === 'Class 11' || track.classGroup === 'Class 9'
                    ? 'TARGET 2029'
                    : 'TARGET 2028';

                const formattedClassTitle = isUnifiedCard
                  ? track.title
                      .replace(/\s*[—–-]\s*.*$/, '')
                      .replace(/^CLASS XII PASS\b/i, 'Class 12th PASS')
                      .replace(/^CLASS XII\b/i, 'Class 12th')
                      .replace(/^CLASS XI\b/i, 'Class 11th')
                      .replace(/^CLASS X\b/i, 'Class 10th')
                      .replace(/^CLASS IX\b/i, 'Class 9th')
                  : track.title;

                const formattedMovingLine = isUnifiedCard
                  ? track.classGroup === 'Class 9'
                    ? 'Moving to Class 9th'
                    : track.classGroup === 'Class 10'
                      ? 'Moving to Class 10th'
                      : track.classGroup === 'Class 11'
                        ? 'Moving to Class 11th'
                        : track.classGroup === 'Class 12'
                          ? 'Moving to Class 12th'
                          : track.classGroup === 'Class 12 PASS'
                            ? 'Moving to Class 13th'
                            : track.audience
                  : track.audience;

                const formattedDurationLine = isUnifiedCard
                  ? (config.key === 'jee' || config.key === 'neet') &&
                    track.classGroup === 'Class 11'
                    ? 'Duration : 2 Years'
                    : 'Duration : 1 Year'
                  : track.duration;

                return (
                  <Link
                    key={track.id}
                    href={buildStudioTrackHref(track.ctaHref)}
                    data-prime-course-card={track.id}
                    className={cn(
                      'group relative h-full overflow-hidden bg-[linear-gradient(180deg,#FFFFFF_0%,#FAFDFE_52%,#F2F7FE_100%)] dark:from-slate-900 dark:via-slate-900 dark:to-slate-900/95 rounded-[16px] sm:rounded-[18px] px-5 pb-5 sm:px-[22px] sm:pb-[22px] hover:-translate-y-[2px] transition-all duration-200 ease-out flex flex-col cursor-pointer outline-none focus:outline-none focus-visible:outline-none',
                      jeeTierStyle
                        ? 'border-0 pt-[48px] sm:pt-[52px] shadow-[0_0_0_1px_#DCE5F2,0_1px_2px_rgba(11,31,75,0.03),0_10px_24px_-18px_rgba(11,31,75,0.14)] hover:shadow-[0_0_0_1px_#C9D6E8,0_16px_32px_-18px_rgba(11,31,75,0.18),0_4px_10px_-3px_rgba(11,31,75,0.05)] dark:shadow-[0_0_0_1px_#1E293B,0_10px_24px_-18px_rgba(0,0,0,0.45)]'
                        : 'border border-[#DCE5F2] dark:border-slate-800 pt-5 sm:pt-[22px] shadow-[0_1px_2px_rgba(11,31,75,0.03),0_10px_24px_-18px_rgba(11,31,75,0.14),inset_0_1px_0_rgba(255,255,255,0.95)] hover:shadow-[0_16px_32px_-18px_rgba(11,31,75,0.18),0_4px_10px_-3px_rgba(11,31,75,0.05),inset_0_1px_0_rgba(255,255,255,0.98)]'
                    )}
                  >
                    {/* Inner layer flush to card's rounded corners (zero seam or miter gap) */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                    >
                      <span className="absolute inset-x-0 top-0 h-[72px] bg-[radial-gradient(ellipse_90%_80%_at_50%_0%,rgba(255,255,255,0.88)_0%,transparent_72%)]" />
                      {jeeTierStyle && (
                        <span
                          data-top-accent-line="true"
                          style={{ backgroundColor: jeeTierStyle.topLineColor }}
                          className="absolute top-0 inset-x-0 h-[3px] z-20"
                        />
                      )}
                      {jeeTierStyle && (
                        <div
                          data-target-ribbon="true"
                          style={{ filter: 'drop-shadow(0 1px 2px rgba(11,31,75,0.10))' }}
                          className="absolute top-0 left-0 z-10"
                        >
                          <div
                            style={{
                              backgroundColor: jeeTierStyle.ribbonBg,
                              clipPath: 'polygon(0 0, 100% 0, calc(100% - 9px) 100%, 0 100%)',
                            }}
                            className="relative inline-flex items-center h-[24px] sm:h-[25px] pl-3.5 sm:pl-4 pr-[21px] sm:pr-[23px] text-[9.5px] sm:text-[10px] font-bold uppercase tracking-[0.09em] leading-none text-white whitespace-nowrap select-none"
                          >
                            <span className="relative z-10">{jeeTargetLabel}</span>
                          </div>
                        </div>
                      )}
                      {jeeTierStyle && (jeeTierStyle.wmTop || jeeTierStyle.wmMain) && (
                        <div
                          data-tier-watermark="true"
                          className={cn(
                            'absolute right-5 sm:right-[22px] flex flex-col items-end text-right select-none',
                            jeeTierStyle.wmTop
                              ? 'top-[14px] sm:top-[16px]'
                              : 'top-[17px] sm:top-[19px]'
                          )}
                        >
                          {jeeTierStyle.wmTop && (
                            <span
                              style={{ color: jeeTierStyle.wmTopColor }}
                              className="text-[9.5px] sm:text-[10.5px] font-[800] uppercase tracking-[0.26em] leading-none mb-[2px]"
                            >
                              {jeeTierStyle.wmTop}
                            </span>
                          )}
                          {jeeTierStyle.wmMain && (
                            <span
                              style={{ color: jeeTierStyle.wmMainColor }}
                              className="text-[18px] sm:text-[21px] font-[900] tracking-[0.005em] leading-[0.95] whitespace-nowrap"
                            >
                              {jeeTierStyle.wmMain}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Card Header: Primary Class Title & Info Below Corner Ribbon */}
                    <div className={cn('relative z-10 flex flex-col', jeeTierStyle ? 'md:min-h-[68px]' : 'md:min-h-[72px]')}>

                      <div className="flex flex-wrap items-center justify-between gap-x-2.5 gap-y-1.5">
                        <h3
                          className={cn(
                            'text-[18px] sm:text-[19px] font-[800] tracking-[-0.025em] text-[#071B44] dark:text-white leading-tight transition-colors min-w-0',
                            !isUnifiedCard && 'uppercase',
                            jeeTierStyle
                              ? jeeTierStyle.titleHover
                              : 'group-hover:text-[#155EEF] dark:group-hover:text-blue-400'
                          )}
                        >
                          {formattedClassTitle}
                        </h3>

                        {!jeeTierStyle && (
                          <span
                            className="inline-flex items-center gap-1.5 h-[23px] px-2.5 rounded-full border text-[9.5px] font-bold uppercase tracking-[0.075em] whitespace-nowrap shrink-0 bg-[#EEF4FC] dark:bg-slate-800 border-[#D8E3F2] dark:border-slate-700 text-[#0B1F4B] dark:text-slate-200"
                          >
                            <span
                              className="w-1.5 h-1.5 rounded-full shrink-0 bg-[#D97706]"
                              aria-hidden="true"
                            />
                            <span>{modeBadgeLabel}</span>
                          </span>
                        )}
                      </div>

                      <p
                        className={cn(
                          'mt-1.5 text-[12px] sm:text-[12.5px] font-semibold leading-[1.4]',
                          isUnifiedCard
                            ? 'text-[#334155] dark:text-slate-300'
                            : 'text-[11px] sm:text-[11.5px] tracking-[0.025em] text-[#475569] dark:text-slate-300 uppercase'
                        )}
                      >
                        {formattedMovingLine}
                      </p>
                      {track.duration && (
                        <p
                          className={cn(
                            'mt-0.5 text-[11.5px] font-medium leading-[1.4]',
                            isUnifiedCard
                              ? 'text-[#64748B] dark:text-slate-400'
                              : 'text-[11px] tracking-[0.02em] text-[#64748B] dark:text-slate-400 uppercase'
                          )}
                        >
                          {formattedDurationLine}
                        </p>
                      )}
                    </div>

                    {/* Card Content: Tier-Specific Highlights with Subtle Halo Bullet Dots */}
                    <div className="relative z-10 mt-3.5 pt-3.5 border-t border-[#E4ECF6] dark:border-slate-800 flex-1">
                      <ul className="space-y-2.5">
                        {(jeeTierStyle ? jeeTierStyle.points : track.highlights).map((point) => (
                          <li
                            key={point}
                            className="flex items-start gap-2.5 text-[12.5px] sm:text-[13px] font-normal text-[#1E293B] dark:text-slate-200 leading-[1.48]"
                          >
                            {jeeTierStyle ? (
                              <span
                                data-feature-dot="true"
                                aria-hidden="true"
                                className={cn(
                                  'w-[7px] h-[7px] rounded-full ring-[3px] shrink-0 mt-[6px]',
                                  jeeTierStyle.bulletClass
                                )}
                              />
                            ) : (
                              <span
                                className="w-[18px] h-[18px] rounded-full flex items-center justify-center shrink-0 mt-[2px] bg-[#E8F1FF] ring-1 ring-[#155EEF]/10 dark:bg-blue-950/70 text-[#155EEF] dark:text-blue-400"
                                aria-hidden="true"
                              >
                                <Check className="w-2.5 h-2.5 stroke-[2.75]" />
                              </span>
                            )}
                            <span className="min-w-0">{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Minimal Bottom-Right Arrow (No Circle, No Shadow, No Outline) */}
                    <div className="relative z-10 mt-3 pt-2.5 border-t border-[#E4ECF6] dark:border-slate-800 flex items-center justify-end">
                      <ArrowUpRight
                        aria-hidden="true"
                        className={cn(
                          'w-4 h-4 stroke-[1.9] text-[#64748B] dark:text-slate-400 transition-all duration-200 group-hover:translate-x-[2px] group-hover:-translate-y-[2px]',
                          jeeTierStyle
                            ? jeeTierStyle.arrowHover
                            : 'group-hover:text-[#0B1F4B] dark:group-hover:text-white'
                        )}
                      />
                    </div>
                  </Link>
                );
              }

              return (
                <div
                  key={track.id}
                  className={cn(
                    'h-full bg-white dark:bg-slate-900 rounded-2xl p-5 transition-all duration-200 flex flex-col justify-between gap-4 border border-[#DCE4F0] dark:border-slate-800 shadow-[0_2px_10px_rgba(11,31,75,0.03)]',
                    accent.subtleBorder
                  )}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded whitespace-nowrap shrink-0 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {track.tag}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate">
                        {track.audience}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-[16px] sm:text-[17px] font-bold text-[#0B1F4B] dark:text-white leading-snug">
                        {track.title}
                      </h3>
                      {track.summary && (
                        <p className="text-[12.5px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                          {track.summary}
                        </p>
                      )}
                    </div>

                    <ul className="space-y-1.5 pt-1">
                      {track.highlights.map((point) => (
                        <li key={point} className="flex items-start gap-2 text-[12px] text-slate-700 dark:text-slate-300">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Classroom Mode
                    </span>
                    <Link
                      href={track.ctaHref}
                      className="inline-flex items-center gap-1 text-[12.5px] font-bold whitespace-nowrap transition-colors text-[#155EEF] dark:text-blue-400 hover:underline"
                    >
                      <span>{track.ctaLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          {visibleTracks.length === 0 && (
            <div className="rounded-2xl border border-dashed border-[#CBD5E1] dark:border-slate-700 bg-white dark:bg-slate-900 px-6 py-10 text-center space-y-2.5">
              <p className="text-[15px] font-bold text-[#0B1F4B] dark:text-white">
                No matching courses found
              </p>
              <p className="text-[12.5px] text-slate-500 dark:text-slate-400">
                Try changing the branch, class, or stream dropdown filter above.
              </p>
              {hasActiveStudioFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1.5 mt-1 px-4 py-2 rounded-xl bg-[#0B1F4B] hover:bg-[#1354C4] text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset All Filters</span>
                </button>
              )}
            </div>
          )}
        </section>

        {/* Minimal Program Highlights & Centers Strip */}
        {!config.hideBottomSections && (
          <>
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {config.features.map((feat, idx) => {
                const icons = [BookOpen, ClipboardCheck, Users, Layers];
                const Icon = icons[idx % icons.length];
                return (
                  <div
                    key={feat.title}
                    className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 flex items-start gap-3"
                  >
                    <div className="w-8.5 h-8.5 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0 text-[#06122E] dark:text-blue-400">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-[13px] font-bold text-[#06122E] dark:text-white leading-snug">
                        {feat.title}
                      </h3>
                      <p className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                        {feat.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </section>

            {/* Compact Centers & Counselling Footer Strip */}
            <section className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-[12px] font-bold text-[#06122E] dark:text-white">
                  <MapPin className="w-3.5 h-3.5 text-[#155EEF]" />
                  <span>Delhi Classroom Centers</span>
                </div>
                <p className="text-[12px] text-slate-500 dark:text-slate-400">
                  {activeBranches.map((c) => c.name).join(' · ')}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <Link
                  href="/free-courses"
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[12px] font-bold text-[#06122E] dark:text-slate-200 hover:border-[#155EEF]/50 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>Free Courses</span>
                </Link>
                <Link
                  href="/student-enquiry"
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#06122E] dark:bg-blue-600 text-white text-[12px] font-bold hover:opacity-95 transition-opacity"
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>Enquire Now</span>
                </Link>
              </div>
            </section>
          </>
        )}
        </div>
      </div>
    </div>
  );
}
