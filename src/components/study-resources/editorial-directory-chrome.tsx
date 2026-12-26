'use client';

import React from 'react';
import Image from 'next/image';
import { ChevronUp } from 'lucide-react';
import { type ClassId } from '@/lib/study-resources-data';
import {
  StudyResourceBreadcrumb,
  type StudyResourceBreadcrumbItem,
} from '@/components/study-resources/study-resource-breadcrumb';
import { cn } from '@/lib/utils';

export interface ClassDirectoryLinkItem {
  label: string;
  subjectId: string;
}

export interface ClassDirectoryGroup {
  classId: ClassId;
  heading: string;
  links: ClassDirectoryLinkItem[];
}

export interface EditorialJumpLink {
  id: string;
  label: string;
  onClick?: () => void;
}

export const EDITORIAL_LINK_ACCENT_CLASS =
  'text-[#155EEF] dark:text-blue-400 font-[500] hover:text-[#0E44B8] dark:hover:text-blue-300 hover:underline underline-offset-2 transition-colors';

export const EDITORIAL_PARAGRAPH_CLASS =
  'text-[14.5px] sm:text-[15px] font-[500] leading-[1.66] text-[#273244] dark:text-slate-300';

export const EDITORIAL_HEADING_CLASS =
  'text-[24px] sm:text-[26px] font-[700] text-[#0B224D] dark:text-white leading-[1.32] tracking-[-0.01em]';

const CLASS_9_10_SUBJECT_SPECS = [
  { id: 'maths', name: 'Maths' },
  { id: 'science', name: 'Science' },
  { id: 'english', name: 'English' },
  { id: 'social-science', name: 'Social Studies' },
] as const;

const CLASS_11_12_SUBJECT_SPECS = [
  { id: 'maths', name: 'Maths' },
  { id: 'physics', name: 'Physics' },
  { id: 'chemistry', name: 'Chemistry' },
  { id: 'biology', name: 'Biology' },
  { id: 'accountancy', name: 'Accountancy' },
  { id: 'economics', name: 'Economics' },
  { id: 'business-studies', name: 'Business Studies' },
  { id: 'political-science', name: 'Political Science' },
  { id: 'history', name: 'History' },
  { id: 'geography', name: 'Geography' },
  { id: 'english', name: 'English' },
] as const;

/**
 * Generates uniform Class 9–12 directory groups for Notes and NCERT Solutions.
 */
export function buildClassDirectoryGroups(resourcePrefix: string): ClassDirectoryGroup[] {
  const juniorClasses: { classId: ClassId; num: number }[] = [
    { classId: 'class-9', num: 9 },
    { classId: 'class-10', num: 10 },
  ];
  const seniorClasses: { classId: ClassId; num: number }[] = [
    { classId: 'class-11', num: 11 },
    { classId: 'class-12', num: 12 },
  ];

  return [
    ...juniorClasses.map(({ classId, num }) => ({
      classId,
      heading: `${resourcePrefix} for Class ${num}`,
      links: CLASS_9_10_SUBJECT_SPECS.map((subj) => ({
        label: `${resourcePrefix} for Class ${num} ${subj.name}`,
        subjectId: subj.id,
      })),
    })),
    ...seniorClasses.map(({ classId, num }) => ({
      classId,
      heading: `${resourcePrefix} for Class ${num}`,
      links: CLASS_11_12_SUBJECT_SPECS.map((subj) => ({
        label: `${resourcePrefix} for Class ${num} ${subj.name}`,
        subjectId: subj.id,
      })),
    })),
  ];
}

export function scrollToEditorialAnchor(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const headerEl = document.querySelector('header');
  const stickyNav = document.querySelector('[data-editorial-sticky-nav]');
  const headerH = headerEl ? headerEl.getBoundingClientRect().height : 75;
  const navH = stickyNav ? stickyNav.getBoundingClientRect().height : 58;
  const gap = 12;
  const top = el.getBoundingClientRect().top + window.scrollY - (headerH + navH + gap);
  window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
}

type BannerVariant = 'notes' | 'solutions' | 'pyq';

const BANNER_THEMES: Record<
  BannerVariant,
  {
    bgClass: string;
    bottomGlowClass: string;
    badgeTextClass: string;
  }
> = {
  notes: {
    bgClass: 'bg-[linear-gradient(135deg,#00666D_0%,#008088_54%,#0B97A0_100%)]',
    bottomGlowClass: 'bg-[radial-gradient(circle,rgba(153,246,228,0.20)_0%,transparent_70%)]',
    badgeTextClass: 'text-[#006B72]',
  },
  solutions: {
    bgClass: 'bg-[linear-gradient(135deg,#0B224D_0%,#123B82_54%,#1A56DB_100%)]',
    bottomGlowClass: 'bg-[radial-gradient(circle,rgba(147,197,253,0.22)_0%,transparent_70%)]',
    badgeTextClass: 'text-[#0B224D]',
  },
  pyq: {
    bgClass: 'bg-[linear-gradient(135deg,#241654_0%,#39247D_54%,#5738B5_100%)]',
    bottomGlowClass: 'bg-[radial-gradient(circle,rgba(196,181,253,0.22)_0%,transparent_70%)]',
    badgeTextClass: 'text-[#241654]',
  },
};

function PyqBannerArtwork() {
  return (
    <>
      {/* Back Question Paper Sheet */}
      <g transform="translate(88, 28) rotate(-8)">
        <rect x="0" y="0" width="122" height="150" rx="8" fill="#DDD6FE" />
        <rect x="14" y="16" width="54" height="6" rx="3" fill="#7C3AED" fillOpacity="0.45" />
        <rect x="14" y="30" width="88" height="4" rx="2" fill="#8B5CF6" fillOpacity="0.3" />
        <rect x="14" y="40" width="76" height="4" rx="2" fill="#8B5CF6" fillOpacity="0.3" />
      </g>

      {/* Main Front Board Exam Question Paper */}
      <g transform="translate(64, 42) rotate(3)">
        <rect
          x="0"
          y="6"
          width="148"
          height="146"
          rx="8"
          fill="#1E1045"
          fillOpacity="0.48"
        />
        <rect x="0" y="0" width="148" height="146" rx="8" fill="#FFFFFF" />

        {/* Header Bar */}
        <path
          d="M0,8 C0,3.6 3.6,0 8,0 L140,0 C144.4,0 148,3.6 148,8 L148,30 L0,30 Z"
          fill="#241654"
        />
        <rect x="12" y="10" width="44" height="10" rx="3" fill="#FACC15" />
        <text
          x="34"
          y="17.5"
          textAnchor="middle"
          fill="#241654"
          fontSize="6.5"
          fontWeight="800"
          fontFamily="sans-serif"
        >
          SET 1
        </text>
        <text
          x="136"
          y="17.8"
          textAnchor="end"
          fill="#FFFFFF"
          fontSize="8"
          fontWeight="700"
          fontFamily="sans-serif"
        >
          2025
        </text>

        {/* Question Rows */}
        <rect x="14" y="42" width="18" height="9" rx="3" fill="#EDE9FE" />
        <text
          x="23"
          y="48.5"
          textAnchor="middle"
          fill="#4C1D95"
          fontSize="5.8"
          fontWeight="700"
          fontFamily="sans-serif"
        >
          Q1
        </text>
        <rect x="38" y="44" width="94" height="4.5" rx="2.25" fill="#94A3B8" />
        <rect x="14" y="57" width="110" height="4" rx="2" fill="#CBD5E1" />

        <rect x="14" y="72" width="18" height="9" rx="3" fill="#EDE9FE" />
        <text
          x="23"
          y="78.5"
          textAnchor="middle"
          fill="#4C1D95"
          fontSize="5.8"
          fontWeight="700"
          fontFamily="sans-serif"
        >
          Q2
        </text>
        <rect x="38" y="74" width="84" height="4.5" rx="2.25" fill="#94A3B8" />
        <rect x="14" y="87" width="102" height="4" rx="2" fill="#CBD5E1" />

        <rect x="14" y="102" width="18" height="9" rx="3" fill="#FEF3C7" />
        <text
          x="23"
          y="108.5"
          textAnchor="middle"
          fill="#92400E"
          fontSize="5.8"
          fontWeight="700"
          fontFamily="sans-serif"
        >
          Q3
        </text>
        <rect x="38" y="104" width="90" height="4.5" rx="2.25" fill="#94A3B8" />
        <rect x="14" y="117" width="76" height="4" rx="2" fill="#CBD5E1" />

        {/* Marks Strip */}
        <rect x="14" y="129" width="120" height="7" rx="3.5" fill="#F1F5F9" />
        <rect x="14" y="129" width="46" height="7" rx="3.5" fill="#6D28D9" />
      </g>

      {/* Floating Year Pill (Top Left) */}
      <g transform="translate(18, 30) rotate(-6)">
        <rect x="0" y="0" width="68" height="30" rx="8" fill="#FFFFFF" />
        <rect x="8" y="8" width="52" height="14" rx="4" fill="#EDE9FE" />
        <text
          x="34"
          y="17.8"
          textAnchor="middle"
          fill="#4C1D95"
          fontSize="8.5"
          fontWeight="800"
          fontFamily="sans-serif"
        >
          PYQ PDF
        </text>
      </g>

      {/* Floating Golden Time/Exam Seal (Bottom Right) */}
      <g transform="translate(196, 126)">
        <circle cx="24" cy="24" r="22" fill="#FACC15" />
        <circle cx="24" cy="24" r="17" fill="#241654" />
        <circle cx="24" cy="24" r="10.5" fill="none" stroke="#FACC15" strokeWidth="2.2" />
        <line x1="24" y1="24" x2="24" y2="17.5" stroke="#FACC15" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="24" y1="24" x2="28.5" y2="26.5" stroke="#FACC15" strokeWidth="2.2" strokeLinecap="round" />
      </g>

      {/* Accent Pen */}
      <g transform="translate(178, 30) rotate(28)">
        <rect x="0" y="0" width="48" height="8" rx="3" fill="#FACC15" />
        <rect x="34" y="0" width="14" height="8" rx="2" fill="#1E1045" />
        <polygon points="0,0 -9,4 0,8" fill="#FEF3C7" />
        <polygon points="-6,2.7 -9,4 -6,5.3" fill="#0F172A" />
      </g>
    </>
  );
}

function SolutionsBannerArtwork() {
  return (
    <>
      {/* Geometric Set Square Ruler behind textbook */}
      <g transform="translate(172, 24) rotate(12)">
        <polygon points="0,68 74,68 0,0" fill="#93C5FD" fillOpacity="0.92" />
        <polygon points="13,55 46,55 13,25" fill="#123B82" fillOpacity="0.9" />
        <line x1="12" y1="68" x2="12" y2="62" stroke="#0B224D" strokeWidth="1.5" />
        <line x1="24" y1="68" x2="24" y2="62" stroke="#0B224D" strokeWidth="1.5" />
        <line x1="36" y1="68" x2="36" y2="62" stroke="#0B224D" strokeWidth="1.5" />
        <line x1="48" y1="68" x2="48" y2="62" stroke="#0B224D" strokeWidth="1.5" />
      </g>

      {/* Open NCERT Textbook Base */}
      <g transform="translate(34, 62)">
        <rect
          x="0"
          y="14"
          width="192"
          height="112"
          rx="8"
          fill="#0B224D"
          fillOpacity="0.55"
        />
        <rect x="4" y="10" width="184" height="110" rx="6" fill="#FACC15" />

        <path
          d="M10,14 C10,10 14,8 20,8 L94,14 L94,114 L18,108 C13,108 10,104 10,99 Z"
          fill="#FFFFFF"
        />
        <path
          d="M182,14 C182,10 178,8 172,8 L98,14 L98,114 L174,108 C179,108 182,104 182,99 Z"
          fill="#F8FAFC"
        />
        <rect x="93" y="13" width="6" height="101" fill="#CBD5E1" />

        {/* Left Page Q1 / Content Lines */}
        <rect x="22" y="24" width="24" height="10" rx="3" fill="#155EEF" />
        <text
          x="34"
          y="31.5"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="6.5"
          fontWeight="700"
          fontFamily="sans-serif"
        >
          Q1
        </text>
        <rect x="52" y="26" width="32" height="4" rx="2" fill="#94A3B8" />
        <rect x="22" y="42" width="60" height="4" rx="2" fill="#CBD5E1" />
        <rect x="22" y="51" width="54" height="4" rx="2" fill="#CBD5E1" />
        <rect x="22" y="64" width="26" height="9" rx="3" fill="#FEF3C7" />
        <text
          x="35"
          y="70.5"
          textAnchor="middle"
          fill="#92400E"
          fontSize="6"
          fontWeight="700"
          fontFamily="sans-serif"
        >
          Ans
        </text>
        <rect x="22" y="79" width="60" height="4" rx="2" fill="#94A3B8" />
        <rect x="22" y="88" width="46" height="4" rx="2" fill="#CBD5E1" />
        <rect x="22" y="97" width="38" height="4" rx="2" fill="#E2E8F0" />

        {/* Right Page Formula Card + Step Checkmarks */}
        <rect
          x="108"
          y="24"
          width="62"
          height="28"
          rx="4"
          fill="#EFF6FF"
          stroke="#BFDBFE"
          strokeWidth="1"
        />
        <rect x="115" y="31" width="26" height="4" rx="2" fill="#1D4ED8" />
        <rect x="115" y="39" width="44" height="4" rx="2" fill="#60A5FA" />

        <circle cx="114" cy="66" r="4" fill="#22C55E" />
        <path
          d="M112 66 L113.5 67.5 L116.5 64.5"
          stroke="#FFFFFF"
          strokeWidth="1.4"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="123" y="64" width="45" height="4" rx="2" fill="#94A3B8" />

        <circle cx="114" cy="80" r="4" fill="#22C55E" />
        <path
          d="M112 80 L113.5 81.5 L116.5 78.5"
          stroke="#FFFFFF"
          strokeWidth="1.4"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="123" y="78" width="40" height="4" rx="2" fill="#94A3B8" />

        <rect x="108" y="93" width="62" height="8" rx="3" fill="#E2E8F0" />
      </g>

      {/* Floating Solved Step Card (Top Left) */}
      <g transform="translate(22, 26) rotate(-7)">
        <rect x="0" y="0" width="88" height="52" rx="7" fill="#FFFFFF" />
        <rect x="10" y="10" width="28" height="9" rx="4.5" fill="#FACC15" />
        <rect x="10" y="25" width="64" height="4.5" rx="2.25" fill="#1E3A8A" />
        <rect x="10" y="34" width="52" height="4" rx="2" fill="#94A3B8" />
        <rect x="10" y="42" width="38" height="3.5" rx="1.75" fill="#CBD5E1" />
      </g>

      {/* Floating Golden Verified Badge (Bottom Right) */}
      <g transform="translate(198, 128)">
        <circle cx="24" cy="24" r="22" fill="#FACC15" />
        <circle cx="24" cy="24" r="17" fill="#0B224D" />
        <path
          d="M17 24.5 L21.8 29.2 L31.5 19"
          stroke="#FACC15"
          strokeWidth="3.2"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Accent Pencil */}
      <g transform="translate(116, 18) rotate(-18)">
        <rect x="0" y="0" width="46" height="8" rx="2" fill="#FB923C" />
        <rect x="38" y="0" width="8" height="8" rx="1.5" fill="#F43F5E" />
        <polygon points="0,0 -9,4 0,8" fill="#FDE68A" />
        <polygon points="-6,2.7 -9,4 -6,5.3" fill="#0F172A" />
      </g>
    </>
  );
}

function NotesBannerArtwork() {
  return (
    <>
      {/* Floating Highlighter Pen Top Right */}
      <g transform="translate(174, 24) rotate(16)">
        <rect x="0" y="0" width="52" height="12" rx="4" fill="#FACC15" />
        <rect x="36" y="0" width="16" height="12" rx="3" fill="#0F3D44" />
        <polygon points="0,2 -9,5 -9,9 0,10" fill="#FEF08A" />
      </g>

      {/* Open Spiral Study Notebook Base */}
      <g transform="translate(42, 60)">
        <rect
          x="0"
          y="8"
          width="176"
          height="126"
          rx="8"
          fill="#063B40"
          fillOpacity="0.6"
        />
        <rect x="4" y="4" width="168" height="124" rx="7" fill="#0F4C53" />

        {/* Chapter Bookmark Tabs on Right Edge */}
        <rect x="169" y="16" width="11" height="18" rx="3" fill="#FACC15" />
        <rect x="169" y="38" width="11" height="18" rx="3" fill="#38BDF8" />
        <rect x="169" y="60" width="11" height="18" rx="3" fill="#34D399" />
        <rect x="169" y="82" width="11" height="18" rx="3" fill="#FB923C" />

        {/* Left & Right White Note Pages */}
        <rect x="11" y="11" width="74" height="110" rx="4" fill="#FFFFFF" />
        <rect x="91" y="11" width="74" height="110" rx="4" fill="#F8FAFC" />

        {/* Center Spiral Binding */}
        <rect x="83" y="11" width="10" height="110" fill="#E2E8F0" />
        {[22, 39, 56, 73, 90, 107].map((yPos) => (
          <rect
            key={yPos}
            x="79"
            y={yPos}
            width="18"
            height="4"
            rx="2"
            fill="#334155"
          />
        ))}

        {/* Left Page: Key Points + Mini Bar Visual */}
        <rect x="20" y="21" width="32" height="9" rx="3" fill="#CCFBF1" />
        <text
          x="36"
          y="27.5"
          textAnchor="middle"
          fill="#0F766E"
          fontSize="5.8"
          fontWeight="700"
          fontFamily="sans-serif"
        >
          KEY
        </text>
        <rect x="20" y="36" width="54" height="4" rx="2" fill="#94A3B8" />
        <rect x="20" y="44" width="46" height="4" rx="2" fill="#CBD5E1" />

        <rect
          x="19"
          y="54"
          width="56"
          height="36"
          rx="4"
          fill="#F0FDFA"
          stroke="#99F6E4"
          strokeWidth="1"
        />
        <rect x="25" y="72" width="7" height="13" rx="1.5" fill="#0D9488" />
        <rect x="35" y="65" width="7" height="20" rx="1.5" fill="#14B8A6" />
        <rect x="45" y="69" width="7" height="16" rx="1.5" fill="#0EA5E9" />
        <rect x="55" y="61" width="7" height="24" rx="1.5" fill="#FACC15" />

        <rect x="20" y="97" width="52" height="4" rx="2" fill="#94A3B8" />
        <rect x="20" y="106" width="38" height="4" rx="2" fill="#CBD5E1" />

        {/* Right Page: Highlighted Summary Box & Concept Ring */}
        <rect x="99" y="21" width="56" height="12" rx="3" fill="#FEF08A" />
        <rect x="104" y="25" width="38" height="4" rx="2" fill="#854D0E" />

        <circle cx="116" cy="54" r="12" fill="none" stroke="#14B8A6" strokeWidth="5" />
        <circle
          cx="116"
          cy="54"
          r="12"
          fill="none"
          stroke="#FACC15"
          strokeWidth="5"
          strokeDasharray="22 54"
        />
        <rect x="134" y="47" width="22" height="4" rx="2" fill="#64748B" />
        <rect x="134" y="56" width="18" height="4" rx="2" fill="#94A3B8" />

        {/* Bullet Summary Lines */}
        <circle cx="102" cy="79" r="2.5" fill="#0D9488" />
        <rect x="109" y="77" width="46" height="4" rx="2" fill="#94A3B8" />
        <circle cx="102" cy="91" r="2.5" fill="#0D9488" />
        <rect x="109" y="89" width="40" height="4" rx="2" fill="#CBD5E1" />
        <circle cx="102" cy="103" r="2.5" fill="#0D9488" />
        <rect x="109" y="101" width="44" height="4" rx="2" fill="#94A3B8" />
      </g>

      {/* Floating Quick-Revision Sticky Note (Top Left) */}
      <g transform="translate(18, 22) rotate(-7)">
        <rect x="0" y="0" width="84" height="50" rx="7" fill="#FFFFFF" />
        <rect x="10" y="10" width="34" height="9" rx="4.5" fill="#FACC15" />
        <rect x="10" y="25" width="60" height="4.5" rx="2.25" fill="#006B72" />
        <rect x="10" y="34" width="48" height="4" rx="2" fill="#94A3B8" />
      </g>

      {/* Floating Golden Notes Bookmark Seal (Bottom Right) */}
      <g transform="translate(198, 128)">
        <circle cx="24" cy="24" r="22" fill="#FACC15" />
        <circle cx="24" cy="24" r="17" fill="#063B40" />
        <path
          d="M17.5 16.5 H30.5 V31.5 L24 27.2 L17.5 31.5 Z"
          fill="#FACC15"
        />
      </g>
    </>
  );
}

export function TealEditorialGraphicBanner({
  primaryTitle,
  badgeTitle,
  ariaLabel,
  primaryTitleClassName,
  badgeTitleClassName,
  variant = 'notes',
}: {
  primaryTitle: string;
  badgeTitle: string;
  ariaLabel: string;
  primaryTitleClassName?: string;
  badgeTitleClassName?: string;
  variant?: BannerVariant;
}) {
  const theme = BANNER_THEMES[variant];

  return (
    <div
      className={cn(
        'relative w-full overflow-hidden rounded-[6px] my-5 sm:my-6 select-none',
        theme.bgClass
      )}
      role="img"
      aria-label={ariaLabel}
    >
      {/* Crisp academic graph lines & ambient highlights */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.30) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.30) 1px, transparent 1px)',
          backgroundSize: '15px 15px',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -left-16 h-60 w-60 rounded-full bg-[radial-gradient(circle,rgba(250,204,21,0.16)_0%,transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute -bottom-24 right-4 h-72 w-72 rounded-full',
          theme.bottomGlowClass
        )}
      />

      {/* Top-right IDL Education Brand Logo */}
      <div className="absolute top-3 right-3 sm:top-3.5 sm:right-4 z-20">
        <Image
          src="/idllogo-white.png"
          alt="IDL Education"
          width={88}
          height={58}
          className="h-5 sm:h-7 w-auto object-contain drop-shadow-sm"
        />
      </div>

      <div className="relative z-10 grid grid-cols-12 items-center min-h-[168px] sm:min-h-[228px] px-4 sm:px-8 py-4 sm:py-5 gap-2 sm:gap-4">
        {/* Left Title Lockup */}
        <div className="col-span-6 sm:col-span-6 flex flex-col items-center justify-center">
          <div className="text-center">
            <div
              className={cn(
                'text-[36px] sm:text-[54px] font-[800] tracking-[-0.02em] leading-[0.96] text-white',
                primaryTitleClassName
              )}
            >
              {primaryTitle}
            </div>
            <div
              aria-hidden="true"
              className="mx-auto mt-2 h-[3px] w-10 sm:w-12 rounded-full bg-[#FACC15]"
            />
            <div
              className={cn(
                'mt-2 inline-block rounded-[4px] bg-white font-[800] text-[15px] sm:text-[22px] tracking-[0.03em] px-4 sm:px-6 py-0.5 sm:py-1 shadow-sm',
                theme.badgeTextClass,
                badgeTitleClassName
              )}
            >
              {badgeTitle}
            </div>
          </div>
        </div>

        {/* Right Educational Vector Artwork */}
        <div className="col-span-6 sm:col-span-6 flex items-center justify-center relative">
          <svg
            viewBox="0 0 280 210"
            className="w-full max-w-[175px] sm:max-w-[260px] h-auto"
            aria-hidden="true"
          >
            {/* Soft Halo Backdrop */}
            <circle cx="145" cy="108" r="82" fill="rgba(255,255,255,0.08)" />
            <circle
              cx="145"
              cy="108"
              r="62"
              fill="none"
              stroke="rgba(250,204,21,0.28)"
              strokeWidth="1.5"
            />
            {variant === 'solutions' ? (
              <SolutionsBannerArtwork />
            ) : variant === 'pyq' ? (
              <PyqBannerArtwork />
            ) : (
              <NotesBannerArtwork />
            )}
          </svg>
        </div>
      </div>
    </div>
  );
}

export function EditorialDirectoryShell({
  navAriaLabel,
  jumpLinks,
  breadcrumbs,
  breadcrumbRightAction,
  children,
}: {
  navAriaLabel: string;
  jumpLinks: readonly EditorialJumpLink[];
  breadcrumbs?: StudyResourceBreadcrumbItem[];
  breadcrumbRightAction?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="notes-editorial-scope min-h-screen bg-[#F5F7FB] dark:bg-slate-950 text-[#273244] dark:text-slate-200 selection:bg-[#DBEAFE] selection:text-[#0B224D] pt-2.5 pb-20 sm:pt-5 sm:pb-12 overflow-x-clip">
      {/* Right-edge floating Back-to-Top button */}
      <button
        type="button"
        aria-label="Scroll to top"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="fixed right-3 sm:right-6 top-1/2 -translate-y-1/2 z-30 hidden md:flex items-center justify-center w-9 h-9 rounded-[6px] bg-white dark:bg-slate-900 border border-[#DCE6F5] dark:border-slate-700 text-[#155EEF] dark:text-blue-400 shadow-[0_1px_5px_rgba(11,34,77,0.08)] hover:bg-[#EFF5FF] transition-colors cursor-pointer"
      >
        <ChevronUp className="w-4 h-4 stroke-[2.2]" />
      </button>

      <div className="max-w-[820px] mx-auto sm:px-4">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <StudyResourceBreadcrumb
            items={breadcrumbs}
            rightAction={breadcrumbRightAction}
            className="px-4 sm:px-0.5 mb-2.5 sm:mb-3 text-[#475E82]"
            lastItemClassName="font-[600] text-[#0B224D] dark:text-white"
          />
        )}

        <div className="bg-white dark:bg-slate-900 sm:rounded-[8px] border-y border-x-0 sm:border border-[#E5ECF6] dark:border-slate-800 px-5 sm:px-8 pt-4 sm:pt-6 pb-9 sm:pb-10">
          {/* Top Blue-Grey Single-Line Pill Jump Bar inside opaque sticky band so scrolled headings never peek beside/behind it */}
          <div
            data-editorial-sticky-nav
            className="sticky top-[75px] z-30 -mx-5 sm:-mx-8 px-5 sm:px-8 pt-1.5 pb-1.5 sm:pt-2 sm:pb-2 -mt-1.5 mb-2.5 sm:mb-3.5 bg-white dark:bg-slate-900"
          >
            <nav
              aria-label={navAriaLabel}
              className="bg-[#F0F5FB] dark:bg-slate-800/95 border border-[#E1EBF7] dark:border-slate-700 rounded-[6px] px-2 sm:px-3 py-1.5 sm:py-2"
            >
              <div className="flex items-center flex-nowrap gap-2 overflow-x-auto no-scrollbar touch-pan-x snap-x snap-proximity pr-1">
                {jumpLinks.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.onClick ?? (() => scrollToEditorialAnchor(item.id))}
                    className="snap-start inline-flex items-center min-h-[32px] rounded-full bg-white dark:bg-slate-900 border border-[#DCE6F5] dark:border-slate-700 px-3 sm:px-3.5 py-1 text-[12px] sm:text-[12.5px] font-[500] leading-none text-[#1E355E] dark:text-slate-200 hover:text-[#155EEF] hover:border-[#B6CEF2] dark:hover:text-blue-400 shadow-[0_1px_2px_rgba(11,34,77,0.03)] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </nav>
          </div>

          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </div>
  );
}
