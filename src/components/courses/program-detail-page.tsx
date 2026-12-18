'use client';

import React, { useEffect, useState } from 'react';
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
      viewBox="0 0 280 185"
      fill="none"
      aria-hidden="true"
      className="w-[170px] md:w-[205px] lg:w-[230px] h-auto shrink-0 select-none"
    >
      {/* Ground ellipse */}
      <ellipse cx="145" cy="166" rx="108" ry="9" fill="#050D21" opacity="0.45" />
      {/* Back Card (Dark Royal Obsidian NCERT & Curriculum Board) */}
      <rect x="64" y="18" width="166" height="128" rx="14" fill="#060F26" stroke="#334155" strokeWidth="1.5" />
      <rect x="70" y="24" width="154" height="116" rx="9" fill="url(#cbsePremScreenGrad)" />
      <rect x="70" y="24" width="154" height="24" rx="9" fill="#0B1F4B" opacity="0.9" />
      <circle cx="84" cy="36" r="3.5" fill="#FBBF24" />
      <rect x="94" y="33" width="66" height="5.5" rx="2.75" fill="#93C5FD" opacity="0.65" />

      {/* Syllabus rows */}
      <rect x="84" y="60" width="17" height="17" rx="5" fill="#FBBF24" fillOpacity="0.16" stroke="#FBBF24" strokeOpacity="0.45" strokeWidth="1.2" />
      <path d="M89 68.5L91.8 71.3L96.5 65.5" stroke="#FCD34D" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="110" y="62" width="92" height="5.5" rx="2.75" fill="#FFFFFF" opacity="0.9" />
      <rect x="110" y="71.5" width="62" height="4" rx="2" fill="#93C5FD" opacity="0.6" />

      <rect x="84" y="87" width="17" height="17" rx="5" fill="#10B981" fillOpacity="0.16" stroke="#34D399" strokeOpacity="0.45" strokeWidth="1.2" />
      <path d="M89 95.5L91.8 98.3L96.5 92.5" stroke="#34D399" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="110" y="89" width="84" height="5.5" rx="2.75" fill="#FFFFFF" opacity="0.9" />
      <rect x="110" y="98.5" width="52" height="4" rx="2" fill="#93C5FD" opacity="0.6" />

      <rect x="84" y="114" width="17" height="17" rx="5" fill="#38BDF8" fillOpacity="0.16" stroke="#38BDF8" strokeOpacity="0.45" strokeWidth="1.2" />
      <path d="M89 122.5L91.8 125.3L96.5 119.5" stroke="#7DD3FC" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="110" y="116" width="74" height="5.5" rx="2.75" fill="#FFFFFF" opacity="0.9" />
      <rect x="110" y="125.5" width="46" height="4" rx="2" fill="#93C5FD" opacity="0.6" />

      {/* Open Books stack bottom-left */}
      <g>
        <rect x="20" y="138" width="76" height="16" rx="4" fill="#1D4ED8" />
        <rect x="25" y="142" width="52" height="8" rx="2" fill="#DBEAFE" />
        <rect x="28" y="122" width="66" height="16" rx="4" fill="#F59E0B" />
        <rect x="33" y="126" width="46" height="8" rx="2" fill="#FEF3C7" />
      </g>

      {/* Top-right floating gold graduation badge */}
      <rect x="206" y="38" width="46" height="46" rx="12" fill="url(#cbsePremGoldGrad)" />
      <path d="M229 52L215 58.5L229 65L243 58.5L229 52Z" fill="#0B1F4B" />
      <path d="M220 62V69.5C220 71.5 224 73.5 229 73.5C234 73.5 238 71.5 238 69.5V62L229 66.2L220 62Z" fill="#1E3A8A" />

      <defs>
        <linearGradient id="cbsePremScreenGrad" x1="70" y1="24" x2="224" y2="140" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0F2764" />
          <stop offset="1" stopColor="#1D4ED8" />
        </linearGradient>
        <linearGradient id="cbsePremGoldGrad" x1="206" y1="38" x2="252" y2="84" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FDE68A" />
          <stop offset="1" stopColor="#F59E0B" />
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
          className="h-[46px] w-full rounded-lg bg-[#F8FAFC] dark:bg-slate-900/60 px-3 flex flex-col justify-center opacity-75 select-none"
        >
          <span className="text-[9.5px] font-semibold uppercase tracking-[0.08em] text-[#64748B] dark:text-slate-500 leading-none mb-1">
            {label}
          </span>
          <span className="flex items-center gap-1.5 text-[12.5px] sm:text-[13px] font-medium text-slate-500 dark:text-slate-400 truncate">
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
                'group h-[46px] w-full rounded-lg px-3 text-left flex flex-col justify-center transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-[#155EEF]/25 cursor-pointer',
                active
                  ? 'bg-[#F2F6FC] dark:bg-blue-950/50'
                  : 'bg-[#F8FAFC]/80 sm:bg-transparent dark:bg-slate-800/40 dark:sm:bg-transparent hover:bg-[#F4F7FB] dark:hover:bg-slate-800/70'
              )}
            >
              <span
                className={cn(
                  'text-[9.5px] font-semibold uppercase tracking-[0.08em] leading-none mb-1 transition-colors',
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
                        : 'text-[#64748B] dark:text-slate-400'
                    )}
                  />
                  <span
                    className={cn(
                      'text-[12.5px] sm:text-[13px] truncate leading-tight',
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
                    'w-3.5 h-3.5 shrink-0 stroke-[1.85] transition-colors duration-150',
                    active ? 'text-[#155EEF] dark:text-blue-400' : 'text-slate-400'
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
            ? 'max-w-[1160px] px-3 sm:px-6 pt-2.5 sm:pt-3.5 space-y-5 sm:space-y-6'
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
            className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#081636] via-[#0E2457] to-[#16367D] border border-[#1E3A8A]/45 px-3.5 py-3.5 sm:px-6 sm:py-5 shadow-[0_12px_30px_-14px_rgba(11,31,75,0.36),inset_0_1px_0_0_rgba(255,255,255,0.12)]"
          >
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(circle,_rgba(251,191,36,0.14)_1px,_transparent_1px)] [background-size:18px_18px] opacity-35 pointer-events-none"
            />
            <div
              aria-hidden="true"
              className="hidden sm:block absolute -right-10 -top-12 w-[380px] h-[230px] rounded-full bg-[radial-gradient(circle,_rgba(251,191,36,0.14)_0%,_rgba(251,191,36,0)_70%)] pointer-events-none"
            />

            <div className="relative z-10 flex items-center justify-between gap-6 lg:gap-10">
              <div className="min-w-0 flex-1 max-w-2xl space-y-2.5 sm:space-y-3">
                <div
                  aria-hidden="true"
                  className="w-10 h-1 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-200"
                />

                <h1 className="text-[21px] sm:text-[28px] lg:text-[31px] font-extrabold tracking-[-0.02em] text-white leading-[1.16]">
                  {config.key === 'cbse' ? (
                    <>
                      CBSE Board &amp; Foundation{' '}
                      <span className="text-amber-300 whitespace-nowrap">
                        (Classes 9–12)
                      </span>
                    </>
                  ) : config.key === 'jee' ? (
                    <>
                      JEE Main &amp; Advanced{' '}
                      <span className="text-amber-300 whitespace-nowrap">
                        (Classes 11–12 &amp; Pass)
                      </span>
                    </>
                  ) : config.key === 'neet' ? (
                    <>
                      NEET UG Medical Entrance{' '}
                      <span className="text-amber-300 whitespace-nowrap">
                        (Classes 11–12 &amp; Pass)
                      </span>
                    </>
                  ) : config.key === 'foundation' ? (
                    <>
                      Foundation Classroom Program{' '}
                      <span className="text-amber-300 whitespace-nowrap">
                        (Classes 9 &amp; 10)
                      </span>
                    </>
                  ) : config.key === 'pre-foundation' ? (
                    <>
                      Pre-Foundation Program{' '}
                      <span className="text-amber-300 whitespace-nowrap">
                        (Classes 6, 7 &amp; 8)
                      </span>
                    </>
                  ) : (
                    config.title
                  )}
                </h1>

                <p className="text-[13px] sm:text-[15px] text-slate-300 leading-[1.6] max-w-xl">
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

                <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-3 pt-1.5">
                  <Link
                    href="/book-demo"
                    className="inline-flex items-center justify-center gap-1.5 h-10 sm:h-11 px-3 sm:px-5.5 rounded-xl bg-gradient-to-b from-amber-300 to-amber-400 hover:from-amber-200 hover:to-amber-300 text-[#0B1F4B] text-[12px] sm:text-[13px] font-extrabold shadow-[0_8px_22px_-6px_rgba(251,191,36,0.45)] transition-all whitespace-nowrap"
                  >
                    <span>Book Free Demo</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </Link>
                  <Link
                    href="/student-enquiry"
                    className="inline-flex items-center justify-center gap-1.5 h-10 sm:h-11 px-3 sm:px-5 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/20 text-white text-[12px] sm:text-[13px] font-semibold backdrop-blur-xs transition-all whitespace-nowrap"
                  >
                    <span>Student Enquiry</span>
                  </Link>
                </div>
              </div>

              <div data-studio-hero-illustration="true" className="hidden sm:flex items-center justify-center shrink-0">
                <StudioBoardIllustration />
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
        <section className="space-y-4">
          {isStudio ? (
            <div className="space-y-3.5">
              {/* Section Heading + Live Course Count & Reset */}
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5">
                  <span
                    className={cn('w-1 h-4 rounded-full shrink-0', accent.accentBar)}
                    aria-hidden="true"
                  />
                  <h2 className="text-[18px] sm:text-[21px] font-bold text-[#0B1F4B] dark:text-white tracking-[-0.015em] leading-snug">
                    {config.tracksHeading}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
                  <span
                    data-classroom-only-badge="true"
                    className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full bg-[#0B1F4B] dark:bg-slate-800 text-white text-[11px] font-semibold tracking-[0.01em] whitespace-nowrap"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FBBF24] shrink-0" aria-hidden="true" />
                    <span>Classroom Program</span>
                  </span>
                  <span className="inline-flex items-center h-7 px-2.5 rounded-full bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 text-[11px] font-semibold text-[#52627A] dark:text-slate-300 tabular-nums whitespace-nowrap">
                    {visibleTracks.length} {visibleTracks.length === 1 ? 'Course' : 'Courses'}
                  </span>
                  {hasActiveStudioFilters && (
                    <button
                      type="button"
                      id="studio-reset-filters"
                      onClick={handleResetFilters}
                      className="inline-flex items-center gap-1 h-7 px-2.5 rounded-full bg-[#F2F6FC] hover:bg-[#E6EEF9] dark:bg-blue-950/60 dark:hover:bg-blue-900/70 text-[11px] font-semibold text-[#155EEF] dark:text-blue-400 transition-colors shrink-0 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3 stroke-[2]" />
                      <span>Reset</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Unified Inline Dropdown Filter Bar (Classroom Only, No Popup) */}
              <div
                data-studio-filter-bar="true"
                className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-xl p-1 sm:p-1.5 shadow-[0_1px_2px_rgba(11,31,75,0.03)]"
              >
                <div
                  className={cn(
                    'grid gap-1 sm:gap-0 sm:divide-x sm:divide-[#EDF1F7] dark:sm:divide-slate-800',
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
                    className="group relative h-full bg-white dark:bg-slate-900 rounded-2xl border border-[#E2E8F0] dark:border-slate-800 p-5 sm:p-6 shadow-[0_1px_2px_rgba(11,31,75,0.03),0_4px_12px_-8px_rgba(11,31,75,0.06)] hover:border-[#C2D0E3] dark:hover:border-slate-700 hover:shadow-[0_10px_24px_-12px_rgba(11,31,75,0.12)] hover:-translate-y-0.5 transition-all duration-200 flex flex-col cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#155EEF]/30"
                  >
                    {/* Card Header */}
                    <div>
                      <div className="flex items-center justify-between gap-2.5">
                        <span className="inline-flex items-center gap-1.5 h-6 px-2.5 rounded-full bg-[#0B1F4B] dark:bg-slate-800 text-white text-[10px] font-bold uppercase tracking-[0.08em] whitespace-nowrap shrink-0">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#FBBF24] shrink-0" aria-hidden="true" />
                          <span>{modeBadgeLabel}</span>
                        </span>

                        <span
                          aria-hidden="true"
                          className="w-7 h-7 rounded-full bg-[#F8FAFC] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 text-[#64748B] group-hover:bg-[#0B1F4B] group-hover:border-[#0B1F4B] group-hover:text-white flex items-center justify-center shrink-0 transition-colors duration-200"
                        >
                          <ArrowUpRight className="w-3.5 h-3.5 stroke-[2]" />
                        </span>
                      </div>

                      <div className="mt-3.5">
                        <h3 className="text-[15.5px] sm:text-[16.5px] font-bold tracking-[-0.015em] text-[#0B1F4B] dark:text-white leading-[1.3] uppercase">
                          {track.title}
                        </h3>
                        <p className="mt-1.5 text-[11px] font-semibold tracking-[0.02em] text-[#52627A] dark:text-slate-300 uppercase leading-[1.4]">
                          {track.audience}
                        </p>
                        {track.duration && (
                          <p className="mt-0.5 text-[10.5px] font-medium tracking-[0.02em] text-[#7A88A1] dark:text-slate-400 uppercase leading-[1.4]">
                            {track.duration}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Card Content */}
                    <div className="mt-4 pt-0.5 flex-1">
                      <ul className="space-y-2.5">
                        {track.highlights.map((point) => (
                          <li
                            key={point}
                            className="flex items-start gap-2.5 text-[12.5px] sm:text-[13px] font-normal text-[#3B4963] dark:text-slate-300 leading-[1.5]"
                          >
                            <span
                              className="w-4 h-4 rounded-full bg-[#EFF5FF] dark:bg-blue-950/60 text-[#155EEF] dark:text-blue-400 flex items-center justify-center shrink-0 mt-[2px]"
                              aria-hidden="true"
                            >
                              <Check className="w-2.5 h-2.5 stroke-[2.5]" />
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
