'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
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
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              id={id}
              aria-label={label}
              className={cn(
                'group inline-flex items-center gap-1 py-2 lg:py-1 bg-transparent text-[12px] sm:text-[12.5px] uppercase tracking-[0.04em] leading-none transition-colors duration-150 outline-none focus-visible:text-[#155EEF] cursor-pointer whitespace-nowrap shrink-0',
                active
                  ? 'font-bold text-[#155EEF] dark:text-blue-400'
                  : 'font-bold text-[#334155] dark:text-slate-200 hover:text-[#0B1F4B] dark:hover:text-white'
              )}
            >
              <span className="whitespace-nowrap shrink-0">{valueLabel}</span>
              <ChevronDown
                className={cn(
                  'w-3.5 h-3.5 shrink-0 stroke-[2] transition-colors duration-150',
                  active
                    ? 'text-[#155EEF] dark:text-blue-400'
                    : 'text-slate-400 group-hover:text-[#0B1F4B]'
                )}
              />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            collisionPadding={12}
            className={cn(
              'min-w-[190px] bg-white dark:bg-slate-900 border-[#E2E8F0] dark:border-slate-800 rounded-xl p-1.5 shadow-lg z-50',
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
  const [showFilterRightFade, setShowFilterRightFade] = useState<boolean>(true);

  const updateFilterScrollFade = useCallback(() => {
    const el = filterScrollRef.current;
    if (!el) return;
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
            {config.key === 'jee' ? (
              <section
                data-studio-hero="true"
                className="relative overflow-hidden rounded-[16px] sm:rounded-[20px] bg-gradient-to-br from-[#06132E] via-[#0A204E] to-[#123274] border border-[#1E3A8A]/35 px-5 py-5 sm:px-8 sm:py-6 lg:px-11 lg:py-7 shadow-[0_12px_28px_-16px_rgba(6,18,46,0.42),inset_0_1px_0_0_rgba(255,255,255,0.09)]"
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[radial-gradient(circle,_rgba(255,255,255,0.11)_1px,_transparent_1px)] [background-size:22px_22px] opacity-[0.12] pointer-events-none"
                />

                {/* Responsive Two-Column Composition (Single Atom SVG — Zero Duplicate IDs) */}
                <div className="relative z-10 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-4 sm:gap-x-8 lg:gap-x-12 lg:max-w-[960px] lg:mx-auto">
                  {/* Text Block: Spans Full Width on Mobile, Left Column on sm+ */}
                  <div className="col-span-2 sm:col-span-1 sm:col-start-1 sm:row-start-1 sm:self-end min-w-0">
                    <div
                      aria-hidden="true"
                      className="w-8 h-[3px] rounded-full bg-[#FBBF24] mb-3"
                    />
                    <h1 className="text-[22px] min-[390px]:text-[24px] sm:text-[29px] lg:text-[34px] font-extrabold tracking-[-0.025em] text-white leading-[1.14]">
                      JEE Main &amp; Advanced
                    </h1>
                    <p className="mt-2.5 text-[12.5px] min-[390px]:text-[13px] sm:text-[14.5px] lg:text-[15px] text-slate-200/85 leading-[1.54] sm:leading-[1.58] max-w-[590px]">
                      {config.subtitle?.trim() ===
                      'Structured Physics, Chemistry, and Mathematics batches for Class 11, Class 12, and Class 12 PASS students targeting JEE, JEE Main, and JEE Main+Adv.'
                        ? 'IDL ensures to provide quality education for the optimum results and success of students, so far, we have acquired remarkable selection ratios in competitive exams.'
                        : config.subtitle}
                    </p>
                  </div>

                  {/* CTA Button: Row 2 Left on Mobile, Under Description on sm+ */}
                  <div className="col-start-1 row-start-2 sm:self-start pt-0.5 sm:pt-1">
                    <Link
                      href="/student-enquiry"
                      className="inline-flex items-center justify-center h-10 sm:h-[42px] px-5 rounded-[10px] bg-white/[0.10] hover:bg-white/[0.16] border border-white/[0.20] hover:border-white/35 text-white text-[13px] sm:text-[13.5px] font-semibold transition-colors whitespace-nowrap"
                    >
                      <span>Student Enquiry</span>
                    </Link>
                  </div>

                  {/* Atom Illustration: Compact Beside CTA on Mobile, Vertically Centered Right on sm+ */}
                  <div
                    data-studio-hero-illustration="true"
                    className="col-start-2 row-start-2 sm:col-start-2 sm:row-start-1 sm:row-span-2 flex items-center justify-center self-center shrink-0"
                  >
                    <JeeAtomHeroIcon className="w-[72px] h-[72px] min-[390px]:w-[78px] min-[390px]:h-[78px] sm:w-[156px] sm:h-[156px] md:w-[186px] md:h-[186px] lg:w-[218px] lg:h-[218px]" />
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
                  {config.key === 'cbse' ? (
                    <>
                      CBSE Board &amp; Foundation{' '}
                      <span className="text-[#FCD34D] whitespace-nowrap">
                        (Classes 9–12)
                      </span>
                    </>
                  ) : config.key === 'neet' ? (
                    <>
                      NEET UG Medical Entrance{' '}
                      <span className="text-[#FCD34D] whitespace-nowrap">
                        2027-2028
                      </span>
                    </>
                  ) : config.key === 'foundation' ? (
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
                  {config.key === 'jee' &&
                    config.tracksHeading?.trim() === 'Choose Your Class & Stream'
                    ? 'JEE Courses'
                    : config.tracksHeading}
                </h2>
              </div>

              {/* Right: Filters Pill + Divider + Session, Class, Stream, Branch (Free Horizontal Scroll on Mobile) */}
              <div className="relative min-w-0 -mx-6 sm:mx-0 lg:w-auto">
                <div
                  ref={filterScrollRef}
                  data-studio-filter-bar="true"
                  style={{ WebkitOverflowScrolling: 'touch' }}
                  className="flex flex-nowrap items-center gap-x-3.5 sm:gap-x-4 pl-6 pr-8 sm:pl-0 sm:pr-6 lg:pr-0 min-w-0 overflow-x-auto overflow-y-hidden touch-pan-x overscroll-x-contain pb-1 -mb-1 lg:overflow-visible lg:flex-wrap lg:gap-y-2.5 lg:pb-0 lg:mb-0 lg:justify-end [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
                >
                  <button
                    type="button"
                    id="studio-filters-toggle"
                    aria-expanded={filtersOpen}
                    onClick={() => setFiltersOpen((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 h-[28px] px-2.5 rounded-full bg-white/90 hover:bg-white dark:bg-slate-900 border border-[#DCE5F2] dark:border-slate-700 text-[11.5px] font-semibold tracking-[0.01em] text-[#334155] dark:text-slate-200 hover:border-[#C2D1E5] dark:hover:border-slate-600 hover:text-[#0B1F4B] dark:hover:text-white transition-colors shrink-0 whitespace-nowrap cursor-pointer"
                  >
                    <SlidersHorizontal className="w-[13px] h-[13px] stroke-[1.8] text-[#475569] dark:text-slate-300 shrink-0" />
                    <span>Filters</span>
                  </button>

                  {filtersOpen && (
                    <>
                      <span
                        aria-hidden="true"
                        className="inline-block w-[1px] h-4 bg-[#CBD5E1] dark:bg-slate-700 shrink-0"
                      />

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
                                  onClick={() => setSelectedStream(selectedStream === st ? null : st)}
                                />
                              ))}
                            </React.Fragment>
                          ))}
                        </StudioFilterDropdown>
                      )}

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
                    </>
                  )}

                  {hasActiveStudioFilters && (
                    <button
                      type="button"
                      id="studio-reset-filters"
                      onClick={handleResetFilters}
                      className="inline-flex items-center gap-1 h-7 px-2.5 rounded-full bg-[#EFF5FF] hover:bg-[#E2ECFE] dark:bg-blue-950/60 dark:hover:bg-blue-900/70 border border-[#D4E3FC] dark:border-blue-800/60 text-[11px] font-semibold text-[#155EEF] dark:text-blue-400 transition-colors shrink-0 whitespace-nowrap cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3 stroke-[2]" />
                      <span>Reset</span>
                    </button>
                  )}
                </div>

                {/* Subtle Right-Edge Scroll Affordance (Mobile/Tablet Only, Hidden When Scrolled to End) */}
                {showFilterRightFade && (
                  <span
                    aria-hidden="true"
                    data-filter-scroll-fade="true"
                    className="pointer-events-none absolute inset-y-0 right-0 w-9 bg-gradient-to-l from-[#F6F8FC] via-[#F6F8FC]/85 to-transparent dark:from-slate-950 dark:via-slate-950/85 lg:hidden"
                  />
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
                const jeeTierStyle =
                  streamKey === 'JEE Main'
                    ? {
                        label: 'JEE MAIN',
                        wmMain: 'Main',
                        wmTopColor: 'rgba(21,94,239,0.48)',
                        wmMainColor: 'rgba(21,94,239,0.28)',
                        topBar: 'bg-gradient-to-r from-[#155EEF]/70 via-[#3B82F6]/85 to-[#155EEF]/70',
                        ribbonBg: 'linear-gradient(90deg, #1D4ED8 0%, #2457DB 100%)',
                        badge:
                          'bg-[#EEF5FF] border-[#C9DDFB] text-[#1D4ED8] dark:bg-blue-950/60 dark:border-blue-800/70 dark:text-blue-300',
                        titleHover: 'group-hover:text-[#155EEF] dark:group-hover:text-blue-400',
                        arrowHover: 'group-hover:text-[#155EEF] dark:group-hover:text-blue-400',
                      }
                    : streamKey === 'JEE'
                      ? {
                          label: 'JEE ADVANCE',
                          wmMain: 'Advance',
                          wmTopColor: 'rgba(79,70,229,0.48)',
                          wmMainColor: 'rgba(79,70,229,0.28)',
                          topBar: 'bg-gradient-to-r from-[#4F46E5]/70 via-[#6366F1]/85 to-[#4F46E5]/70',
                          ribbonBg: 'linear-gradient(90deg, #4338CA 0%, #4E44D6 100%)',
                          badge:
                            'bg-[#EEF2FF] border-[#CFD7FC] text-[#4338CA] dark:bg-indigo-950/60 dark:border-indigo-800/70 dark:text-indigo-300',
                          titleHover: 'group-hover:text-[#4338CA] dark:group-hover:text-indigo-400',
                          arrowHover: 'group-hover:text-[#4F46E5] dark:group-hover:text-indigo-400',
                        }
                      : streamKey === 'JEE Main+Adv.'
                        ? {
                            label: 'JEE MAIN + ADV.',
                            wmMain: 'Main+Adv.',
                            wmTopColor: 'rgba(180,83,9,0.48)',
                            wmMainColor: 'rgba(180,83,9,0.28)',
                            topBar: 'bg-gradient-to-r from-[#D97706]/65 via-[#F59E0B]/80 to-[#D97706]/65',
                            ribbonBg: 'linear-gradient(90deg, #B45309 0%, #C25E0A 100%)',
                            badge:
                              'bg-[#FEF9EC] border-[#F2DFAC] text-[#A16207] dark:bg-amber-950/60 dark:border-amber-800/70 dark:text-amber-300',
                            titleHover: 'group-hover:text-[#A16207] dark:group-hover:text-amber-400',
                            arrowHover: 'group-hover:text-[#D97706] dark:group-hover:text-amber-400',
                          }
                        : null;
                const jeeTargetLabel =
                  track.classGroup === 'Class 11' ? 'TARGET 2029' : 'TARGET 2028';

                return (
                  <Link
                    key={track.id}
                    href={buildStudioTrackHref(track.ctaHref)}
                    data-prime-course-card={track.id}
                    className={cn(
                      'group relative h-full bg-[linear-gradient(180deg,#FFFFFF_0%,#FAFDFE_52%,#F2F7FE_100%)] dark:from-slate-900 dark:via-slate-900 dark:to-slate-900/95 rounded-[16px] sm:rounded-[18px] border border-[#DCE5F2] dark:border-slate-800 px-5 pb-5 sm:px-[22px] sm:pb-[22px] shadow-[0_1px_2px_rgba(11,31,75,0.03),0_10px_24px_-18px_rgba(11,31,75,0.14),inset_0_1px_0_rgba(255,255,255,0.95)] hover:shadow-[0_16px_32px_-18px_rgba(11,31,75,0.18),0_4px_10px_-3px_rgba(11,31,75,0.05),inset_0_1px_0_rgba(255,255,255,0.98)] hover:-translate-y-[2px] transition-all duration-200 ease-out flex flex-col cursor-pointer outline-none focus:outline-none focus-visible:outline-none',
                      jeeTierStyle ? 'pt-[48px] sm:pt-[52px]' : 'pt-5 sm:pt-[22px]'
                    )}
                  >
                    {/* Inner clipped layer for rounded top stripe, corner ribbon, upper highlight & watermark */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[15px] sm:rounded-[17px]"
                    >
                      <span className="absolute inset-x-0 top-0 h-[72px] bg-[radial-gradient(ellipse_90%_80%_at_50%_0%,rgba(255,255,255,0.88)_0%,transparent_72%)]" />
                      {jeeTierStyle && (
                        <span className={cn('absolute top-0 inset-x-0 h-[2px]', jeeTierStyle.topBar)} />
                      )}
                      {jeeTierStyle && (
                        <div
                          data-target-ribbon="true"
                          style={{ filter: 'drop-shadow(0 1.5px 3px rgba(11,31,75,0.14))' }}
                          className="absolute top-0 left-0 z-10"
                        >
                          <div
                            style={{
                              background: jeeTierStyle.ribbonBg,
                              clipPath: 'polygon(0 0, 100% 0, calc(100% - 10px) 100%, 0 100%)',
                            }}
                            className="relative inline-flex items-center h-[24px] sm:h-[25px] pl-3.5 sm:pl-4 pr-[22px] sm:pr-[24px] rounded-tl-[15px] sm:rounded-tl-[17px] text-[9.5px] sm:text-[10px] font-bold uppercase tracking-[0.09em] leading-none text-white whitespace-nowrap select-none"
                          >
                            {/* Subtle folded facet aligned pixel-exact to the 10px angled right edge */}
                            <span
                              style={{
                                clipPath: 'polygon(0 0, 100% 0, 0 100%)',
                              }}
                              className="absolute top-0 right-0 bottom-0 w-[10px] bg-white/[0.16]"
                            />
                            <span className="absolute inset-x-0 bottom-0 h-[1px] bg-black/[0.08]" />
                            <span className="relative z-10">{jeeTargetLabel}</span>
                          </div>
                        </div>
                      )}
                      {jeeTierStyle && (
                        <div
                          data-tier-watermark="true"
                          className="absolute top-[14px] sm:top-[16px] right-5 sm:right-[22px] flex flex-col items-end text-right select-none"
                        >
                          <span
                            style={{ color: jeeTierStyle.wmTopColor }}
                            className="text-[9.5px] sm:text-[10.5px] font-[800] uppercase tracking-[0.26em] leading-none mb-[2px]"
                          >
                            JEE
                          </span>
                          <span
                            style={{ color: jeeTierStyle.wmMainColor }}
                            className="text-[18px] sm:text-[21px] font-[900] tracking-[0.005em] leading-[0.95] whitespace-nowrap"
                          >
                            {jeeTierStyle.wmMain}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Card Header: Primary Class Title & Info Below Corner Ribbon */}
                    <div className={cn('relative z-10 flex flex-col', jeeTierStyle ? 'md:min-h-[68px]' : 'md:min-h-[72px]')}>

                      <div className="flex flex-wrap items-center justify-between gap-x-2.5 gap-y-1.5">
                        <h3
                          className={cn(
                            'text-[18px] sm:text-[19px] font-[800] tracking-[-0.025em] text-[#071B44] dark:text-white leading-tight transition-colors min-w-0',
                            config.key !== 'jee' && 'uppercase',
                            jeeTierStyle
                              ? jeeTierStyle.titleHover
                              : 'group-hover:text-[#155EEF] dark:group-hover:text-blue-400'
                          )}
                        >
                          {config.key === 'jee'
                            ? track.title
                              .replace(/\s*[—–-]\s*JEE.*$/i, '')
                              .replace(/^CLASS XII PASS\b/i, 'Class 12th PASS')
                              .replace(/^CLASS XII\b/i, 'Class 12th')
                              .replace(/^CLASS XI\b/i, 'Class 11th')
                            : track.title}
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
                          config.key === 'jee'
                            ? 'text-[#334155] dark:text-slate-300'
                            : 'text-[11px] sm:text-[11.5px] tracking-[0.025em] text-[#475569] dark:text-slate-300 uppercase'
                        )}
                      >
                        {config.key === 'jee'
                          ? track.classGroup === 'Class 11'
                            ? 'Moving to Class 11th'
                            : track.classGroup === 'Class 12'
                              ? 'Moving to Class 12th'
                              : track.classGroup === 'Class 12 PASS'
                                ? 'Moving to Class 13th'
                                : track.audience
                          : track.audience}
                      </p>
                      {track.duration && (
                        <p
                          className={cn(
                            'mt-0.5 text-[11.5px] font-medium leading-[1.4]',
                            config.key === 'jee'
                              ? 'text-[#64748B] dark:text-slate-400'
                              : 'text-[11px] tracking-[0.02em] text-[#64748B] dark:text-slate-400 uppercase'
                          )}
                        >
                          {config.key === 'jee'
                            ? track.classGroup === 'Class 11'
                              ? 'Duration : 2 Years'
                              : 'Duration : 1 Year'
                            : track.duration}
                        </p>
                      )}
                    </div>

                    {/* Card Content: Typography-Led Feature List with Subtle Row Dividers (Zero Repeated Icons on JEE) */}
                    <div className="relative z-10 mt-3.5 pt-3.5 border-t border-[#E4ECF6] dark:border-slate-800 flex-1">
                      <ul
                        className={
                          config.key === 'jee'
                            ? 'divide-y divide-[#E8EFF8] dark:divide-slate-800/80'
                            : 'space-y-2.5'
                        }
                      >
                        {track.highlights.map((point) => (
                          <li
                            key={point}
                            className={
                              config.key === 'jee'
                                ? 'py-2 first:pt-0 last:pb-0 text-[13px] font-normal text-[#334155] dark:text-slate-300 leading-[1.52]'
                                : 'flex items-start gap-2.5 text-[13px] font-normal text-[#334155] dark:text-slate-300 leading-[1.55]'
                            }
                          >
                            {config.key !== 'jee' && (
                              <span
                                className="w-[18px] h-[18px] rounded-full flex items-center justify-center shrink-0 mt-[2px] bg-[#E8F1FF] ring-1 ring-[#155EEF]/10 dark:bg-blue-950/70 text-[#155EEF] dark:text-blue-400"
                                aria-hidden="true"
                              >
                                <Check className="w-2.5 h-2.5 stroke-[2.75]" />
                              </span>
                            )}
                            <span className={config.key === 'jee' ? 'block' : 'min-w-0'}>
                              {point}
                            </span>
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
