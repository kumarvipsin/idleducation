'use client';

import { useEffect, useMemo, useState } from 'react';
import { format } from 'date-fns';
import {
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  Clock,
  XCircle,
} from 'lucide-react';
import { useAuth } from '@/context/auth-context';
import { getAttendanceByStudent } from '@/app/actions/attendance';
import { Skeleton } from '@/components/ui/skeleton';

interface StudentAttendanceItem {
  id: string;
  sessionDate?: string;
  status?: string;
  entryTime?: string | null;
  remark?: string | null;
  absenceReason?: string | null;
  subjectName?: string;
  subjectId?: string;
  classId?: string;
  batchId?: string;
}

type StatusFilter = 'ALL' | 'PRESENT' | 'ABSENT' | 'LATE' | 'ON_LEAVE';

function formatSessionDate(raw?: string): string {
  if (!raw) return '—';
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return format(parsed, 'dd MMM yyyy');
}

function getMonthKey(raw?: string): string | null {
  if (!raw || raw.length < 7) return null;
  const match = raw.match(/^(\d{4}-\d{2})/);
  return match ? match[1] : null;
}

function formatMonthLabel(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  if (!y || !m) return monthKey;
  return format(new Date(y, m - 1, 1), 'MMMM yyyy');
}

function AttendanceStatusBadge({ status }: { status?: string }) {
  const norm = String(status || '').trim().toUpperCase();
  if (norm === 'PRESENT') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
        <CheckCircle2 className="w-3 h-3" />
        Present
      </span>
    );
  }
  if (norm === 'LATE') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
        <Clock className="w-3 h-3" />
        Late
      </span>
    );
  }
  if (norm === 'ON_LEAVE' || norm === 'LEAVE') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#1D4ED8]">
        <CalendarDays className="w-3 h-3" />
        On Leave
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700">
      <XCircle className="w-3 h-3" />
      Absent
    </span>
  );
}

export default function StudentAttendancePage() {
  const { user, loading: authLoading } = useAuth();
  const [records, setRecords] = useState<StudentAttendanceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');

  useEffect(() => {
    let mounted = true;
    if (authLoading) return;
    if (!user?.uid) {
      setLoading(false);
      return;
    }

    const loadAttendance = async () => {
      setLoading(true);
      try {
        const res = await getAttendanceByStudent(user.uid);
        if (!mounted) return;
        if (res?.success && Array.isArray(res.data)) {
          setRecords(res.data as StudentAttendanceItem[]);
        } else {
          setRecords([]);
        }
      } catch {
        if (mounted) setRecords([]);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void loadAttendance();
    return () => {
      mounted = false;
    };
  }, [user?.uid, authLoading]);

  const monthOptions = useMemo(() => {
    const keys = new Set<string>();
    for (const r of records) {
      const k = getMonthKey(r.sessionDate);
      if (k) keys.add(k);
    }
    return Array.from(keys).sort((a, b) => b.localeCompare(a));
  }, [records]);

  const monthScopedRecords = useMemo(() => {
    if (selectedMonth === 'ALL') return records;
    return records.filter((r) => getMonthKey(r.sessionDate) === selectedMonth);
  }, [records, selectedMonth]);

  const stats = useMemo(() => {
    const total = monthScopedRecords.length;
    const present = monthScopedRecords.filter(
      (r) => String(r.status || '').toUpperCase() === 'PRESENT'
    ).length;
    const late = monthScopedRecords.filter(
      (r) => String(r.status || '').toUpperCase() === 'LATE'
    ).length;
    const absent = monthScopedRecords.filter(
      (r) => String(r.status || '').toUpperCase() === 'ABSENT'
    ).length;
    const leave = monthScopedRecords.filter((r) => {
      const s = String(r.status || '').toUpperCase();
      return s === 'ON_LEAVE' || s === 'LEAVE';
    }).length;
    const percentage = total > 0 ? Math.round(((present + late) / total) * 100) : 0;
    return { total, present, late, absent, leave, percentage };
  }, [monthScopedRecords]);

  const visibleRecords = useMemo(() => {
    if (statusFilter === 'ALL') return monthScopedRecords;
    return monthScopedRecords.filter((r) => {
      const s = String(r.status || '').toUpperCase();
      if (statusFilter === 'ON_LEAVE') return s === 'ON_LEAVE' || s === 'LEAVE';
      return s === statusFilter;
    });
  }, [monthScopedRecords, statusFilter]);

  return (
    <div className="w-full max-w-5xl mx-auto space-y-5 antialiased">
      {/* Header Bar */}
      <section className="bg-white border border-[#E8EDF3] rounded-lg px-5 py-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-base sm:text-lg font-semibold tracking-tight text-[#0B1B43] flex items-center gap-2">
            <CalendarCheck className="w-4.5 h-4.5 text-[#155EEF]" />
            <span>My Attendance</span>
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Track your daily class attendance record and overall presence rate.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            aria-label="Filter by month"
            className="h-8 rounded-md border border-[#DCE4F0] bg-[#F8FAFC] px-2.5 text-xs font-semibold text-[#0B1B43] focus:outline-none focus:border-[#155EEF]"
          >
            <option value="ALL">All Months</option>
            {monthOptions.map((m) => (
              <option key={m} value={m}>
                {formatMonthLabel(m)}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Summary Strip */}
      <section className="bg-white border border-[#E8EDF3] rounded-lg grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E8EDF3]">
        <div className="px-5 py-4">
          <p className="text-xs font-medium text-[#64748B]">Attendance Rate</p>
          {loading ? (
            <Skeleton className="h-7 w-14 mt-1.5" />
          ) : (
            <p className="text-2xl font-semibold text-[#155EEF] mt-1 tabular-nums">
              {stats.percentage}%
            </p>
          )}
          <p className="text-[11px] text-[#64748B] mt-1">
            {stats.total} {stats.total === 1 ? 'session' : 'sessions'} logged
          </p>
        </div>

        <div className="px-5 py-4">
          <p className="text-xs font-medium text-[#64748B]">Present</p>
          {loading ? (
            <Skeleton className="h-7 w-12 mt-1.5" />
          ) : (
            <p className="text-2xl font-semibold text-emerald-700 mt-1 tabular-nums">
              {stats.present}
            </p>
          )}
          <p className="text-[11px] text-[#64748B] mt-1">On-time check-ins</p>
        </div>

        <div className="px-5 py-4">
          <p className="text-xs font-medium text-[#64748B]">Absent</p>
          {loading ? (
            <Skeleton className="h-7 w-12 mt-1.5" />
          ) : (
            <p className="text-2xl font-semibold text-rose-600 mt-1 tabular-nums">
              {stats.absent}
            </p>
          )}
          <p className="text-[11px] text-[#64748B] mt-1">Missed classes</p>
        </div>

        <div className="px-5 py-4">
          <p className="text-xs font-medium text-[#64748B]">Late / Leave</p>
          {loading ? (
            <Skeleton className="h-7 w-12 mt-1.5" />
          ) : (
            <p className="text-2xl font-semibold text-amber-600 mt-1 tabular-nums">
              {stats.late + stats.leave}
            </p>
          )}
          <p className="text-[11px] text-[#64748B] mt-1">
            {stats.late} late · {stats.leave} leave
          </p>
        </div>
      </section>

      {/* Attendance Log */}
      <section className="bg-white border border-[#E8EDF3] rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E8EDF3] flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-[#0B1B43]">
            Attendance History ({visibleRecords.length})
          </h2>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { value: 'ALL', label: 'All' },
                { value: 'PRESENT', label: 'Present' },
                { value: 'ABSENT', label: 'Absent' },
                { value: 'LATE', label: 'Late' },
                { value: 'ON_LEAVE', label: 'Leave' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setStatusFilter(opt.value)}
                className={`px-2.5 py-1 rounded-md text-[11.5px] font-semibold transition-colors cursor-pointer ${
                  statusFilter === opt.value
                    ? 'bg-[#E8F0FE] text-[#1D4ED8] border border-[#C7DBFC]'
                    : 'bg-[#F8FAFC] text-[#64748B] border border-[#E8EDF3] hover:text-[#0B1B43]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-[#E8EDF3]">
          {loading ? (
            <div className="p-5 space-y-3">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : visibleRecords.length === 0 ? (
            <div className="px-5 py-10 text-center space-y-1">
              <CalendarCheck className="w-7 h-7 text-[#94A3B8] mx-auto mb-1" />
              <p className="text-sm font-semibold text-[#0B1B43]">
                No attendance records yet
              </p>
              <p className="text-xs text-[#64748B]">
                Your daily attendance entries will appear here once marked by your teacher or branch.
              </p>
            </div>
          ) : (
            visibleRecords.map((item) => (
              <div
                key={item.id}
                className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 hover:bg-[#F8FAFC]/70 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-[#0B1B43] tabular-nums">
                      {formatSessionDate(item.sessionDate)}
                    </span>
                    {item.entryTime && (
                      <span className="text-[11.5px] text-[#64748B] inline-flex items-center gap-1 tabular-nums">
                        <Clock className="w-3 h-3 text-[#94A3B8]" />
                        {item.entryTime}
                      </span>
                    )}
                  </div>
                  {(item.subjectName || item.remark || item.absenceReason) && (
                    <p className="text-xs text-[#64748B] mt-0.5 truncate max-w-xl">
                      {[item.subjectName, item.remark || item.absenceReason].filter(Boolean).join(' · ')}
                    </p>
                  )}
                </div>

                <AttendanceStatusBadge status={item.status} />
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
