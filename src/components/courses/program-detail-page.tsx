'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Atom,
  BookOpen,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  Layers,
  MapPin,
  Sparkles,
  Stethoscope,
  Users,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export type ProgramKey = 'jee' | 'neet' | 'cbse';
export type DeliveryMode = 'All' | 'Offline' | 'Online' | 'Hybrid';

export interface ProgramTrack {
  id: string;
  title: string;
  tag: string;
  audience: string;
  summary: string;
  highlights: string[];
  classGroup?: 'Class 9' | 'Class 10' | 'Class 11' | 'Class 12';
  modes: ('Offline' | 'Online' | 'Hybrid')[];
  ctaHref: string;
  ctaLabel: string;
}

export interface ProgramPageConfig {
  key: ProgramKey;
  badge: string;
  title: string;
  subtitle: string;
  meta: { label: string; value: string }[];
  tracksHeading: string;
  tracks: ProgramTrack[];
  features: { title: string; detail: string }[];
  hideTopBar?: boolean;
  hideHeroMeta?: boolean;
  hideBottomSections?: boolean;
  heroVariant?: 'default' | 'studio';
}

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

const CENTERS = ['Mukherjee Nagar', 'Mangol Puri', 'Budh Vihar', 'Krishan Vihar'];

export function ProgramDetailPage({ config }: { config: ProgramPageConfig }) {
  const [selectedMode, setSelectedMode] = useState<DeliveryMode>('All');
  const [selectedClass, setSelectedClass] = useState<string>('All');
  const accent = ACCENT_MAP[config.key];
  const HeroIcon = accent.Icon;

  const showClassTabs = config.key === 'cbse';
  const visibleTracks = config.tracks.filter((track) => {
    const matchesMode = selectedMode === 'All' || track.modes.includes(selectedMode);
    const matchesClass = !showClassTabs || selectedClass === 'All' || track.classGroup === selectedClass;
    return matchesMode && matchesClass;
  });

  const isStudio = config.heroVariant === 'studio';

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
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className={cn('w-1 h-4.5 rounded-full shrink-0', accent.accentBar)} aria-hidden="true" />
              <h2 className="text-[16px] sm:text-[18px] font-bold text-[#06122E] dark:text-white tracking-tight">
                {config.tracksHeading}
              </h2>
            </div>

            {/* Minimal Mode Switcher */}
            <div className={cn(
              'inline-flex items-center bg-white dark:bg-slate-900 border rounded-lg p-0.5 self-start sm:self-auto overflow-x-auto max-w-full',
              isStudio ? 'border-[#D7E2F0] dark:border-slate-800 shadow-[0_2px_8px_-4px_rgba(11,31,75,0.08)]' : 'border-slate-200/90 dark:border-slate-800'
            )}>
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
                        ? isStudio
                          ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-400 text-[#0B1F4B] dark:text-amber-300 shadow-[0_2px_6px_-2px_rgba(245,158,11,0.28)]'
                          : 'bg-amber-50 dark:bg-amber-950/50 border-amber-400 text-amber-800 dark:text-amber-300'
                        : 'bg-white dark:bg-slate-900 border-[#DCE4F0] dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-[#0B1F4B]'
                    )}
                  >
                    {cls === 'All' ? 'All Classes' : cls}
                  </button>
                );
              })}
            </div>
          )}

          {/* Clean Course Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleTracks.map((track) => (
              <div
                key={track.id}
                className={cn(
                  'bg-white dark:bg-slate-900 rounded-xl p-4 sm:p-5 transition-all duration-200 flex flex-col justify-between gap-4 border',
                  isStudio
                    ? 'border-[#DCE4F0] dark:border-slate-800 rounded-2xl shadow-[0_8px_24px_-14px_rgba(11,31,75,0.10)] hover:border-amber-400/75 hover:shadow-[0_14px_30px_-14px_rgba(11,31,75,0.18)]'
                    : cn('border-slate-200/90 dark:border-slate-800 shadow-[0_1px_2px_rgba(6,18,46,0.03)]', accent.subtleBorder)
                )}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        'text-[10.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded whitespace-nowrap shrink-0',
                        isStudio
                          ? 'bg-[#0B1F4B]/[0.05] dark:bg-slate-800 text-[#0B1F4B] dark:text-amber-300 border border-[#0B1F4B]/10 dark:border-slate-700'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      )}
                    >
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
                    <p className="text-[12.5px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                      {track.summary}
                    </p>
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
                    className={cn(
                      'inline-flex items-center gap-1 text-[12.5px] font-bold whitespace-nowrap transition-colors',
                      isStudio
                        ? 'text-[#0B1F4B] hover:text-[#155EEF] dark:text-amber-300 dark:hover:text-amber-200'
                        : 'text-[#155EEF] dark:text-blue-400 hover:underline'
                    )}
                  >
                    <span>{track.ctaLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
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
    </div>
  );
}
