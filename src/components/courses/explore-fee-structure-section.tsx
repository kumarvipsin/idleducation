'use client';

import React from 'react';
import { Calendar, Check, ChevronDown, Globe, MapPin, ShieldCheck } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { ManagedCourseBranch } from '@/lib/course-offerings-config';
import { cn } from '@/lib/utils';

type SegmentSelectorProps = {
  id: string;
  label: string;
  helper: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  options: { value: string; label: string; disabled?: boolean }[];
  onSelect: (value: string) => void;
};

function FeeSegmentSelector({
  id,
  label,
  helper,
  value,
  icon: Icon,
  options,
  onSelect,
}: SegmentSelectorProps) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          id={id}
          className="group w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-[#F7FAFE] data-[state=open]:bg-[#F2F7FF] dark:hover:bg-slate-800/80 dark:data-[state=open]:bg-slate-800 transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#155EEF]/30"
        >
          <span className="flex items-center gap-3 min-w-0">
            <span
              aria-hidden="true"
              className="w-8 h-8 rounded-[10px] bg-[#EEF4FF] group-hover:bg-[#E3EEFF] group-data-[state=open]:bg-[#DCE9FF] dark:bg-blue-950/70 flex items-center justify-center shrink-0 transition-colors"
            >
              <Icon className="w-[15px] h-[15px] text-[#155EEF] dark:text-blue-400 stroke-[2]" />
            </span>
            <span className="min-w-0">
              <span className="block text-[10px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-slate-400 leading-none">
                {label}
              </span>
              <span className="block mt-1 text-[14px] font-extrabold text-[#071B44] dark:text-white tracking-[-0.015em] leading-tight truncate">
                {value}
              </span>
              <span className="block text-[11px] font-medium text-[#64748B] dark:text-slate-400 mt-0.5 leading-none">
                {helper}
              </span>
            </span>
          </span>
          <span
            aria-hidden="true"
            className="w-6 h-6 rounded-full bg-[#F3F7FD] group-hover:bg-[#E4EEFC] group-data-[state=open]:bg-[#155EEF] group-data-[state=open]:text-white text-[#155EEF] dark:bg-slate-800 dark:text-blue-400 flex items-center justify-center shrink-0 transition-all duration-150"
          >
            <ChevronDown className="w-3.5 h-3.5 stroke-[2.3] transition-transform duration-150 group-data-[state=open]:rotate-180" />
          </span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        sideOffset={8}
        collisionPadding={12}
        className="w-[var(--radix-dropdown-menu-trigger-width)] min-w-[200px] bg-white dark:bg-slate-900 border-[#DCE5F2] dark:border-slate-800 rounded-xl p-1.5 shadow-[0_12px_28px_-8px_rgba(11,31,75,0.16)] z-50"
      >
        {options.map((opt) => {
          const isActive = opt.value === value;
          return (
            <DropdownMenuItem
              key={opt.value}
              disabled={opt.disabled}
              onClick={() => !opt.disabled && onSelect(opt.value)}
              className={cn(
                'flex items-center justify-between gap-3 px-2.5 py-2 rounded-lg text-xs my-0.5',
                opt.disabled
                  ? 'opacity-50 cursor-not-allowed text-slate-400'
                  : 'cursor-pointer',
                isActive
                  ? 'bg-[#EAF2FF] dark:bg-blue-950/60 text-[#155EEF] dark:text-blue-300 font-semibold'
                  : 'text-[#071B44] dark:text-slate-200 hover:bg-[#F6F9FE] dark:hover:bg-slate-800 font-medium'
              )}
            >
              <span>{opt.label}</span>
              {isActive && <Check className="w-3.5 h-3.5 text-[#155EEF] dark:text-blue-400 shrink-0" />}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function ExploreFeeStructureSection({
  languages,
  selectedLanguage,
  onSelectLanguage,
  startDates,
  selectedStartDate,
  onSelectStartDate,
  branches,
  selectedBranch,
  onSelectBranch,
  embedded = false,
}: {
  languages?: string[];
  selectedLanguage: 'English' | 'Hindi';
  onSelectLanguage: (lang: 'English' | 'Hindi') => void;
  startDates: string[];
  selectedStartDate: string;
  onSelectStartDate: (date: string) => void;
  branches: ManagedCourseBranch[];
  selectedBranch: string;
  onSelectBranch: (branch: string) => void;
  embedded?: boolean;
}) {
  const hindiEnabled = Boolean(languages?.includes('Hindi'));
  const availableLanguageCount = hindiEnabled ? 2 : 1;
  const displayStartDate = selectedStartDate || startDates[0] || '02 Apr, 2027';

  return (
    <section data-explore-fee-structure="true" className={cn(!embedded && 'w-full')}>
      {!embedded && (
        <div className="flex items-center gap-2.5 mb-4 sm:mb-5">
          <span
            aria-hidden="true"
            className="w-[3px] h-[18px] rounded-full bg-[#155EEF] shrink-0"
          />
          <h2 className="text-[19px] sm:text-[21px] font-bold text-[#071B44] dark:text-white tracking-[-0.02em] leading-snug">
            Explore Fee Structure
          </h2>
        </div>
      )}

      {/* Single Unified Elevated Configurator Bar (Medium | Starting Date | Campus) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#E8EEF6] dark:divide-slate-800 rounded-[18px] bg-white dark:bg-slate-900 border border-[#DCE6F3] dark:border-slate-800 shadow-[0_8px_22px_-14px_rgba(11,31,75,0.14),0_1px_3px_rgba(11,31,75,0.03)] overflow-hidden">
        <FeeSegmentSelector
          id="explore-fee-medium"
          label="Medium"
          helper={`${availableLanguageCount} Medium available`}
          value={selectedLanguage}
          icon={Globe}
          options={[
            { value: 'English', label: 'English' },
            { value: 'Hindi', label: 'Hindi', disabled: !hindiEnabled },
          ]}
          onSelect={(val) => onSelectLanguage(val as 'English' | 'Hindi')}
        />

        <FeeSegmentSelector
          id="explore-fee-date"
          label="Starting Date"
          helper={`${Math.max(1, startDates.length)} Date${startDates.length > 1 ? 's' : ''} available`}
          value={displayStartDate}
          icon={Calendar}
          options={
            startDates.length > 0
              ? startDates.map((d) => ({ value: d, label: d }))
              : [{ value: '02 Apr, 2027', label: '02 Apr, 2027' }]
          }
          onSelect={onSelectStartDate}
        />

        <FeeSegmentSelector
          id="explore-fee-campus"
          label="Campus"
          helper={`${branches.length} Campus available`}
          value={selectedBranch}
          icon={MapPin}
          options={branches.map((b) => ({ value: b.name, label: b.name }))}
          onSelect={onSelectBranch}
        />
      </div>

      {/* Single Unified Fee Schedule & Refund Policy Card (Zero Horizontal Scroll on Mobile) */}
      <div
        data-unified-fee-card="true"
        className="mt-5 rounded-[20px] bg-white dark:bg-slate-900 border border-[#DCE6F3] dark:border-slate-800 shadow-[0_12px_32px_-20px_rgba(11,31,75,0.14),0_2px_8px_-3px_rgba(11,31,75,0.03)] overflow-hidden"
      >
        {/* Unified Card Header */}
        <div className="px-5 sm:px-6 py-4 bg-[linear-gradient(90deg,#EAF2FF_0%,#F2F7FE_100%)] dark:bg-blue-950/50 border-b border-[#D9E6FA] dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[15px] sm:text-[16px] font-extrabold text-[#071B44] dark:text-white tracking-[-0.015em]">
            1st Year Fee Structure
          </h3>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/90 dark:bg-slate-900 border border-[#CEE0FB] dark:border-slate-700 text-[11px] font-semibold text-[#155EEF] dark:text-blue-300 whitespace-nowrap">
            <MapPin className="w-3 h-3 stroke-[2.2]" />
            <span>{selectedBranch}</span>
          </span>
        </div>

        {/* Tier 1: Fee Valid Till 20 Jan 2027 */}
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.06em] text-[#071B44] dark:text-white">
              <span className="w-2 h-2 rounded-full bg-[#155EEF]" aria-hidden="true" />
              <span>Fee Valid Till 20 Jan 2027</span>
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#ECFDF5] dark:bg-emerald-950/60 border border-[#BBF7D0] dark:border-emerald-800/60 text-[10.5px] font-bold text-[#15803D] dark:text-emerald-300 whitespace-nowrap">
              Save ₹5,000 on Full Payment
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {/* Pay in Full — Highlighted Best Value */}
            <div className="rounded-[14px] bg-[#F5FBF8] dark:bg-emerald-950/20 border border-[#CDEBD8] dark:border-emerald-900/50 p-4 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#DCFCE7] dark:bg-emerald-950/70 text-[#166534] dark:text-emerald-300 text-[10px] font-bold uppercase tracking-[0.05em]">
                  Pay in Full
                </span>
                <span className="text-[11px] font-semibold text-[#15803D] dark:text-emerald-400">
                  Best Value
                </span>
              </div>
              <div className="flex items-end justify-between gap-3 pt-1">
                <div>
                  <span className="block text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#64748B] dark:text-slate-400">
                    Last Date
                  </span>
                  <span className="block mt-0.5 text-[13px] font-semibold text-[#071B44] dark:text-slate-200 tabular-nums">
                    20 Jan 2027
                  </span>
                </div>
                <span className="text-[22px] sm:text-[24px] font-extrabold text-[#071B44] dark:text-white tracking-[-0.025em] leading-none tabular-nums">
                  ₹93,000
                </span>
              </div>
            </div>

            {/* Pay in Parts — Clean Installment Breakdown */}
            <div className="rounded-[14px] bg-[#F8FAFE] dark:bg-slate-800/40 border border-[#E3EAF4] dark:border-slate-800 p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#FEF3C7] dark:bg-amber-950/70 text-[#92400E] dark:text-amber-300 text-[10px] font-bold uppercase tracking-[0.05em]">
                  Pay in Parts
                </span>
                <span className="text-[11.5px] font-semibold text-[#475569] dark:text-slate-300 tabular-nums">
                  Total ₹98,000
                </span>
              </div>
              <div className="divide-y divide-[#E8EEF6] dark:divide-slate-700/70 text-[12.5px]">
                <div className="py-1.5 first:pt-0 flex items-center justify-between gap-2">
                  <span className="text-[#475569] dark:text-slate-300 font-medium">1st Part</span>
                  <span className="text-[#64748B] dark:text-slate-400 tabular-nums">20 Jan 2027</span>
                  <span className="font-bold text-[#071B44] dark:text-white tabular-nums">₹25,000</span>
                </div>
                <div className="py-1.5 flex items-center justify-between gap-2">
                  <span className="text-[#475569] dark:text-slate-300 font-medium">2nd Part</span>
                  <span className="text-[#64748B] dark:text-slate-400 tabular-nums">31 Mar 2027</span>
                  <span className="font-bold text-[#071B44] dark:text-white tabular-nums">₹39,000</span>
                </div>
                <div className="py-1.5 last:pb-0 flex items-center justify-between gap-2">
                  <span className="text-[#475569] dark:text-slate-300 font-medium">3rd Part</span>
                  <span className="text-[#64748B] dark:text-slate-400 tabular-nums">16 May 2027</span>
                  <span className="font-bold text-[#071B44] dark:text-white tabular-nums">₹34,000</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Hairline Divider Between Fee Tiers */}
        <div className="border-t border-[#E6ECF5] dark:border-slate-800 mx-5 sm:mx-6" />

        {/* Tier 2: Final Fee */}
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.06em] text-[#071B44] dark:text-white">
              <span className="w-2 h-2 rounded-full bg-[#64748B]" aria-hidden="true" />
              <span>Final Fee</span>
            </span>
            <span className="text-[11px] font-medium text-[#64748B] dark:text-slate-400">
              After 20 Jan 2027
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {/* Pay in Full */}
            <div className="rounded-[14px] bg-[#F8FAFE] dark:bg-slate-800/40 border border-[#E3EAF4] dark:border-slate-800 p-4 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#DCFCE7] dark:bg-emerald-950/70 text-[#166534] dark:text-emerald-300 text-[10px] font-bold uppercase tracking-[0.05em]">
                  Pay in Full
                </span>
              </div>
              <div className="flex items-end justify-between gap-3 pt-1">
                <div>
                  <span className="block text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#64748B] dark:text-slate-400">
                    Last Date
                  </span>
                  <span className="block mt-0.5 text-[13px] font-semibold text-[#071B44] dark:text-slate-200 tabular-nums">
                    31 Mar 2027
                  </span>
                </div>
                <span className="text-[22px] sm:text-[24px] font-extrabold text-[#071B44] dark:text-white tracking-[-0.025em] leading-none tabular-nums">
                  ₹98,000
                </span>
              </div>
            </div>

            {/* Pay in Parts */}
            <div className="rounded-[14px] bg-[#F8FAFE] dark:bg-slate-800/40 border border-[#E3EAF4] dark:border-slate-800 p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#FEF3C7] dark:bg-amber-950/70 text-[#92400E] dark:text-amber-300 text-[10px] font-bold uppercase tracking-[0.05em]">
                  Pay in Parts
                </span>
                <span className="text-[11.5px] font-semibold text-[#475569] dark:text-slate-300 tabular-nums">
                  Total ₹1,03,000
                </span>
              </div>
              <div className="divide-y divide-[#E8EEF6] dark:divide-slate-700/70 text-[12.5px]">
                <div className="py-1.5 first:pt-0 flex items-center justify-between gap-2">
                  <span className="text-[#475569] dark:text-slate-300 font-medium">1st Part</span>
                  <span className="text-[#64748B] dark:text-slate-400 tabular-nums">31 Mar 2027</span>
                  <span className="font-bold text-[#071B44] dark:text-white tabular-nums">₹67,000</span>
                </div>
                <div className="py-1.5 last:pb-0 flex items-center justify-between gap-2">
                  <span className="text-[#475569] dark:text-slate-300 font-medium">2nd Part</span>
                  <span className="text-[#64748B] dark:text-slate-400 tabular-nums">16 May 2027</span>
                  <span className="font-bold text-[#071B44] dark:text-white tabular-nums">₹36,000</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Integrated Refund Policy Footer Strip (Same Single Card) */}
        <div className="px-5 sm:px-6 py-4 bg-[#F5F8FE] dark:bg-slate-800/50 border-t border-[#E3EAF4] dark:border-slate-800">
          <div className="flex items-center gap-2 mb-3">
            <ShieldCheck className="w-4 h-4 text-[#155EEF] dark:text-blue-400 stroke-[2.1] shrink-0" />
            <span className="text-[11.5px] font-bold uppercase tracking-[0.07em] text-[#334155] dark:text-slate-200">
              Refund Details
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-[12px] bg-white dark:bg-slate-900 border border-[#E2EAF4] dark:border-slate-700">
              <div>
                <span className="block text-[12.5px] font-bold text-[#071B44] dark:text-white">
                  1st Refund
                </span>
                <span className="block text-[11px] font-medium text-[#64748B] dark:text-slate-400 mt-0.5 tabular-nums">
                  Last date: 16 Apr 2027
                </span>
              </div>
              <div className="text-right shrink-0">
                <span className="block text-[10px] font-semibold uppercase tracking-[0.05em] text-[#64748B] dark:text-slate-400">
                  Deductible
                </span>
                <span className="block text-[14.5px] font-extrabold text-[#071B44] dark:text-white tabular-nums">
                  ₹15,000
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-[12px] bg-white dark:bg-slate-900 border border-[#E2EAF4] dark:border-slate-700">
              <div>
                <span className="block text-[12.5px] font-bold text-[#071B44] dark:text-white">
                  2nd Refund
                </span>
                <span className="block text-[11px] font-medium text-[#64748B] dark:text-slate-400 mt-0.5 tabular-nums">
                  Last date: 01 May 2027
                </span>
              </div>
              <div className="text-right shrink-0">
                <span className="block text-[10px] font-semibold uppercase tracking-[0.05em] text-[#64748B] dark:text-slate-400">
                  Deductible
                </span>
                <span className="block text-[14.5px] font-extrabold text-[#071B44] dark:text-white tabular-nums">
                  ₹30,000
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
