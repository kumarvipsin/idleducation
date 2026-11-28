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

  return (
    <div data-program-page={config.key} className="min-h-screen bg-[#F5F7FA] dark:bg-slate-950 text-[#06122E] dark:text-slate-100 pb-16 sm:pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8 space-y-7 sm:space-y-9">
        {/* Top Back Navigation */}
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

        {/* Clean Minimal Hero Card */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl p-5 sm:p-8 shadow-[0_1px_3px_rgba(6,18,46,0.04)]">
          <div className="max-w-2xl space-y-3 sm:space-y-4">
            <h1 className="text-[24px] sm:text-[34px] font-extrabold tracking-tight text-[#06122E] dark:text-white leading-[1.18]">
              {config.title}
            </h1>
            <p className="text-[13.5px] sm:text-[15.5px] text-slate-600 dark:text-slate-300 leading-relaxed">
              {config.subtitle}
            </p>

            {/* Minimal Meta Row */}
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

        {/* Minimal Program Highlights */}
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
      </div>
    </div>
  );
}
