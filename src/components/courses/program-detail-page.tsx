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
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  GraduationCap,
  Layers,
  MapPin,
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  formatStreamOptionLabel,
  getClassesForProgram,
  getStreamGroupsForClass,
  getStreamsForClass,
  STUDIO_CENTERS,
  STUDIO_SESSIONS,
  STUDIO_STATES,
  type DeliveryMode,
  type ProgramKey,
  type ProgramPageConfig,
  type StreamOption,
} from './program-catalog';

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
  ProgramKey,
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
};

const CENTERS = STUDIO_CENTERS.map((c) => c.name);

export function ProgramDetailPage({ config }: { config: ProgramPageConfig }) {
  const [selectedMode, setSelectedMode] = useState<DeliveryMode>('All');
  const [selectedClass, setSelectedClass] = useState<string>('All');
  const [selectedState, setSelectedState] = useState<string>('Delhi');
  const [selectedCenter, setSelectedCenter] = useState<string | null>(null);
  const [session, setSession] = useState<string>('2026–27');
  const [selectedStream, setSelectedStream] = useState<StreamOption | null>(null);
  const [filterModalOpen, setFilterModalOpen] = useState(false);

  const accent = ACCENT_MAP[config.key];
  const HeroIcon = accent.Icon;
  const isStudio = config.heroVariant === 'studio';
  const showClassTabs = config.key === 'cbse' || isStudio;
  const programClasses = getClassesForProgram(config.key);

  useEffect(() => {
    if (!isStudio || typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const allowedClasses = getClassesForProgram(config.key);
    const allowedStreams = getStreamsForClass('All', config.key);

    const stateParam = params.get('state');
    if (stateParam) {
      const matchedState = STUDIO_STATES.find((s) => s.toLowerCase() === stateParam.toLowerCase());
      setSelectedState(matchedState || 'Delhi');
    } else {
      setSelectedState('Delhi');
    }

    const centerParam = params.get('center');
    if (centerParam) {
      const matchedCenter = STUDIO_CENTERS.find(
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

    const modeParam = params.get('mode');
    if (modeParam) {
      const lower = modeParam.toLowerCase();
      if (lower.includes('online')) setSelectedMode('Online');
      else if (lower.includes('hybrid')) setSelectedMode('Hybrid');
      else if (lower.includes('offline') || lower.includes('class')) setSelectedMode('Offline');
    }
  }, [config.key, isStudio]);

  const handleSelectState = (nextState: string) => {
    setSelectedState(nextState);
    setSelectedCenter(null);
  };

  const handleSelectClass = (nextClass: string) => {
    setSelectedClass(nextClass);
    const allowedStreams = getStreamsForClass(nextClass, config.key);
    if (selectedStream && !allowedStreams.includes(selectedStream)) {
      setSelectedStream(null);
    }
  };

  const handleResetFilters = () => {
    setSelectedState('Delhi');
    setSelectedCenter(null);
    setSession('2026–27');
    setSelectedClass('All');
    setSelectedStream(null);
    setSelectedMode('All');
  };

  const hasActiveStudioFilters =
    selectedState !== 'Delhi' ||
    selectedCenter !== null ||
    session !== '2026–27' ||
    selectedClass !== 'All' ||
    selectedStream !== null;

  const streamGroups = getStreamGroupsForClass(selectedClass, config.key);
  const availableStudioStreams = getStreamsForClass(selectedClass, config.key);
  const showStreamControl = availableStudioStreams.length > 0 || selectedStream !== null;

  const visibleTracks = config.tracks.filter((track) => {
    const matchesMode = selectedMode === 'All' || track.modes.includes(selectedMode);
    const matchesClass = !showClassTabs || selectedClass === 'All' || track.classGroup === selectedClass;
    const matchesStream =
      !isStudio || !selectedStream || Boolean(track.streams?.includes(selectedStream));
    return matchesMode && matchesClass && matchesStream;
  });

  const buildStudioTrackHref = (baseHref: string) => {
    const [pathname, rawQuery = ''] = baseHref.split('?');
    const params = new URLSearchParams(rawQuery);
    if (selectedState !== 'Delhi') params.set('state', selectedState);
    if (selectedCenter) params.set('center', selectedCenter);
    if (session !== '2026–27') params.set('session', session);
    if (selectedMode !== 'All') params.set('mode', selectedMode);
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
            <div className="space-y-4">
              {/* Top State & Center / Branch Selector Bar */}
              <div
                data-studio-location-bar="true"
                className="flex flex-wrap items-center gap-2 sm:gap-3.5 pb-4 border-b border-slate-200/80 dark:border-slate-800"
              >
                {/* State Selector Dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      id="studio-state-selector"
                      className="h-[36px] sm:h-[40px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl px-2.5 sm:px-3.5 flex items-center gap-2 sm:gap-2.5 shadow-2xs hover:border-slate-300 dark:hover:border-slate-600 transition-all outline-none focus:ring-2 focus:ring-blue-500/20 shrink-0 cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-1.5 text-[#2563EB] dark:text-blue-400 font-extrabold text-[10px] sm:text-[11px] tracking-wider uppercase shrink-0">
                        <span className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-blue-100 dark:bg-blue-950 flex items-center justify-center">
                          <Building2 className="w-2.5 h-2.5 text-[#2563EB]" />
                        </span>
                        <span>STATE</span>
                      </span>
                      <span className="text-[12.5px] sm:text-[14px] font-bold text-[#0B1F4B] dark:text-white">
                        {selectedState}
                      </span>
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="start"
                    className="w-48 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 p-1.5 shadow-xl rounded-xl z-50"
                  >
                    {STUDIO_STATES.map((st) => (
                      <DropdownMenuItem
                        key={st}
                        onClick={() => handleSelectState(st)}
                        className={cn(
                          'flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer text-xs font-semibold',
                          selectedState === st
                            ? 'bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400 font-bold'
                            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                        )}
                      >
                        <span className="font-bold">{st}</span>
                        {selectedState === st && <Check className="w-4 h-4 text-[#2563EB]" />}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>

                {/* Center / Branch Selector */}
                {selectedState === 'Bihar' ? (
                  <div
                    className="h-[36px] sm:h-[40px] bg-slate-100 dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-800 rounded-xl px-2.5 sm:px-3.5 flex items-center gap-2 sm:gap-2.5 opacity-60 cursor-not-allowed select-none shrink-0"
                    title="Offline branches are currently not available in Bihar"
                  >
                    <span className="inline-flex items-center gap-1.5 text-slate-400 dark:text-slate-500 font-extrabold text-[10px] sm:text-[11px] tracking-wider uppercase shrink-0">
                      <span className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center">
                        <MapPin className="w-2.5 h-2.5 text-slate-400" />
                      </span>
                      <span>CENTER</span>
                    </span>
                    <span className="text-[12px] sm:text-[13.5px] font-medium text-slate-400 dark:text-slate-500 truncate">
                      No Branch Available
                    </span>
                  </div>
                ) : (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        id="studio-center-selector"
                        className="h-[36px] sm:h-[40px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-xl px-2.5 sm:px-3.5 flex items-center gap-2 sm:gap-2.5 shadow-2xs hover:border-slate-300 dark:hover:border-slate-600 transition-all outline-none focus:ring-2 focus:ring-blue-500/20 max-w-full shrink-0 cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-1.5 text-[#2563EB] dark:text-blue-400 font-extrabold text-[10px] sm:text-[11px] tracking-wider uppercase shrink-0">
                          <span className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-blue-100 dark:bg-blue-950 flex items-center justify-center">
                            <MapPin className="w-2.5 h-2.5 text-[#2563EB] fill-[#2563EB]" />
                          </span>
                          <span>CENTER</span>
                        </span>
                        <span
                          className={cn(
                            'text-[12.5px] sm:text-[14px] truncate max-w-[140px] sm:max-w-none',
                            selectedCenter
                              ? 'font-bold text-[#0B1F4B] dark:text-white'
                              : 'font-semibold text-slate-500 dark:text-slate-400'
                          )}
                        >
                          {selectedCenter || 'Select Center'}
                        </span>
                        <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="start"
                      className="w-52 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 p-1.5 shadow-xl rounded-xl z-50"
                    >
                      {STUDIO_CENTERS.map((c) => (
                        <DropdownMenuItem
                          key={c.id}
                          onClick={() => setSelectedCenter(c.name)}
                          className={cn(
                            'flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer text-xs font-semibold',
                            selectedCenter === c.name
                              ? 'bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400 font-bold'
                              : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                          )}
                        >
                          <span className="font-bold">{c.name}</span>
                          {selectedCenter === c.name && <Check className="w-4 h-4 text-[#2563EB]" />}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>

              {/* Section Heading */}
              <div className="flex items-center gap-2.5">
                <span className={cn('w-1 h-4.5 rounded-full shrink-0', accent.accentBar)} aria-hidden="true" />
                <h2 className="text-[18px] sm:text-[22px] font-extrabold text-[#0B1F4B] dark:text-white tracking-tight">
                  {config.tracksHeading}
                </h2>
              </div>

              {/* Filter Strip: Filters Modal + Session + Class + Stream + Mode + Reset */}
              <div
                data-studio-filter-bar="true"
                className="flex flex-wrap items-center gap-2 sm:gap-2.5 pb-1"
              >
                {/* Filters Modal Button */}
                <button
                  type="button"
                  onClick={() => setFilterModalOpen(true)}
                  id="studio-filters-button"
                  className="h-[34px] sm:h-[36px] flex items-center gap-1.5 px-3 sm:px-3.5 rounded-full border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-xs font-semibold shadow-2xs hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400" />
                  <span>Filters</span>
                </button>

                <div className="h-4 w-[1px] bg-slate-300 dark:bg-slate-700 mx-0.5 hidden sm:block shrink-0" />

                {/* Session Pill Dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      id="studio-session-pill"
                      className="h-[34px] sm:h-[36px] px-3.5 sm:px-4 rounded-full bg-[#F3F7FF] dark:bg-blue-950/70 border border-[#C7DAFA] dark:border-blue-800 text-[#0B1F4B] dark:text-blue-300 font-semibold text-xs flex items-center gap-1.5 shadow-2xs hover:bg-[#E8F0FE] dark:hover:bg-blue-900/60 transition-colors outline-none shrink-0 cursor-pointer"
                    >
                      <span>Session: {session}</span>
                      <ChevronDown className="w-3.5 h-3.5 text-[#155EEF] stroke-[2.25]" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="start"
                    className="bg-white dark:bg-slate-900 border-[#DCE4F0] dark:border-slate-800 rounded-xl p-1 z-50"
                  >
                    {STUDIO_SESSIONS.map((item) => (
                      <DropdownMenuItem
                        key={item}
                        onClick={() => setSession(item)}
                        className={cn(
                          'cursor-pointer text-xs rounded-lg',
                          session === item ? 'font-bold text-[#155EEF] bg-[#F3F7FF] dark:bg-blue-950' : 'text-slate-700 dark:text-slate-200'
                        )}
                      >
                        Session: {item}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>

                {/* Class Pill Dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      id="studio-class-pill"
                      className={cn(
                        'h-[34px] sm:h-[36px] px-3.5 sm:px-4 rounded-full border text-xs flex items-center gap-1.5 shadow-2xs transition-colors outline-none shrink-0 cursor-pointer',
                        selectedClass !== 'All'
                          ? 'bg-[#F3F7FF] dark:bg-blue-950/50 border-[#93B4F5] text-[#155EEF] dark:text-blue-300 font-bold'
                          : 'border-[#DCE4F0] dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 font-semibold hover:bg-[#FAFBFD] dark:hover:bg-slate-800'
                      )}
                    >
                      <span>{selectedClass !== 'All' ? selectedClass : 'Class'}</span>
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="start"
                    className="w-44 bg-white dark:bg-slate-900 border-[#DCE4F0] dark:border-slate-800 rounded-xl p-1 z-50"
                  >
                    {programClasses.map((cls) => (
                      <DropdownMenuItem
                        key={cls}
                        onClick={() => handleSelectClass(selectedClass === cls ? 'All' : cls)}
                        className={cn(
                          'cursor-pointer text-xs rounded-lg',
                          selectedClass === cls ? 'font-bold text-[#155EEF] bg-[#F3F7FF] dark:bg-blue-950' : 'text-slate-700 dark:text-slate-200'
                        )}
                      >
                        {cls}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>

                {/* Stream Pill Dropdown (Shown for All / Class 11 / Class 12) */}
                {showStreamControl && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        id="studio-stream-pill"
                        className={cn(
                          'h-[34px] sm:h-[36px] px-3.5 sm:px-4 rounded-full border text-xs flex items-center gap-1.5 shadow-2xs transition-colors outline-none shrink-0 cursor-pointer',
                          selectedStream
                            ? 'bg-[#F3F7FF] dark:bg-blue-950/50 border-[#93B4F5] text-[#155EEF] dark:text-blue-300 font-bold'
                            : 'border-[#DCE4F0] dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 font-semibold hover:bg-[#FAFBFD] dark:hover:bg-slate-800'
                        )}
                      >
                        <span>
                          {selectedStream ? `Stream: ${formatStreamOptionLabel(selectedStream)}` : 'Stream'}
                        </span>
                        <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="start"
                      className="w-52 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-xl p-1.5 z-50"
                    >
                      {streamGroups.map((group, groupIdx) => (
                        <React.Fragment key={group.label}>
                          {groupIdx > 0 && (
                            <div className="my-1.5 border-t border-slate-100 dark:border-slate-800" />
                          )}
                          <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                            {group.label}
                          </div>
                          {group.items.map((st) => (
                            <DropdownMenuItem
                              key={st}
                              onClick={() => setSelectedStream(selectedStream === st ? null : st)}
                              className={cn(
                                'cursor-pointer text-xs rounded-lg',
                                selectedStream === st
                                  ? 'font-bold text-[#2563EB] bg-blue-50 dark:bg-blue-950'
                                  : 'text-slate-700 dark:text-slate-200'
                              )}
                            >
                              {formatStreamOptionLabel(st)}
                            </DropdownMenuItem>
                          ))}
                        </React.Fragment>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}

                {/* Reset Filters Button */}
                {hasActiveStudioFilters && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-bold px-2 py-1 shrink-0 cursor-pointer"
                  >
                    Reset
                  </button>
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

                {/* Minimal Mode Switcher */}
                <div className="inline-flex items-center bg-white dark:bg-slate-900 border rounded-lg p-0.5 self-start sm:self-auto overflow-x-auto max-w-full border-slate-200/90 dark:border-slate-800">
                  {(['All', 'Offline', 'Online', 'Hybrid'] as DeliveryMode[]).map((mode) => {
                    const active = selectedMode === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setSelectedMode(mode)}
                        className={cn(
                          'px-2.5 sm:px-3 py-1 rounded-md text-[12px] font-bold transition-colors cursor-pointer whitespace-nowrap',
                          active
                            ? 'bg-[#0B1F4B] dark:bg-blue-600 text-white'
                            : 'text-slate-600 dark:text-slate-400 hover:text-[#0B1F4B] dark:hover:text-white'
                        )}
                      >
                        {mode === 'All' ? 'All Modes' : mode}
                      </button>
                    );
                  })}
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
          <div className={cn('grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3', isStudio ? 'gap-5' : 'gap-4')}>
            {visibleTracks.map((track) => {
              if (isStudio) {
                const modeBadgeLabel =
                  selectedMode === 'Online'
                    ? 'ONLINE'
                    : selectedMode === 'Hybrid'
                      ? 'HYBRID'
                      : track.tag;

                return (
                  <Link
                    key={track.id}
                    href={buildStudioTrackHref(track.ctaHref)}
                    data-prime-course-card={track.id}
                    className="group relative h-full bg-white dark:bg-slate-900 rounded-2xl border border-[#DCE4F0] dark:border-slate-800 shadow-[0_2px_10px_rgba(11,31,75,0.03)] hover:border-[#0B1F4B]/30 dark:hover:border-amber-400/50 hover:shadow-[0_14px_32px_-16px_rgba(11,31,75,0.14)] hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col cursor-pointer"
                  >
                    {/* Subtle Architectural Top Accent Line */}
                    <div
                      aria-hidden="true"
                      className="h-[2px] w-full bg-[#0B1F4B]/90 dark:bg-blue-500/80 group-hover:bg-[#155EEF] transition-colors"
                    />

                    {/* Refined Card Header Zone */}
                    <div className="px-5 sm:px-6 pt-5 pb-4 bg-[#FAFBFD] dark:bg-slate-900 border-b border-[#EBF0F7] dark:border-slate-800/80">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0B1F4B] dark:bg-slate-800 text-white text-[10px] font-bold uppercase tracking-[0.09em] whitespace-nowrap shrink-0">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B] shrink-0" aria-hidden="true" />
                          <span>{modeBadgeLabel}</span>
                        </span>

                        <span
                          aria-hidden="true"
                          className="w-7 h-7 rounded-full bg-white dark:bg-slate-800 border border-[#DCE4F0] dark:border-slate-700 text-[#64748B] group-hover:bg-[#0B1F4B] group-hover:border-[#0B1F4B] group-hover:text-white flex items-center justify-center shrink-0 transition-all duration-200"
                        >
                          <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-[0.5px] group-hover:-translate-y-[0.5px]" />
                        </span>
                      </div>

                      <div className="mt-3.5">
                        <h3 className="text-[17.5px] sm:text-[18.5px] font-bold tracking-[-0.015em] text-[#0B1F4B] dark:text-white leading-snug uppercase">
                          {track.title}
                        </h3>
                        <p className="mt-1.5 text-[11.5px] sm:text-[12px] font-semibold tracking-[0.02em] text-[#475E82] dark:text-slate-300 uppercase leading-snug">
                          {track.audience}
                        </p>
                        {track.duration && (
                          <p className="mt-0.5 text-[11px] font-medium tracking-[0.03em] text-[#64748B] dark:text-slate-400 uppercase leading-snug">
                            {track.duration}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Clean Key Features Checklist */}
                    <div className="px-5 sm:px-6 pt-4 pb-5 flex-1 bg-white dark:bg-slate-900">
                      <ul className="space-y-2.5">
                        {track.highlights.map((point) => (
                          <li
                            key={point}
                            className="flex items-start gap-2.5 text-[12.5px] sm:text-[13px] font-medium text-[#334155] dark:text-slate-300 leading-[1.55]"
                          >
                            <span
                              className="w-[18px] h-[18px] rounded-full bg-[#F3F7FF] dark:bg-blue-950/60 border border-[#DCE7F6] dark:border-blue-900/60 text-[#155EEF] dark:text-blue-400 group-hover:bg-[#0B1F4B] group-hover:border-[#0B1F4B] group-hover:text-[#F59E0B] flex items-center justify-center shrink-0 mt-[1px] transition-colors duration-200"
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
                      {selectedMode === 'All' ? track.modes.join(' · ') : `${selectedMode} Mode`}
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
                  {CENTERS.join(' · ')}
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

      {/* Filters Modal for Studio View */}
      {isStudio && (
        <Dialog open={filterModalOpen} onOpenChange={setFilterModalOpen}>
          <DialogContent className="sm:max-w-[420px] p-6 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-2xl">
            <DialogTitle className="sr-only">Filter Courses</DialogTitle>
            <DialogDescription className="sr-only">
              Select State, IDL Learning Centre, Session, Class, and Stream.
            </DialogDescription>
            <div className="text-lg font-bold text-[#0B1F4B] dark:text-white flex items-center gap-2 mb-3">
              <SlidersHorizontal className="w-4 h-4 text-[#2563EB]" />
              <span>Filter Courses</span>
            </div>

            <div className="space-y-3.5 pt-1">
              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">State</label>
                <select
                  value={selectedState}
                  onChange={(e) => handleSelectState(e.target.value)}
                  className="w-full text-xs font-semibold p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  {STUDIO_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">
                  IDL Learning Centre
                </label>
                {selectedState === 'Bihar' ? (
                  <select
                    disabled
                    className="w-full text-xs font-semibold p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-500 cursor-not-allowed opacity-75"
                  >
                    <option>No Branch Available (Bihar)</option>
                  </select>
                ) : (
                  <select
                    value={selectedCenter || ''}
                    onChange={(e) => setSelectedCenter(e.target.value || null)}
                    className="w-full text-xs font-semibold p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="">Select Center...</option>
                    {STUDIO_CENTERS.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name} ({c.address})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">Session</label>
                <select
                  value={session}
                  onChange={(e) => setSession(e.target.value)}
                  className="w-full text-xs font-semibold p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  {STUDIO_SESSIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">Class</label>
                <select
                  value={selectedClass}
                  onChange={(e) => handleSelectClass(e.target.value)}
                  className="w-full text-xs font-semibold p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  <option value="All">Select Class</option>
                  {programClasses.map((cls) => (
                    <option key={cls} value={cls}>
                      {cls}
                    </option>
                  ))}
                </select>
              </div>

              {showStreamControl && (
                <div>
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">
                    Stream
                  </label>
                  <select
                    value={selectedStream || ''}
                    onChange={(e) =>
                      setSelectedStream((e.target.value || null) as StreamOption | null)
                    }
                    className="w-full text-xs font-semibold p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="">Select Stream</option>
                    {streamGroups.map((group) => (
                      <optgroup key={group.label} label={group.label}>
                        {group.items.map((st) => (
                          <option key={st} value={st}>
                            {formatStreamOptionLabel(st)}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    handleResetFilters();
                    setFilterModalOpen(false);
                  }}
                  className="text-xs"
                >
                  Reset
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setFilterModalOpen(false)}
                  className="bg-[#2563EB] hover:bg-blue-700 text-white font-bold text-xs rounded-xl"
                >
                  Apply Filters
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
