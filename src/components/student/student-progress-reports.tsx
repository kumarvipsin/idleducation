'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { format } from 'date-fns';
import { ArrowRight, CalendarDays, FileCheck2, Lock } from 'lucide-react';
import { getStudentProgressReports } from '@/app/actions';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export interface StudentProgressReportItem {
  id: string;
  reportType?: 'weekly' | 'monthly';
  year?: number;
  month?: string;
  week?: string;
  teacherName?: string;
  report?: string;
  createdAt?: string;
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const WEEK_OPTIONS = [
  { num: 1, label: 'Week 1', shortLabel: 'Week 1 (1–7)' },
  { num: 2, label: 'Week 2', shortLabel: 'Week 2 (8–14)' },
  { num: 3, label: 'Week 3', shortLabel: 'Week 3 (15–21)' },
  { num: 4, label: 'Week 4', shortLabel: 'Week 4 (22–28)' },
  { num: 5, label: 'Week 5', shortLabel: 'Week 5 (29–31)' },
];

function getWeekIndexForDay(dayOfMonth: number): number {
  return Math.min(5, Math.max(1, Math.ceil(dayOfMonth / 7)));
}

function parseMonthIndex(monthName?: string, createdAt?: string): number {
  const normalized = String(monthName || '').trim().toLowerCase();
  const idx = MONTHS.findIndex((m) => m.toLowerCase() === normalized);
  if (idx >= 0) return idx;
  if (createdAt) {
    const parsed = new Date(createdAt);
    if (!Number.isNaN(parsed.getTime())) return parsed.getMonth();
  }
  return new Date().getMonth();
}

function parseReportYear(item: StudentProgressReportItem): number {
  if (typeof item.year === 'number' && !Number.isNaN(item.year)) return item.year;
  if (item.createdAt) {
    const parsed = new Date(item.createdAt);
    if (!Number.isNaN(parsed.getTime())) return parsed.getFullYear();
  }
  return new Date().getFullYear();
}

function extractWeekNumber(weekStr?: string, createdAt?: string): number {
  const matched = String(weekStr || '').match(/week\s*(\d)/i);
  if (matched) {
    const num = Number(matched[1]);
    if (num >= 1 && num <= 5) return num;
  }
  if (createdAt) {
    const parsed = new Date(createdAt);
    if (!Number.isNaN(parsed.getTime())) return getWeekIndexForDay(parsed.getDate());
  }
  return 1;
}

function isWeeklyReport(item: StudentProgressReportItem): boolean {
  return item.reportType === 'weekly' || Boolean(String(item.week || '').trim());
}

function formatDateSafe(raw?: string): string {
  if (!raw) return '';
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return '';
  return format(parsed, 'dd MMM yyyy');
}

interface StudentProgressReportsSectionProps {
  studentId?: string;
  fallbackCreatedAt?: string;
  authLoading?: boolean;
  title?: string;
  subtitle?: string;
  headerActionHref?: string;
  headerActionLabel?: string;
  emptyBrowseHref?: string;
  emptyBrowseLabel?: string;
}

export function StudentProgressReportsSection({
  studentId,
  fallbackCreatedAt,
  authLoading = false,
  title = 'Teacher Progress Reports',
  subtitle,
  headerActionHref,
  headerActionLabel,
  emptyBrowseHref,
  emptyBrowseLabel,
}: StudentProgressReportsSectionProps) {
  const [reports, setReports] = useState<StudentProgressReportItem[]>([]);
  const [joiningDateIso, setJoiningDateIso] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const now = useMemo(() => new Date(), []);
  const currentYear = now.getFullYear();
  const currentMonthIndex = now.getMonth();
  const currentWeekNumber = getWeekIndexForDay(now.getDate());
  const currentYm = currentYear * 12 + currentMonthIndex;

  const [selectedYear, setSelectedYear] = useState<number>(currentYear);
  const [selectedMonthIndex, setSelectedMonthIndex] = useState<number>(currentMonthIndex);
  const [selectedScope, setSelectedScope] = useState<string>('all');

  useEffect(() => {
    let mounted = true;
    if (authLoading) return;
    if (!studentId) {
      setReports([]);
      setLoading(false);
      return;
    }

    const load = async () => {
      setLoading(true);
      try {
        const res = await getStudentProgressReports(studentId);
        if (!mounted) return;
        if (res?.success && Array.isArray(res.data)) {
          setReports(res.data as StudentProgressReportItem[]);
          if (typeof (res as any).joiningDate === 'string') {
            setJoiningDateIso((res as any).joiningDate);
          }
        } else {
          setReports([]);
        }
      } catch {
        if (mounted) setReports([]);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void load();
    return () => {
      mounted = false;
    };
  }, [studentId, authLoading]);

  const joiningDate = useMemo(() => {
    const candidate = joiningDateIso || fallbackCreatedAt;
    if (candidate) {
      const parsed = new Date(candidate);
      if (!Number.isNaN(parsed.getTime())) {
        return parsed.getTime() > now.getTime() ? now : parsed;
      }
    }
    return now;
  }, [joiningDateIso, fallbackCreatedAt, now]);

  const joiningYear = joiningDate.getFullYear();
  const joiningMonthIndex = joiningDate.getMonth();
  const joiningYm = joiningYear * 12 + joiningMonthIndex;

  const yearOptions = useMemo(() => {
    const list: number[] = [];
    for (let y = currentYear; y >= joiningYear; y--) {
      list.push(y);
    }
    return list;
  }, [joiningYear, currentYear]);

  const minMonthIdxForSelectedYear = selectedYear === joiningYear ? joiningMonthIndex : 0;
  const maxMonthIdxForSelectedYear = selectedYear === currentYear ? currentMonthIndex : 11;

  const monthOptions = useMemo(() => {
    const list: number[] = [];
    for (let m = minMonthIdxForSelectedYear; m <= maxMonthIdxForSelectedYear; m++) {
      list.push(m);
    }
    return list;
  }, [minMonthIdxForSelectedYear, maxMonthIdxForSelectedYear]);

  const isCurrentYearMonth =
    selectedYear === currentYear && selectedMonthIndex === currentMonthIndex;
  const maxWeekForSelectedMonth = isCurrentYearMonth ? currentWeekNumber : 5;

  // Clamp Year / Month / Week cleanly whenever bounds change
  useEffect(() => {
    if (selectedYear < joiningYear) {
      setSelectedYear(joiningYear);
    } else if (selectedYear > currentYear) {
      setSelectedYear(currentYear);
    }
  }, [selectedYear, joiningYear, currentYear]);

  useEffect(() => {
    if (selectedMonthIndex < minMonthIdxForSelectedYear) {
      setSelectedMonthIndex(minMonthIdxForSelectedYear);
    } else if (selectedMonthIndex > maxMonthIdxForSelectedYear) {
      setSelectedMonthIndex(maxMonthIdxForSelectedYear);
    }
  }, [selectedMonthIndex, minMonthIdxForSelectedYear, maxMonthIdxForSelectedYear]);

  useEffect(() => {
    if (selectedScope.startsWith('week-')) {
      const wNum = Number(selectedScope.replace('week-', ''));
      if (wNum > maxWeekForSelectedMonth) {
        setSelectedScope('all');
      }
    }
  }, [selectedScope, maxWeekForSelectedMonth]);

  // Filter reports strictly within [joiningYm .. currentYm] & in current month <= currentWeekNumber
  const validScopedReports = useMemo(() => {
    return reports.filter((item) => {
      const rYear = parseReportYear(item);
      const rMonthIdx = parseMonthIndex(item.month, item.createdAt);
      const rYm = rYear * 12 + rMonthIdx;
      if (rYm < joiningYm || rYm > currentYm) return false;
      if (rYm === currentYm && isWeeklyReport(item)) {
        const wNum = extractWeekNumber(item.week, item.createdAt);
        if (wNum > currentWeekNumber) return false;
      }
      return true;
    });
  }, [reports, joiningYm, currentYm, currentWeekNumber]);

  // Reports inside the selected Year & Month
  const selectedMonthReports = useMemo(() => {
    return validScopedReports.filter((item) => {
      const rYear = parseReportYear(item);
      const rMonthIdx = parseMonthIndex(item.month, item.createdAt);
      return rYear === selectedYear && rMonthIdx === selectedMonthIndex;
    });
  }, [validScopedReports, selectedYear, selectedMonthIndex]);

  const weeklyCountsByWeek = useMemo(() => {
    const counts = new Map<number, number>();
    for (const item of selectedMonthReports) {
      if (!isWeeklyReport(item)) continue;
      const w = extractWeekNumber(item.week, item.createdAt);
      counts.set(w, (counts.get(w) || 0) + 1);
    }
    return counts;
  }, [selectedMonthReports]);

  const monthlyCountInSelectedMonth = useMemo(
    () => selectedMonthReports.filter((item) => !isWeeklyReport(item)).length,
    [selectedMonthReports]
  );

  const visibleReports = useMemo(() => {
    if (selectedScope === 'all') return selectedMonthReports;
    if (selectedScope === 'monthly') {
      return selectedMonthReports.filter((item) => !isWeeklyReport(item));
    }
    if (selectedScope.startsWith('week-')) {
      const targetWeek = Number(selectedScope.replace('week-', ''));
      return selectedMonthReports.filter(
        (item) =>
          isWeeklyReport(item) && extractWeekNumber(item.week, item.createdAt) === targetWeek
      );
    }
    return selectedMonthReports;
  }, [selectedMonthReports, selectedScope]);

  const joiningLabel = formatDateSafe(joiningDate.toISOString());
  const selectedMonthName = MONTHS[selectedMonthIndex] || MONTHS[currentMonthIndex];

  return (
    <section className="bg-white border border-[#E8EDF3] rounded-lg overflow-hidden">
      {/* Header Row with Year & Month Selectors (Strictly bounded from Joining Date up to Current Month) */}
      <div className="px-5 py-4 sm:px-7 border-b border-[#E8EDF3] flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-[15px] sm:text-base font-semibold tracking-tight text-[#0B1B43]">
              {title}
            </h2>
            {!loading && joiningLabel && (
              <span className="inline-flex items-center gap-1 rounded-md bg-[#EEF4FF] border border-[#DBEAFE] px-2 py-0.5 text-[10.5px] font-semibold text-[#1D4ED8]">
                Joined {joiningLabel}
              </span>
            )}
          </div>
          <p className="text-xs text-[#64748B] mt-0.5">
            {subtitle ||
              `Check weekly or full month evaluations from ${MONTHS[joiningMonthIndex].slice(0, 3)} ${joiningYear} up to Week ${currentWeekNumber}, ${MONTHS[currentMonthIndex].slice(0, 3)} ${currentYear}.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Select
            value={String(selectedYear)}
            onValueChange={(val) => setSelectedYear(Number(val))}
          >
            <SelectTrigger className="h-8 w-[96px] text-xs font-semibold bg-[#F8FAFC] border-[#E2E8F0] rounded-md">
              <SelectValue placeholder="Year" />
            </SelectTrigger>
            <SelectContent align="end">
              {yearOptions.map((y) => (
                <SelectItem key={y} value={String(y)} className="text-xs font-medium">
                  {y}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={String(selectedMonthIndex)}
            onValueChange={(val) => setSelectedMonthIndex(Number(val))}
          >
            <SelectTrigger className="h-8 min-w-[130px] w-auto text-xs font-semibold bg-[#F8FAFC] border-[#E2E8F0] rounded-md">
              <SelectValue placeholder="Month" />
            </SelectTrigger>
            <SelectContent align="end">
              {monthOptions.map((mIdx) => (
                <SelectItem key={mIdx} value={String(mIdx)} className="text-xs font-medium">
                  {MONTHS[mIdx]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {headerActionHref && headerActionLabel && (
            <Link
              href={headerActionHref}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline ml-1"
            >
              <span>{headerActionLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>

      {/* Period Switcher Bar: Full Month + Allowed Weeks (<= Current Week in Current Month) + Monthly Summary */}
      <div className="px-5 py-2.5 sm:px-7 bg-[#F8FAFC] border-b border-[#E8EDF3] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedScope('all')}
            className={`h-7 px-2.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
              selectedScope === 'all'
                ? 'bg-[#102A68] text-white'
                : 'bg-white border border-[#E2E8F0] text-[#475569] hover:text-[#0B1B43] hover:bg-slate-50'
            }`}
          >
            <span>Full Month</span>
            <span
              className={`px-1.5 rounded-full text-[10px] tabular-nums ${
                selectedScope === 'all' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {selectedMonthReports.length}
            </span>
          </button>

          {WEEK_OPTIONS.filter((w) => w.num <= maxWeekForSelectedMonth).map((w) => {
            const scopeKey = `week-${w.num}`;
            const count = weeklyCountsByWeek.get(w.num) || 0;
            const active = selectedScope === scopeKey;
            return (
              <button
                key={scopeKey}
                type="button"
                onClick={() => setSelectedScope(scopeKey)}
                className={`h-7 px-2.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                  active
                    ? 'bg-emerald-700 text-white'
                    : 'bg-white border border-[#E2E8F0] text-[#475569] hover:text-[#0B1B43] hover:bg-slate-50'
                }`}
                title={w.shortLabel}
              >
                <span>{w.label}</span>
                {count > 0 && (
                  <span
                    className={`px-1.5 rounded-full text-[10px] tabular-nums ${
                      active ? 'bg-white/20 text-white' : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setSelectedScope('monthly')}
            className={`h-7 px-2.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
              selectedScope === 'monthly'
                ? 'bg-[#2563EB] text-white'
                : 'bg-white border border-[#E2E8F0] text-[#475569] hover:text-[#0B1B43] hover:bg-slate-50'
            }`}
          >
            <span>Monthly Summary</span>
            {monthlyCountInSelectedMonth > 0 && (
              <span
                className={`px-1.5 rounded-full text-[10px] tabular-nums ${
                  selectedScope === 'monthly' ? 'bg-white/20 text-white' : 'bg-blue-50 text-[#1D4ED8]'
                }`}
              >
                {monthlyCountInSelectedMonth}
              </span>
            )}
          </button>
        </div>

        {isCurrentYearMonth && currentWeekNumber < 5 && (
          <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-[#64748B]">
            <Lock className="w-3 h-3 text-[#94A3B8]" />
            <span>Up to Week {currentWeekNumber} ({selectedMonthName.slice(0, 3)} {selectedYear})</span>
          </span>
        )}
      </div>

      {/* Reports Body */}
      <div className="p-5 sm:px-7 sm:py-6">
        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : visibleReports.length > 0 ? (
          <div className="rounded-lg border border-[#E8EDF3] divide-y divide-[#E8EDF3]">
            {visibleReports.map((item) => {
              const dateLabel = formatDateSafe(item.createdAt);
              const isWeekly = isWeeklyReport(item);
              const itemYear = parseReportYear(item);
              return (
                <div
                  key={item.id}
                  className="px-4 py-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-start justify-between gap-2 hover:bg-[#F8FAFC]/70 transition-colors"
                >
                  <div className="min-w-0 space-y-1.5 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          isWeekly
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                            : 'bg-[#EEF4FF] border-[#DBEAFE] text-[#1D4ED8]'
                        }`}
                      >
                        {isWeekly ? 'Weekly' : 'Monthly'}
                      </span>
                      <span className="inline-flex items-center rounded-md bg-slate-50 border border-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                        {item.month || selectedMonthName} {itemYear}
                        {isWeekly && item.week ? ` • ${item.week}` : ''}
                      </span>
                      {item.teacherName && (
                        <span className="text-[11px] font-medium text-[#475569]">
                          By {item.teacherName}
                        </span>
                      )}
                      {dateLabel && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-[#64748B]">
                          <CalendarDays className="w-3 h-3 text-[#94A3B8]" />
                          {dateLabel}
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-[13px] text-[#0B1B43] leading-relaxed whitespace-pre-wrap">
                      {item.report}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="min-h-[190px] rounded-lg border border-[#E8EDF3] bg-[#F8FAFC]/55 px-6 py-8 flex flex-col items-center justify-center text-center">
            <div className="w-10 h-10 rounded-xl border border-[#DBEAFE] bg-[#EEF4FF] text-[#1D4ED8] flex items-center justify-center mb-3">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <h3 className="text-sm sm:text-[15px] font-semibold text-[#0B1B43]">
              No Reports Found for {selectedMonthName} {selectedYear}
              {selectedScope.startsWith('week-')
                ? ` (${WEEK_OPTIONS.find((w) => `week-${w.num}` === selectedScope)?.label || ''})`
                : selectedScope === 'monthly'
                  ? ' (Monthly Summary)'
                  : ''}
            </h3>
            <p className="text-xs sm:text-[13px] text-[#64748B] mt-1 max-w-md leading-relaxed">
              {validScopedReports.length > 0
                ? 'Switch the month, year, or week tabs above to inspect your other teacher evaluations.'
                : 'Weekly and monthly evaluations submitted by your teachers will appear here.'}
            </p>
            {emptyBrowseHref && emptyBrowseLabel && (
              <Link
                href={emptyBrowseHref}
                className="mt-4 h-9 px-4 rounded-lg border border-[#DBEAFE] bg-[#EEF4FF]/80 hover:bg-[#E0ECFF] text-[#1D4ED8] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <span>{emptyBrowseLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
