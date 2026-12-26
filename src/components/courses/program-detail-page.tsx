'use client';

import React, { useEffect, useState } from 'react';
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
  icon: Icon,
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
  icon: React.ComponentType<{ className?: string }>;
  wrapperClassName?: string;
  contentClassName?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={cn('min-w-0 sm:px-1 first:sm:pl-0 last:sm:pr-0', wrapperClassName)}>
      {disabled ? (
        <div
          id={id}
          aria-disabled="true"
          className="h-[50px] w-full rounded-[9px] bg-[#F8FAFC] dark:bg-slate-900/60 px-3 sm:px-3.5 flex flex-col justify-center opacity-75 select-none"
        >
          <span className="text-[10px] font-semibold uppercase tracking-[0.07em] text-[#64748B] dark:text-slate-500 leading-none mb-1.5">
            {label}
          </span>
          <span className="flex items-center gap-1.5 text-[13px] font-medium text-slate-500 dark:text-slate-400 truncate">
            <Icon className="w-3.5 h-3.5 shrink-0 stroke-[1.8]" />
            <span className="truncate">{disabledValue || valueLabel}</span>
          </span>
        </div>
      ) : (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              id={id}
              className={cn(
                'group h-[50px] w-full rounded-[9px] px-3 sm:px-3.5 text-left flex flex-col justify-center transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-[#155EEF]/25 cursor-pointer',
                active
                  ? 'bg-[#F1F6FF] dark:bg-blue-950/50 border border-[#D4E3FC] sm:border-transparent dark:border-blue-800/60'
                  : 'bg-[#F8FAFC] sm:bg-transparent dark:bg-slate-800/40 dark:sm:bg-transparent border border-[#EEF2F8] sm:border-transparent dark:border-slate-800 hover:bg-[#F4F7FB] dark:hover:bg-slate-800/70'
              )}
            >
              <span
                className={cn(
                  'text-[10px] font-semibold uppercase tracking-[0.07em] leading-none mb-1.5 transition-colors',
                  active
                    ? 'text-[#155EEF] dark:text-blue-400'
                    : 'text-[#64748B] dark:text-slate-400 group-hover:text-[#475569]'
                )}
              >
                {label}
              </span>
              <span className="w-full flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 min-w-0">
                  <Icon
                    className={cn(
                      'w-3.5 h-3.5 shrink-0 stroke-[1.8] transition-colors',
                      active
                        ? 'text-[#155EEF] dark:text-blue-400'
                        : 'text-[#64748B] dark:text-slate-400 group-hover:text-[#334155]'
                    )}
                  />
                  <span
                    className={cn(
                      'text-[13px] truncate leading-tight',
                      active
                        ? 'font-bold text-[#0B1F4B] dark:text-white'
                        : 'font-semibold text-[#0B1F4B] dark:text-slate-100'
                    )}
                  >
                    {valueLabel}
                  </span>
                </span>
                <ChevronDown
                  className={cn(
                    'w-3.5 h-3.5 shrink-0 stroke-[1.9] transition-colors duration-150',
                    active
                      ? 'text-[#155EEF] dark:text-blue-400'
                      : 'text-slate-400 group-hover:text-slate-600'
                  )}
                />
              </span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className={cn(
              'min-w-[200px] bg-white dark:bg-slate-900 border-[#E2E8F0] dark:border-slate-800 rounded-xl p-1.5 shadow-lg z-50',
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
  const [session, setSession] = useState<string>('2026–27');
  const [selectedStream, setSelectedStream] = useState<StreamOption | null>(null);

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
    setSession('2026–27');
    setSelectedClass('All');
    setSelectedStream(null);
  };

  const hasActiveStudioFilters =
    selectedCenter !== null ||
    session !== '2026–27' ||
    selectedClass !== 'All' ||
    selectedStream !== null;

  const streamGroups =
    config.key === 'foundation' || config.key === 'pre-foundation'
      ? []
      : resolveCatalogStreamGroupsForClass(catalog, selectedClass, config.key);
  const availableStudioStreams = streamGroups.flatMap((g) => g.items);
  const showStreamControl = availableStudioStreams.length > 1 || selectedStream !== null;

  const visibleTracks = config.tracks.filter((track) => {
    const matchesMode = track.modes.includes('Offline');
    const matchesClass = !showClassTabs || selectedClass === 'All' || track.classGroup === selectedClass;
    const matchesStream =
      !isStudio || !selectedStream || Boolean(track.streams?.includes(selectedStream));
    return matchesMode && matchesClass && matchesStream;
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
          'mx-auto',
          isStudio
            ? 'max-w-[1160px] px-4 sm:px-6 pt-3 sm:pt-5 space-y-6 sm:space-y-7'
            : cn(
                'max-w-5xl px-4 sm:px-6',
                config.hideTopBar ? 'pt-4 sm:pt-6 space-y-6 sm:space-y-8' : 'pt-5 sm:pt-8 space-y-7 sm:space-y-9'
              )
        )}
      >
        {/* Top Back Navigation */}
        {!config.hideTopBar && (
          <div className="flex items-center justify-between gap-3">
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
                  ) : config.key === 'jee' ? (
                    <>
                      JEE Main &amp; Advanced{' '}
                      <span className="text-[#FCD34D] whitespace-nowrap">
                        2027-2028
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
                  {config.key === 'jee' &&
                  config.subtitle?.trim() ===
                    'Structured Physics, Chemistry, and Mathematics batches for Class 11, Class 12, and Class 12 PASS students targeting JEE, JEE Main, and JEE Main+Adv.'
                    ? 'IDL ensures to provide quality education for the optimum results and success of students, so far, we have acquired remarkable selection ratios in competitive exams.'
                    : config.subtitle}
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
                {config.key === 'jee' ? (
                  <div className="relative w-[225px] md:w-[275px] lg:w-[315px] aspect-[4/3] -my-5 md:-my-6 lg:-my-8 -mr-2 lg:-mr-4 pointer-events-none select-none">
                    <Image
                      src="/images/jee-hero-illustration.jpg"
                      alt="JEE Physics, Chemistry and Mathematics illustration"
                      fill
                      priority
                      sizes="(min-width: 1024px) 315px, (min-width: 768px) 275px, 225px"
                      className="object-contain [mask-image:radial-gradient(ellipse_48%_46%_at_51%_50%,black_68%,transparent_100%)] [-webkit-mask-image:radial-gradient(ellipse_48%_46%_at_51%_50%,black_68%,transparent_100%)]"
                    />
                  </div>
                ) : (
                  <StudioBoardIllustration />
                )}
              </div>
            </div>
          </section>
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

        {/* Programs / Batches Section */}
        <section className="space-y-4 sm:space-y-5">
          {isStudio ? (
            <div className="space-y-4">
              {/* Section Heading + Live Course Count & Reset */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span
                    className={cn('w-[3px] h-5 rounded-full shrink-0', accent.accentBar)}
                    aria-hidden="true"
                  />
                  <h2 className="text-[19px] sm:text-[22px] font-bold text-[#0B1F4B] dark:text-white tracking-[-0.02em] leading-snug">
                    {config.key === 'jee' &&
                    config.tracksHeading?.trim() === 'Choose Your Class & Stream'
                      ? 'Best Classroom Program For JEE Preparation'
                      : config.tracksHeading}
                  </h2>
                </div>

                {hasActiveStudioFilters && (
                  <button
                    type="button"
                    id="studio-reset-filters"
                    onClick={handleResetFilters}
                    className="inline-flex items-center gap-1 h-7 px-2.5 rounded-full bg-[#EFF5FF] hover:bg-[#E2ECFE] dark:bg-blue-950/60 dark:hover:bg-blue-900/70 border border-[#D4E3FC] dark:border-blue-800/60 text-[11px] font-semibold text-[#155EEF] dark:text-blue-400 transition-colors shrink-0 sm:ml-auto cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3 stroke-[2]" />
                    <span>Reset</span>
                  </button>
                )}
              </div>

              {/* Unified Inline Dropdown Filter Bar (Classroom Only, No Popup) */}
              <div
                data-studio-filter-bar="true"
                className="bg-white dark:bg-slate-900 border border-[#DCE4F0] dark:border-slate-800 rounded-[14px] p-1.5 shadow-[0_1px_3px_rgba(11,31,75,0.035)]"
              >
                <div
                  className={cn(
                    'grid gap-1.5 sm:gap-0 sm:divide-x sm:divide-[#E8EEF6] dark:sm:divide-slate-800',
                    showStreamControl
                      ? 'grid-cols-2 sm:grid-cols-4'
                      : 'grid-cols-2 sm:grid-cols-3'
                  )}
                >
                  {/* 1. Delhi Branch Dropdown */}
                  <StudioFilterDropdown
                    id="studio-center-selector"
                    label="Delhi Branch"
                    valueLabel={selectedCenter || 'All Branches'}
                    active={selectedCenter !== null}
                    icon={MapPin}
                  >
                    <FilterMenuOption
                      label="All Branches"
                      active={selectedCenter === null}
                      onClick={() => setSelectedCenter(null)}
                    />
                    {activeBranches.map((branch) => (
                      <FilterMenuOption
                        key={branch.id}
                        label={branch.name}
                        active={selectedCenter === branch.name}
                        onClick={() => setSelectedCenter(branch.name)}
                      />
                    ))}
                  </StudioFilterDropdown>

                  {/* 3. Class Dropdown */}
                  <StudioFilterDropdown
                    id="studio-class-pill"
                    label="Class"
                    valueLabel={selectedClass !== 'All' ? selectedClass : 'All Classes'}
                    active={selectedClass !== 'All'}
                    icon={GraduationCap}
                  >
                    <FilterMenuOption
                      label="All Classes"
                      active={selectedClass === 'All'}
                      onClick={() => handleSelectClass('All')}
                    />
                    {programClasses.map((cls) => (
                      <FilterMenuOption
                        key={cls}
                        label={cls}
                        active={selectedClass === cls}
                        onClick={() => handleSelectClass(cls)}
                      />
                    ))}
                  </StudioFilterDropdown>

                  {/* 4. Stream Dropdown (when applicable) */}
                  {showStreamControl && (
                    <StudioFilterDropdown
                      id="studio-stream-pill"
                      label="Stream"
                      valueLabel={
                        selectedStream ? formatStreamOptionLabel(selectedStream) : 'All Streams'
                      }
                      active={selectedStream !== null}
                      icon={Layers}
                      contentClassName="min-w-[220px]"
                    >
                      <FilterMenuOption
                        label="All Streams"
                        active={selectedStream === null}
                        onClick={() => setSelectedStream(null)}
                      />
                      {streamGroups.map((group) => (
                        <React.Fragment key={group.label}>
                          <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
                          <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                            {group.label}
                          </div>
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

                  {/* 4. Session Dropdown */}
                  <StudioFilterDropdown
                    id="studio-session-pill"
                    label="Session"
                    valueLabel={session}
                    active={session !== '2026–27'}
                    icon={Calendar}
                    wrapperClassName={!showStreamControl ? 'col-span-2 sm:col-span-1' : undefined}
                  >
                    {STUDIO_SESSIONS.map((item) => (
                      <FilterMenuOption
                        key={item}
                        label={`Session: ${item}`}
                        active={session === item}
                        onClick={() => setSession(item)}
                      />
                    ))}
                  </StudioFilterDropdown>
                </div>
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
          <div className={cn('grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3', isStudio ? 'gap-4 sm:gap-5' : 'gap-4')}>
            {visibleTracks.map((track) => {
              if (isStudio) {
                const modeBadgeLabel = 'CLASSROOM';

                return (
                  <Link
                    key={track.id}
                    href={buildStudioTrackHref(track.ctaHref)}
                    data-prime-course-card={track.id}
                    className="group relative h-full bg-white dark:bg-slate-900 rounded-[16px] border border-[#DCE4F0] dark:border-slate-800 p-5 sm:p-[22px] shadow-[0_1px_2px_rgba(11,31,75,0.03),0_6px_18px_-14px_rgba(11,31,75,0.12)] hover:border-[#A8C1E8] dark:hover:border-blue-700/70 hover:shadow-[0_14px_30px_-16px_rgba(11,31,75,0.16)] hover:-translate-y-[2px] transition-all duration-200 flex flex-col cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#155EEF]/30"
                  >
                    {/* Card Header */}
                    <div className="flex flex-col">
                      <div className="flex items-center justify-between gap-2.5">
                        <span className="inline-flex items-center gap-1.5 h-[24px] px-2.5 rounded-full bg-[#F1F5FB] dark:bg-slate-800 border border-[#E0E8F5] dark:border-slate-700 text-[#0B1F4B] dark:text-slate-200 text-[10px] font-bold uppercase tracking-[0.07em] whitespace-nowrap shrink-0">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B] shrink-0" aria-hidden="true" />
                          <span>{modeBadgeLabel}</span>
                        </span>

                        <span
                          aria-hidden="true"
                          className="w-8 h-8 rounded-full bg-[#F8FAFC] dark:bg-slate-800/80 border border-[#E2E8F0] dark:border-slate-700 text-[#475569] group-hover:bg-[#0B1F4B] group-hover:border-[#0B1F4B] group-hover:text-white flex items-center justify-center shrink-0 transition-all duration-200"
                        >
                          <ArrowUpRight className="w-3.5 h-3.5 stroke-[2] transition-transform duration-200 group-hover:translate-x-[0.5px] group-hover:-translate-y-[0.5px]" />
                        </span>
                      </div>

                      <div className="mt-4 md:min-h-[82px]">
                        <h3 className="text-[16.5px] sm:text-[17.5px] font-bold tracking-[-0.02em] text-[#0B1F4B] dark:text-white leading-[1.28] uppercase group-hover:text-[#155EEF] dark:group-hover:text-blue-400 transition-colors">
                          {track.title}
                        </h3>
                        <p className="mt-2 text-[11px] sm:text-[11.5px] font-semibold tracking-[0.025em] text-[#475569] dark:text-slate-300 uppercase leading-[1.45]">
                          {track.audience}
                        </p>
                        {track.duration && (
                          <p className="mt-0.5 text-[11px] font-medium tracking-[0.02em] text-[#64748B] dark:text-slate-400 uppercase leading-[1.4]">
                            {track.duration}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Card Content */}
                    <div className="mt-4 pt-4 border-t border-[#EEF2F8] dark:border-slate-800 flex-1">
                      <ul className="space-y-3">
                        {track.highlights.map((point) => (
                          <li
                            key={point}
                            className="flex items-start gap-2.5 text-[13px] font-normal text-[#334155] dark:text-slate-300 leading-[1.55]"
                          >
                            <span
                              className="w-[18px] h-[18px] rounded-full bg-[#EDF4FF] dark:bg-blue-950/70 text-[#155EEF] dark:text-blue-400 flex items-center justify-center shrink-0 mt-[2px]"
                              aria-hidden="true"
                            >
                              <Check className="w-2.5 h-2.5 stroke-[2.75]" />
                            </span>
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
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
  );
}
