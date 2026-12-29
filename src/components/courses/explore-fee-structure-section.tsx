'use client';

import React from 'react';
import { Calendar, Check, ChevronDown, Globe, Info, MapPin } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { ManagedCourseBranch } from '@/lib/course-offerings-config';
import { cn } from '@/lib/utils';

type FeeRow = {
  durationLabel?: string;
  admissionKitFee: number;
  tuitionFee: number;
  totalFee: number;
};

type FeePlanConfig = {
  rows: FeeRow[];
  validityText: string;
  notes: string[];
};

function getFeePlanConfig(courseSlug?: string, fallbackCourseFee?: number): FeePlanConfig {
  const s = (courseSlug || '').toLowerCase();

  if (s.includes('jee')) {
    if (s.includes('12-pass')) {
      return {
        rows: [
          {
            admissionKitFee: 15000,
            tuitionFee: 120000,
            totalFee: 135000,
          },
        ],
        validityText: 'The above fees are valid until 31st December 2026.',
        notes: [
          'GST @ 18% will be charged extra',
          'No Cost EMI Available',
          'Admission + Kit Fee of ₹15,000/- is non-refundable.',
        ],
      };
    }

    if (s.includes('class-11')) {
      return {
        rows: [
          {
            durationLabel: '1 Year',
            admissionKitFee: 15000,
            tuitionFee: 110000,
            totalFee: 125000,
          },
          {
            durationLabel: '2 Year',
            admissionKitFee: 30000,
            tuitionFee: 210000,
            totalFee: 240000,
          },
        ],
        validityText: 'The above fees are valid until 31st December 2026.',
        notes: [
          'GST @ 18% will be charged extra',
          'No Cost EMI Available',
          'Admission + Kit Fee of ₹15,000/- & ₹30,000/- is non-refundable.',
        ],
      };
    }

    if (s.includes('class-12')) {
      return {
        rows: [
          {
            admissionKitFee: 15000,
            tuitionFee: 115000,
            totalFee: 130000,
          },
        ],
        validityText: 'The above fees are valid until 31st December 2026.',
        notes: [
          'GST @ 18% will be charged extra',
          'No Cost EMI Available',
          'Admission + Kit Fee of ₹15,000/- is non-refundable.',
        ],
      };
    }
  }

  const total = Math.max(0, Number(fallbackCourseFee || 0));
  const kit = total > 15000 ? 15000 : 0;
  return {
    rows: [
      {
        admissionKitFee: kit,
        tuitionFee: Math.max(0, total - kit),
        totalFee: total,
      },
    ],
    validityText: 'The above fees are valid until 31st December 2026.',
    notes: [
      'GST @ 18% will be charged extra',
      'No Cost EMI Available',
      ...(kit > 0 ? ['Admission + Kit Fee of ₹15,000/- is non-refundable.'] : []),
    ],
  };
}

function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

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
          className="group w-full min-h-[68px] flex items-center justify-between gap-2.5 px-3.5 py-3 rounded-[12px] bg-white dark:bg-slate-900 border border-[#DCE6F3] dark:border-slate-800 hover:border-[#BFD2EE] hover:bg-[#F7FAFE] data-[state=open]:bg-[#EEF4FF] data-[state=open]:border-[#155EEF]/60 dark:hover:bg-slate-800/80 shadow-[0_1px_2px_rgba(7,27,68,0.03)] text-left transition-all duration-150 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#155EEF]/25"
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <span
              aria-hidden="true"
              className="w-8 h-8 rounded-[9px] bg-[#EEF4FF] group-hover:bg-[#E3EEFF] group-data-[state=open]:bg-white dark:bg-blue-950/70 flex items-center justify-center shrink-0 transition-colors"
            >
              <Icon className="w-[15px] h-[15px] text-[#155EEF] dark:text-blue-400 stroke-[1.9]" />
            </span>
            <span className="min-w-0">
              <span className="block text-[10px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-slate-400 leading-none">
                {label}
              </span>
              <span className="block mt-1 text-[13.5px] font-bold text-[#071B44] dark:text-white tracking-[-0.01em] leading-tight truncate">
                {value}
              </span>
              <span className="block text-[11px] font-medium text-[#64748B] dark:text-slate-400 mt-0.5 leading-none truncate">
                {helper}
              </span>
            </span>
          </span>
          <ChevronDown
            aria-hidden="true"
            className="w-4 h-4 text-[#64748B] group-hover:text-[#155EEF] group-data-[state=open]:text-[#155EEF] group-data-[state=open]:rotate-180 shrink-0 transition-all duration-150"
          />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        sideOffset={6}
        collisionPadding={12}
        className="w-[var(--radix-dropdown-menu-trigger-width)] min-w-[190px] bg-white dark:bg-slate-900 border-[#DCE6F3] dark:border-slate-800 rounded-[12px] p-1.5 shadow-[0_12px_28px_-8px_rgba(7,27,68,0.14)] z-50"
      >
        {options.map((opt) => {
          const isActive = opt.value === value;
          return (
            <DropdownMenuItem
              key={opt.value}
              disabled={opt.disabled}
              onClick={() => !opt.disabled && onSelect(opt.value)}
              className={cn(
                'flex items-center justify-between gap-3 px-2.5 py-2 rounded-[8px] text-xs my-0.5',
                opt.disabled
                  ? 'opacity-50 cursor-not-allowed text-slate-400'
                  : 'cursor-pointer',
                isActive
                  ? 'bg-[#EEF4FF] dark:bg-blue-950/60 text-[#155EEF] dark:text-blue-300 font-semibold'
                  : 'text-[#071B44] dark:text-slate-200 hover:bg-[#F7FAFE] dark:hover:bg-slate-800 font-medium'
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
  courseSlug,
  courseFee,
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
  courseSlug?: string;
  courseFee?: number;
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
  const feePlan = getFeePlanConfig(courseSlug, courseFee);
  const hasDurationColumn = feePlan.rows.length > 1;

  return (
    <section data-explore-fee-structure="true" className={cn(!embedded && 'w-full')}>
      {!embedded && (
        <div className="flex items-center gap-2.5 mb-4">
          <span
            aria-hidden="true"
            className="w-[3px] h-[18px] rounded-full bg-[#155EEF] shrink-0"
          />
          <h2 className="text-[18px] sm:text-[20px] font-bold text-[#071B44] dark:text-white tracking-[-0.02em] leading-snug">
            Explore Fee Structure
          </h2>
        </div>
      )}

      {/* Three Consistent Selection Cards (Stacked on Mobile, 3-Column Row on Desktop) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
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

      {/* Unified Classroom Program Fee Structure Card */}
      <div
        data-unified-fee-card="true"
        className="mt-4 rounded-[16px] bg-white dark:bg-slate-900 border border-[#DCE6F3] dark:border-slate-800 shadow-[0_1px_2px_rgba(7,27,68,0.04),0_10px_28px_-18px_rgba(7,27,68,0.12)] overflow-hidden"
      >
        {/* Header Strip */}
        <div className="px-4 sm:px-5 py-3.5 bg-[#F7FAFE] dark:bg-slate-800/50 border-b border-[#E6EDF6] dark:border-slate-800">
          <p className="text-[12.5px] sm:text-[13px] font-medium text-[#475569] dark:text-slate-300 leading-snug">
            <span className="font-bold text-[#071B44] dark:text-white">CLASSROOM</span> Mode is
            available for student who wants to study in offline center
          </p>
        </div>

        {/* Fee Breakdown Body */}
        <div className="p-4 sm:p-5">
          {hasDurationColumn ? (
            <>
              {/* Desktop / Tablet: Clean 4-Column Comparison Table */}
              <div className="hidden sm:block rounded-[12px] border border-[#E6EDF6] dark:border-slate-800 overflow-hidden">
                <div className="grid grid-cols-4 bg-[#EEF4FF] dark:bg-blue-950/50 border-b border-[#DCE6F3] dark:border-slate-800 text-[11.5px] font-bold text-[#071B44] dark:text-white text-center">
                  <div className="px-3 py-3 border-r border-[#DCE6F3]/80 dark:border-slate-800">
                    Course Duration
                  </div>
                  <div className="px-3 py-3 border-r border-[#DCE6F3]/80 dark:border-slate-800">
                    Admission + Kit Fee
                  </div>
                  <div className="px-3 py-3 border-r border-[#DCE6F3]/80 dark:border-slate-800">
                    Tuition Fee*
                  </div>
                  <div className="px-3 py-3 leading-tight">
                    Total Fee
                    <span className="block text-[10.5px] font-semibold text-[#475569] dark:text-slate-300 mt-0.5">
                      (Excluding GST)
                    </span>
                  </div>
                </div>

                {feePlan.rows.map((row, idx) => (
                  <div
                    key={row.durationLabel || idx}
                    className={cn(
                      'grid grid-cols-4 text-center items-center text-[14px] tabular-nums',
                      idx > 0 && 'border-t border-[#E6EDF6] dark:border-slate-800 bg-[#F7FAFE] dark:bg-slate-800/35'
                    )}
                  >
                    <div className="px-3 py-4 font-bold text-[#071B44] dark:text-white border-r border-[#E6EDF6] dark:border-slate-800">
                      {row.durationLabel}
                    </div>
                    <div className="px-3 py-4 font-semibold text-[#334155] dark:text-slate-200 border-r border-[#E6EDF6] dark:border-slate-800">
                      {formatInr(row.admissionKitFee)}
                    </div>
                    <div className="px-3 py-4 font-semibold text-[#334155] dark:text-slate-200 border-r border-[#E6EDF6] dark:border-slate-800">
                      {formatInr(row.tuitionFee)}
                    </div>
                    <div className="px-3 py-4 font-extrabold text-[#071B44] dark:text-white text-[15px]">
                      {formatInr(row.totalFee)}
                    </div>
                  </div>
                ))}
              </div>

              {/* Mobile: Stacked Zero-Scroll Cards */}
              <div className="sm:hidden space-y-3">
                {feePlan.rows.map((row, idx) => (
                  <div
                    key={row.durationLabel || idx}
                    className="rounded-[12px] border border-[#E6EDF6] dark:border-slate-800 bg-[#F7FAFE] dark:bg-slate-800/40 overflow-hidden"
                  >
                    <div className="px-4 py-2.5 bg-[#EEF4FF] dark:bg-blue-950/50 border-b border-[#DCE6F3] dark:border-slate-800 flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#475569] dark:text-slate-300">
                        Course Duration
                      </span>
                      <span className="text-[13px] font-extrabold text-[#071B44] dark:text-white">
                        {row.durationLabel}
                      </span>
                    </div>
                    <div className="px-4 py-3 space-y-2 text-[13px]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#475569] dark:text-slate-300 font-medium">
                          Admission + Kit Fee
                        </span>
                        <span className="font-semibold text-[#071B44] dark:text-white tabular-nums">
                          {formatInr(row.admissionKitFee)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E6EDF6] dark:border-slate-700/70">
                        <span className="text-[#475569] dark:text-slate-300 font-medium">
                          Tuition Fee*
                        </span>
                        <span className="font-semibold text-[#071B44] dark:text-white tabular-nums">
                          {formatInr(row.tuitionFee)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#DCE6F3] dark:border-slate-700">
                        <span className="font-bold text-[#071B44] dark:text-white">
                          Total Fee{' '}
                          <span className="text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                            (Excluding GST)
                          </span>
                        </span>
                        <span className="text-[16px] font-extrabold text-[#071B44] dark:text-white tabular-nums">
                          {formatInr(row.totalFee)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            /* Single-Tier Programs (JEE Class 12, JEE Dropper, & non-JEE fallback): 3 Clean Stat Tiles */
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-[12px] border border-[#E6EDF6] dark:border-slate-800 bg-[#F7FAFE] dark:bg-slate-800/40 overflow-hidden text-center flex flex-col">
                <div className="px-3 py-2.5 bg-[#EEF4FF]/70 dark:bg-slate-800 border-b border-[#E6EDF6] dark:border-slate-700/80 text-[11.5px] font-bold text-[#334155] dark:text-slate-200 min-h-[46px] flex items-center justify-center">
                  Admission + Kit Fee
                </div>
                <div className="px-3 py-4 sm:py-5 text-[18px] sm:text-[19px] font-extrabold text-[#071B44] dark:text-white tabular-nums flex-1 flex items-center justify-center">
                  {formatInr(feePlan.rows[0].admissionKitFee)}
                </div>
              </div>

              <div className="rounded-[12px] border border-[#E6EDF6] dark:border-slate-800 bg-[#F7FAFE] dark:bg-slate-800/40 overflow-hidden text-center flex flex-col">
                <div className="px-3 py-2.5 bg-[#EEF4FF]/70 dark:bg-slate-800 border-b border-[#E6EDF6] dark:border-slate-700/80 text-[11.5px] font-bold text-[#334155] dark:text-slate-200 min-h-[46px] flex items-center justify-center">
                  Tuition Fee*
                </div>
                <div className="px-3 py-4 sm:py-5 text-[18px] sm:text-[19px] font-extrabold text-[#071B44] dark:text-white tabular-nums flex-1 flex items-center justify-center">
                  {formatInr(feePlan.rows[0].tuitionFee)}
                </div>
              </div>

              <div className="rounded-[12px] border border-[#C9DDFB] dark:border-blue-800/70 bg-[#EEF4FF] dark:bg-blue-950/40 overflow-hidden text-center flex flex-col">
                <div className="px-3 py-2.5 bg-[#E1ECFF] dark:bg-blue-950/70 border-b border-[#C9DDFB] dark:border-blue-800/70 text-[11.5px] font-bold text-[#071B44] dark:text-white leading-tight min-h-[46px] flex flex-col items-center justify-center">
                  <span>Total Fee</span>
                  <span className="text-[10px] font-semibold text-[#475569] dark:text-slate-300 mt-0.5">
                    (Excluding GST)
                  </span>
                </div>
                <div className="px-3 py-4 sm:py-5 text-[20px] sm:text-[21px] font-extrabold text-[#071B44] dark:text-white tabular-nums flex-1 flex items-center justify-center">
                  {formatInr(feePlan.rows[0].totalFee)}
                </div>
              </div>
            </div>
          )}

          {/* Validity Row */}
          <div className="mt-4 pt-3.5 border-t border-[#E6EDF6] dark:border-slate-800">
            <p className="text-[12.5px] font-medium text-[#475569] dark:text-slate-300 flex items-center gap-2">
              <Info className="w-4 h-4 text-[#155EEF] shrink-0" aria-hidden="true" />
              <span>{feePlan.validityText}</span>
            </p>
          </div>
        </div>

        {/* Important Notes Footer Strip */}
        <div className="px-4 sm:px-5 py-3.5 bg-[#F7FAFE] dark:bg-slate-800/50 border-t border-[#E6EDF6] dark:border-slate-800">
          <ul className="space-y-1 text-[12px] font-medium text-[#475569] dark:text-slate-300 leading-relaxed">
            {feePlan.notes.map((note) => (
              <li key={note} className="flex items-start gap-2">
                <span className="text-[#155EEF] font-bold leading-relaxed shrink-0" aria-hidden="true">
                  *
                </span>
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
