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
      className="w-[185px] md:w-[228px] lg:w-[258px] h-auto shrink-0 select-none"
    >
      {/* Ground ellipse */}
      <ellipse cx="145" cy="166" rx="108" ry="9" fill="#CBD5E1" opacity="0.45" />
      {/* Back Card (NCERT & Board Curriculum Sheet) */}
      <rect x="64" y="18" width="166" height="128" rx="14" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
      <rect x="64" y="18" width="166" height="30" rx="14" fill="#0B1F4B" />
      <rect x="64" y="34" width="166" height="14" fill="#0B1F4B" />
      <circle cx="82" cy="33" r="4" fill="#F59E0B" />
      <rect x="94" y="30" width="66" height="6" rx="3" fill="#93C5FD" opacity="0.7" />
      {/* Syllabus lines */}
      <rect x="82" y="64" width="18" height="18" rx="5" fill="#EFF6FF" stroke="#BFDBFE" strokeWidth="1.2" />
      <path d="M87 73L90 76L95 70" stroke="#155EEF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="110" y="66" width="96" height="6" rx="3" fill="#0B1F4B" opacity="0.85" />
      <rect x="110" y="76" width="64" height="4.5" rx="2.2" fill="#94A3B8" opacity="0.7" />

      <rect x="82" y="92" width="18" height="18" rx="5" fill="#ECFDF5" stroke="#A7F3D0" strokeWidth="1.2" />
      <path d="M87 101L90 104L95 98" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="110" y="94" width="88" height="6" rx="3" fill="#0B1F4B" opacity="0.85" />
      <rect x="110" y="104" width="54" height="4.5" rx="2.2" fill="#94A3B8" opacity="0.7" />

      <rect x="82" y="120" width="18" height="18" rx="5" fill="#FFFBEB" stroke="#FDE68A" strokeWidth="1.2" />
      <path d="M87 129L90 132L95 126" stroke="#D97706" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="110" y="122" width="76" height="6" rx="3" fill="#0B1F4B" opacity="0.85" />
      <rect x="110" y="132" width="48" height="4.5" rx="2.2" fill="#94A3B8" opacity="0.7" />

      {/* Open Books stack bottom-left */}
      <g>
        <rect x="20" y="138" width="76" height="16" rx="4" fill="#155EEF" />
        <rect x="25" y="142" width="52" height="8" rx="2" fill="#DBEAFE" />
        <rect x="28" y="122" width="66" height="16" rx="4" fill="#F59E0B" />
        <rect x="33" y="126" width="46" height="8" rx="2" fill="#FEF3C7" />
      </g>

      {/* Top-right floating graduation badge */}
      <rect x="206" y="42" width="46" height="46" rx="12" fill="url(#cbseGrad)" />
      <path d="M229 56L215 62.5L229 69L243 62.5L229 56Z" fill="#FFFFFF" />
      <path d="M220 66V73.5C220 75.5 224 77.5 229 77.5C234 77.5 238 75.5 238 73.5V66L229 70.2L220 66Z" fill="#DBEAFE" />

      <defs>
        <linearGradient id="cbseGrad" x1="206" y1="42" x2="252" y2="88" gradientUnits="userSpaceOnUse">
          <stop stopColor="#155EEF" />
          <stop offset="1" stopColor="#0B1F4B" />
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
          'max-w-5xl mx-auto px-4 sm:px-6',
          config.hideTopBar ? 'pt-4 sm:pt-6 space-y-6 sm:space-y-8' : 'pt-5 sm:pt-8 space-y-7 sm:space-y-9'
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
            className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-white via-[#F6FAFF] to-[#E8F1FF] dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 border border-[#D4E2F6] dark:border-slate-800 px-5 py-6 sm:px-8 sm:py-8 shadow-[0_14px_34px_-16px_rgba(11,31,75,0.14),inset_0_1px_0_0_rgba(255,255,255,0.95)]"
          >
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(circle,_rgba(21,94,239,0.09)_1px,_transparent_1px)] [background-size:18px_18px] opacity-35 pointer-events-none"
            />
            <div
              aria-hidden="true"
              className="hidden sm:block absolute -right-12 -top-14 w-[360px] h-[240px] rounded-full bg-[radial-gradient(circle,_rgba(255,255,255,0.85)_0%,_rgba(255,255,255,0)_72%)] dark:bg-blue-500/5 pointer-events-none"
            />

            <div className="relative z-10 flex items-center justify-between gap-6 lg:gap-10">
              <div className="min-w-0 flex-1 max-w-2xl space-y-3 sm:space-y-4">
                <div
                  aria-hidden="true"
                  className="w-10 h-1 rounded-full bg-gradient-to-r from-[#155EEF] via-[#3B82F6] to-amber-400"
                />

                <h1 className="text-[23px] sm:text-[32px] lg:text-[35px] font-extrabold tracking-[-0.02em] text-[#0B1F4B] dark:text-white leading-[1.18]">
                  {config.key === 'cbse' ? (
                    <>
                      CBSE Board &amp; Foundation{' '}
                      <span className="text-[#155EEF] dark:text-blue-400 whitespace-nowrap">
                        (Classes 9–12)
                      </span>
                    </>
                  ) : (
                    config.title
                  )}
                </h1>

                <p className="text-[13.5px] sm:text-[15.5px] text-slate-600 dark:text-slate-300 leading-[1.6] max-w-xl">
                  {config.subtitle}
                </p>

                {!config.hideHeroMeta && config.meta.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {config.meta.map((item) => (
                      <div
                        key={item.label}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 text-[11.5px]"
                      >
                        <span className="font-medium text-slate-500 dark:text-slate-400">{item.label}:</span>
                        <span className="font-bold text-[#06122E] dark:text-white">{item.value}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-3 pt-1.5">
                  <Link
                    href="/book-demo"
                    className="inline-flex items-center justify-center gap-1.5 h-10 sm:h-11 px-3 sm:px-5.5 rounded-xl bg-[#0B1F4B] hover:bg-[#143072] dark:bg-blue-600 dark:hover:bg-blue-500 text-white text-[12px] sm:text-[13px] font-bold shadow-[0_8px_20px_-6px_rgba(11,31,75,0.34)] transition-all whitespace-nowrap"
                  >
                    <span>Book Free Demo</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </Link>
                  <Link
                    href="/admission"
                    className="inline-flex items-center justify-center gap-1.5 h-10 sm:h-11 px-3 sm:px-5 rounded-xl bg-white/95 hover:bg-white dark:bg-slate-800 dark:hover:bg-slate-700 border border-[#CBD5E1] dark:border-slate-700 text-[#0B1F4B] dark:text-white text-[12px] sm:text-[13px] font-bold shadow-xs transition-all whitespace-nowrap"
                  >
                    <span>Apply for Admission</span>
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
                  href="/admission"
                  className="inline-flex items-center justify-center gap-1.5 h-10 px-4 sm:px-5 rounded-lg bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 text-[#06122E] dark:text-white text-[13px] font-bold transition-colors"
                >
                  <span>Apply for Admission</span>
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
            <div className="inline-flex items-center bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-lg p-0.5 self-start sm:self-auto overflow-x-auto max-w-full">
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
                        ? 'bg-[#06122E] dark:bg-blue-600 text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:text-[#06122E] dark:hover:text-white'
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
                        : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-[#06122E]'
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
                  'bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl p-4 sm:p-5 shadow-[0_1px_2px_rgba(6,18,46,0.03)] transition-all duration-200 flex flex-col justify-between gap-4',
                  accent.subtleBorder
                )}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 whitespace-nowrap shrink-0">
                      {track.tag}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate">
                      {track.audience}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-[16px] sm:text-[17px] font-bold text-[#06122E] dark:text-white leading-snug">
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
                    className="inline-flex items-center gap-1 text-[12.5px] font-bold text-[#155EEF] dark:text-blue-400 hover:underline whitespace-nowrap"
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
