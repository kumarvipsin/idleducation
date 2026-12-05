'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileBarChart2,
  Search,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SandboxErpShell } from '@/components/sandbox/sandbox-erp-shell';
import {
  format12hTime,
  formatDateShort,
  formatMonthLabel,
  getCurrentYYYYMM,
  getTodayIsoDate,
  upsertSandboxAttendance,
  useSandboxErp,
  type SandboxAttendanceStatus,
} from '@/lib/sandbox-erp-store';
import { useToast } from '@/hooks/use-toast';

type AttendanceTab = 'daily' | 'weekly' | 'monthly';

const ATTENDANCE_TAB_TRIGGER_CLS =
  'flex items-center gap-1.5 py-1 px-2 text-[12px] sm:text-[12.5px] font-semibold tracking-[0.3px] transition-colors bg-transparent rounded-lg border-0 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 data-[state=active]:text-[#2864E8] data-[state=active]:font-semibold data-[state=active]:bg-transparent data-[state=active]:shadow-none shadow-none ring-0 outline-none focus:outline-none focus-visible:ring-0 uppercase cursor-pointer';

const STATUS_BUTTONS: Array<{
  status: SandboxAttendanceStatus;
  short: string;
  activeClass: string;
}> = [
  { status: 'Present', short: 'Present', activeClass: 'bg-emerald-600 text-white border-emerald-600' },
  { status: 'Late', short: 'Late', activeClass: 'bg-amber-500 text-white border-amber-500' },
  { status: 'Absent', short: 'Absent', activeClass: 'bg-rose-600 text-white border-rose-600' },
  { status: 'Leave', short: 'Leave', activeClass: 'bg-indigo-600 text-white border-indigo-600' },
];

const STATUS_CHIP_COLOR: Record<SandboxAttendanceStatus, string> = {
  Present: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Late: 'bg-amber-50 text-amber-700 border-amber-200',
  Absent: 'bg-rose-50 text-rose-700 border-rose-200',
  Leave: 'bg-indigo-50 text-indigo-700 border-indigo-200',
};

export default function TestAttendancePage() {
  const { state, hydrated } = useSandboxErp();
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState<AttendanceTab>('daily');
  const [selectedClass, setSelectedClass] = useState<string>('all');
  const [selectedDate, setSelectedDate] = useState<string>(getTodayIsoDate());
  const [selectedMonth, setSelectedMonth] = useState<string>(getCurrentYYYYMM());
  const [searchTerm, setSearchTerm] = useState<string>('');

  useEffect(() => {
    if (!hydrated || typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const cls = params.get('class');
    const requestedTab = params.get('tab');
    if (cls) setSelectedClass(cls);
    if (requestedTab === 'daily' || requestedTab === 'weekly' || requestedTab === 'monthly') {
      setActiveTab(requestedTab);
    }
  }, [hydrated]);

  const handleTabChange = (val: string) => {
    const next = val as AttendanceTab;
    setActiveTab(next);
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `/test-attendance?tab=${encodeURIComponent(next)}`);
    }
  };

  const classOptions = useMemo(() => {
    const names = Array.from(new Set(state.classes.map((c) => c.name)));
    return names.map((name) => {
      const matchingClassIds = new Set(state.classes.filter((c) => c.name === name).map((c) => c.id));
      const firstBatch = state.batches.find((b) => matchingClassIds.has(b.classId));
      return {
        name,
        timing: firstBatch?.classTime || '',
      };
    });
  }, [state.classes, state.batches]);

  const classStudents = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return state.admissions.filter((adm) => {
      if (selectedClass !== 'all' && adm.className !== selectedClass) return false;
      if (!q) return true;
      return (
        adm.studentUniqueId.toLowerCase().includes(q) ||
        adm.studentName.toLowerCase().includes(q) ||
        adm.batchName.toLowerCase().includes(q)
      );
    });
  }, [state.admissions, selectedClass, searchTerm]);

  const dailyRecordsByStudent = useMemo(() => {
    const map = new Map<string, (typeof state.attendanceLogs)[0]>();
    state.attendanceLogs.forEach((log) => {
      if (log.date === selectedDate) {
        map.set(log.studentUniqueId, log);
      }
    });
    return map;
  }, [state.attendanceLogs, selectedDate]);

  const dailyStats = useMemo(() => {
    let present = 0;
    let late = 0;
    let absent = 0;
    let leave = 0;

    classStudents.forEach((adm) => {
      const log = dailyRecordsByStudent.get(adm.studentUniqueId);
      if (!log) return;
      if (log.status === 'Present') present += 1;
      else if (log.status === 'Late') late += 1;
      else if (log.status === 'Absent') absent += 1;
      else if (log.status === 'Leave') leave += 1;
    });

    const total = classStudents.length;
    const marked = present + late + absent + leave;
    const rate = marked > 0 ? Math.round(((present + late) / marked) * 100) : 0;
    return { total, present, late, absent, leave, marked, rate };
  }, [classStudents, dailyRecordsByStudent]);

  const recordedDates = useMemo(() => {
    return Array.from(new Set(state.attendanceLogs.map((l) => l.date))).sort().reverse().slice(0, 7);
  }, [state.attendanceLogs]);

  const weekDates = useMemo(() => {
    const dates: string[] = [];
    const end = new Date(selectedDate);
    if (Number.isNaN(end.getTime())) return [];
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date(end);
      d.setDate(end.getDate() - i);
      dates.push(d.toISOString().slice(0, 10));
    }
    return dates;
  }, [selectedDate]);

  const availableMonths = useMemo(() => {
    const set = new Set(state.attendanceLogs.map((l) => l.date.slice(0, 7)));
    const list = Array.from(set).sort().reverse();
    return list.length > 0 ? list : [getCurrentYYYYMM()];
  }, [state.attendanceLogs]);

  const handleMarkStatus = (studentUniqueId: string, status: SandboxAttendanceStatus) => {
    const existing = dailyRecordsByStudent.get(studentUniqueId);
    upsertSandboxAttendance({
      studentUniqueId,
      date: selectedDate,
      status,
      inTime: existing?.inTime,
      outTime: existing?.outTime,
    });
    toast({
      title: `Marked ${status}`,
      description: `${studentUniqueId} updated for ${formatDateShort(selectedDate)}.`,
    });
  };

  const handleTimeUpdate = (
    studentUniqueId: string,
    field: 'inTime' | 'outTime',
    value: string
  ) => {
    const existing = dailyRecordsByStudent.get(studentUniqueId);
    const currentStatus: SandboxAttendanceStatus =
      existing?.status && existing.status !== 'Absent' && existing.status !== 'Leave'
        ? existing.status
        : 'Present';
    upsertSandboxAttendance({
      studentUniqueId,
      date: selectedDate,
      status: currentStatus,
      inTime: field === 'inTime' ? value : existing?.inTime,
      outTime: field === 'outTime' ? value : existing?.outTime,
    });
  };

  const attendanceToolbarControls = (
    <div className="flex items-center gap-2.5 flex-wrap">
      <div className="relative w-[170px] sm:w-[200px]">
        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
        <Input
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search ID or name..."
          className="h-7 pl-8 text-xs bg-white"
        />
      </div>
      <Input
        type="date"
        value={selectedDate}
        onChange={(e) => setSelectedDate(e.target.value)}
        className="h-7 text-xs font-semibold w-[132px] bg-white"
      />
    </div>
  );

  const kpiTiles = [
    {
      id: 'enrolled',
      label: 'ENROLLED',
      dotCls: 'bg-slate-400',
      labelCls: 'text-slate-500',
      value: dailyStats.total,
      valueCls: 'text-slate-900',
      subtitle: selectedClass === 'all' ? 'All classes' : selectedClass,
      subCls: 'text-slate-500',
    },
    {
      id: 'present',
      label: 'PRESENT',
      dotCls: 'bg-emerald-500',
      labelCls: 'text-emerald-700',
      value: dailyStats.present,
      valueCls: 'text-emerald-600',
      subtitle: formatDateShort(selectedDate),
      subCls: 'text-emerald-700/80',
    },
    {
      id: 'late',
      label: 'LATE IN',
      dotCls: 'bg-amber-500',
      labelCls: 'text-amber-700',
      value: dailyStats.late,
      valueCls: 'text-amber-600',
      subtitle: 'After bell start time',
      subCls: 'text-amber-700/80',
    },
    {
      id: 'absent',
      label: 'ABSENT / LEAVE',
      dotCls:
        dailyStats.absent + dailyStats.leave > 0 ? 'bg-rose-500 animate-pulse' : 'bg-slate-400',
      labelCls: dailyStats.absent + dailyStats.leave > 0 ? 'text-rose-700' : 'text-slate-500',
      value: dailyStats.absent + dailyStats.leave,
      valueCls: dailyStats.absent + dailyStats.leave > 0 ? 'text-rose-600' : 'text-slate-800',
      subtitle: `${dailyStats.absent} Absent • ${dailyStats.leave} Leave`,
      subCls: dailyStats.absent + dailyStats.leave > 0 ? 'text-rose-600/80' : 'text-slate-400',
    },
    {
      id: 'rate',
      label: 'ATTENDANCE RATE',
      dotCls: 'bg-[#2864E8]',
      labelCls: 'text-blue-700',
      value: `${dailyStats.rate}%`,
      valueCls: 'text-[#2864E8]',
      subtitle: `${dailyStats.marked}/${dailyStats.total} marked`,
      subCls: 'text-slate-500',
    },
  ];

  const renderClassFilterPills = () => (
    <div className="flex flex-wrap items-center gap-2 px-4 sm:px-6 py-2.5 bg-slate-50/55 border-b border-slate-100">
      <button
        type="button"
        onClick={() => setSelectedClass('all')}
        className={`px-3 py-1 rounded-lg border text-[11.5px] font-semibold transition-colors cursor-pointer ${
          selectedClass === 'all'
            ? 'bg-[#102A68] text-white border-[#102A68]'
            : 'bg-white text-slate-700 border-[#E6ECF4] hover:bg-slate-50'
        }`}
      >
        All Classes ({state.admissions.length})
      </button>

      {classOptions.map((c) => {
        const count = state.admissions.filter((a) => a.className === c.name).length;
        const active = selectedClass === c.name;
        return (
          <button
            key={c.name}
            type="button"
            onClick={() => setSelectedClass(c.name)}
            className={`px-3 py-1 rounded-lg border text-[11.5px] font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
              active
                ? 'bg-[#102A68] text-white border-[#102A68]'
                : 'bg-white text-slate-700 border-[#E6ECF4] hover:bg-slate-50'
            }`}
          >
            <span>
              {c.name} ({count})
            </span>
            {c.timing && (
              <span className={`text-[10.5px] font-normal ${active ? 'text-blue-200' : 'text-slate-500'}`}>
                <Clock className="w-3 h-3 inline mr-0.5" />
                {c.timing}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );

  return (
    <SandboxErpShell
      state={state}
      toolbarControls={attendanceToolbarControls}
    >
      <div className="space-y-6">
        {/* TOP 5 KPI SUMMARY TILES (Matching Test Fee System & Admission Portals) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-4">
          {kpiTiles.map((tile) => (
            <Card
              key={tile.id}
              className="rounded-2xl border border-[#E9EEF5] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.03)]"
            >
              <CardContent className="p-4 flex flex-col justify-between h-full">
                <div className="flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${tile.dotCls}`} />
                  <span
                    className={`text-[11.5px] font-semibold uppercase tracking-[0.4px] truncate ${tile.labelCls}`}
                  >
                    {tile.label}
                  </span>
                </div>
                <div
                  className={`text-[24px] font-bold tracking-tight mt-1.5 tabular-nums leading-tight ${tile.valueCls}`}
                >
                  {tile.value}
                </div>
                <p className={`text-[11px] mt-0.5 truncate ${tile.subCls}`}>{tile.subtitle}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* HORIZONTAL BLUE UNDERLINE TABS (Matching Test Fee System & Admission Portals) */}
        <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-[#2864E8] pb-2 sm:pb-2.5">
            <div className="overflow-x-auto no-scrollbar -mx-1 px-1">
              <TabsList className="bg-transparent dark:bg-transparent p-0 rounded-none h-auto flex items-center gap-1 sm:gap-6 min-w-max border-0 shadow-none">
                <TabsTrigger value="daily" className={ATTENDANCE_TAB_TRIGGER_CLS}>
                  <ClipboardList className="w-[15px] h-[15px] shrink-0" />
                  <span>DAILY ATTENDANCE</span>
                </TabsTrigger>
                <TabsTrigger value="weekly" className={ATTENDANCE_TAB_TRIGGER_CLS}>
                  <CalendarDays className="w-[15px] h-[15px] shrink-0" />
                  <span>WEEKLY REPORT</span>
                </TabsTrigger>
                <TabsTrigger value="monthly" className={ATTENDANCE_TAB_TRIGGER_CLS}>
                  <FileBarChart2 className="w-[15px] h-[15px] shrink-0" />
                  <span>MONTHLY REPORT</span>
                </TabsTrigger>
              </TabsList>
            </div>
          </div>

          {/* TAB 1: DAILY ATTENDANCE */}
          <TabsContent value="daily" className="mt-0">
            <Card className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_1px_3px_rgba(15,23,42,0.03)] font-sans overflow-hidden">
              <CardHeader className="py-2.5 sm:py-3 px-4 sm:px-6 border-b border-slate-100 dark:border-slate-800/80">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div>
                    <CardTitle className="text-base sm:text-[17px] font-bold text-slate-900 dark:text-white tracking-tight uppercase">
                      DAILY ATTENDANCE REGISTER ({classStudents.length})
                    </CardTitle>
                    <CardDescription className="text-xs text-slate-400 font-normal mt-0.5">
                      Mark daily attendance &amp; in/out timings for {formatDateShort(selectedDate)}.
                    </CardDescription>
                  </div>

                  {recordedDates.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 text-xs justify-start md:justify-end">
                      <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mr-0.5">
                        Recorded:
                      </span>
                      {recordedDates.map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setSelectedDate(d)}
                          className={`px-2 py-0.5 rounded-md border text-[10.5px] font-semibold transition-colors cursor-pointer ${
                            selectedDate === d
                              ? 'bg-[#2864E8] text-white border-[#2864E8]'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          {formatDateShort(d)}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </CardHeader>

              {renderClassFilterPills()}

              <CardContent className="p-0">
                {classStudents.length === 0 ? (
                  <p className="p-10 text-center text-xs text-slate-500">
                    No enrolled students found. Admit a student first to mark daily attendance.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          <th className="py-3 px-4 pl-6">Student &amp; Unique ID</th>
                          <th className="py-3 px-4">Class &amp; Scheduled Timing</th>
                          <th className="py-3 px-4">In Time (Aana)</th>
                          <th className="py-3 px-4">Out Time (Jaana)</th>
                          <th className="py-3 px-4 pr-6 text-right">Mark Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {classStudents.map((adm) => {
                          const record = dailyRecordsByStudent.get(adm.studentUniqueId);
                          const status = record?.status;
                          const isOff = status === 'Absent' || status === 'Leave';

                          return (
                            <tr key={adm.studentUniqueId} className="hover:bg-slate-50/60">
                              <td className="py-3 px-4 pl-6">
                                <p className="font-bold text-slate-900">{adm.studentName}</p>
                                <p className="text-[11px] font-semibold text-[#2864E8]">
                                  {adm.studentUniqueId}{' '}
                                  <span className="text-slate-400 font-normal">• S/o {adm.fatherName}</span>
                                </p>
                              </td>
                              <td className="py-3 px-4">
                                <p className="font-semibold text-slate-800">
                                  {adm.className} — {adm.batchName}
                                </p>
                                <p className="text-[11px] text-slate-500 flex items-center gap-1">
                                  <Clock className="w-3 h-3 text-[#2864E8]" />
                                  {adm.classTimeLabel}
                                </p>
                              </td>
                              <td className="py-3 px-4">
                                <Input
                                  type="time"
                                  disabled={isOff}
                                  value={record?.inTime && record.inTime !== '-' ? record.inTime : ''}
                                  onChange={(e) => handleTimeUpdate(adm.studentUniqueId, 'inTime', e.target.value)}
                                  className="h-8 text-xs w-[115px] tabular-nums"
                                />
                                {record?.inTime && record.inTime !== '-' && (
                                  <p className="text-[10px] text-slate-400 mt-0.5">
                                    {format12hTime(record.inTime)}
                                  </p>
                                )}
                              </td>
                              <td className="py-3 px-4">
                                <Input
                                  type="time"
                                  disabled={isOff}
                                  value={record?.outTime && record.outTime !== '-' ? record.outTime : ''}
                                  onChange={(e) => handleTimeUpdate(adm.studentUniqueId, 'outTime', e.target.value)}
                                  className="h-8 text-xs w-[115px] tabular-nums"
                                />
                                {record?.outTime && record.outTime !== '-' && (
                                  <p className="text-[10px] text-slate-400 mt-0.5">
                                    {format12hTime(record.outTime)}
                                  </p>
                                )}
                              </td>
                              <td className="py-3 px-4 pr-6">
                                <div className="flex items-center justify-end gap-1.5 flex-wrap">
                                  {STATUS_BUTTONS.map((btn) => {
                                    const isSelected = status === btn.status;
                                    return (
                                      <button
                                        key={btn.status}
                                        type="button"
                                        onClick={() => handleMarkStatus(adm.studentUniqueId, btn.status)}
                                        className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer ${
                                          isSelected
                                            ? btn.activeClass
                                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                                        }`}
                                      >
                                        {btn.short}
                                      </button>
                                    );
                                  })}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 2: WEEKLY REPORT */}
          <TabsContent value="weekly" className="mt-0">
            <Card className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_1px_3px_rgba(15,23,42,0.03)] font-sans overflow-hidden">
              <CardHeader className="py-2.5 sm:py-3 px-4 sm:px-6 border-b border-slate-100 dark:border-slate-800/80">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div>
                    <CardTitle className="text-base sm:text-[17px] font-bold text-slate-900 dark:text-white tracking-tight uppercase">
                      WEEKLY ATTENDANCE REPORT ({classStudents.length})
                    </CardTitle>
                    <CardDescription className="text-xs text-slate-400 font-normal mt-0.5">
                      Class-wise 7-day attendance &amp; punctuality breakdown.
                    </CardDescription>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#EEF4FF] border border-[#C7DBFC] text-[#102A68] text-[11px] font-semibold self-start sm:self-auto">
                    <Calendar className="w-3.5 h-3.5 text-[#2864E8]" />
                    <span>
                      {weekDates.length > 0
                        ? `${formatDateShort(weekDates[0])} – ${formatDateShort(weekDates[weekDates.length - 1])}`
                        : formatDateShort(selectedDate)}
                    </span>
                  </span>
                </div>
              </CardHeader>

              {renderClassFilterPills()}

              <CardContent className="p-0">
                {classStudents.length === 0 ? (
                  <p className="p-10 text-center text-xs text-slate-500">
                    No enrolled students yet for weekly report.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          <th className="py-3 px-4 pl-6">Student &amp; Unique ID</th>
                          <th className="py-3 px-4">Class &amp; Timing</th>
                          <th className="py-3 px-4">Weekly Day Log</th>
                          <th className="py-3 px-4 text-center">Present / Late</th>
                          <th className="py-3 px-4 text-center">Absent / Leave</th>
                          <th className="py-3 px-4 pr-6 text-right">Weekly %</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {classStudents.map((adm) => {
                          const logs = weekDates.map((d) => ({
                            date: d,
                            rec: state.attendanceLogs.find(
                              (l) => l.studentUniqueId === adm.studentUniqueId && l.date === d
                            ),
                          }));
                          const present = logs.filter((x) => x.rec?.status === 'Present').length;
                          const late = logs.filter((x) => x.rec?.status === 'Late').length;
                          const absent = logs.filter((x) => x.rec?.status === 'Absent').length;
                          const leave = logs.filter((x) => x.rec?.status === 'Leave').length;
                          const markedCount = present + late + absent + leave;
                          const pct = markedCount > 0 ? Math.round(((present + late) / markedCount) * 100) : 0;

                          return (
                            <tr key={adm.studentUniqueId} className="hover:bg-slate-50/60">
                              <td className="py-3 px-4 pl-6">
                                <p className="font-bold text-slate-900">{adm.studentName}</p>
                                <p className="text-[11px] font-semibold text-[#2864E8]">
                                  {adm.studentUniqueId}
                                </p>
                              </td>
                              <td className="py-3 px-4">
                                <p className="font-semibold text-slate-800">{adm.className}</p>
                                <p className="text-[11px] text-slate-500">{adm.classTimeLabel}</p>
                              </td>
                              <td className="py-3 px-4">
                                <div className="flex flex-wrap gap-1">
                                  {logs.map(({ date, rec }) => (
                                    <span
                                      key={date}
                                      title={
                                        rec
                                          ? `${formatDateShort(date)}: ${rec.status} (In ${format12hTime(rec.inTime)} / Out ${format12hTime(rec.outTime)})`
                                          : `${formatDateShort(date)}: Not marked`
                                      }
                                      className={`px-1.5 py-0.5 rounded border text-[10px] font-bold ${
                                        rec ? STATUS_CHIP_COLOR[rec.status] : 'bg-slate-50 text-slate-400 border-slate-200'
                                      }`}
                                    >
                                      {date.slice(8)} {rec ? rec.status.charAt(0) : '–'}
                                    </span>
                                  ))}
                                </div>
                              </td>
                              <td className="py-3 px-4 text-center font-semibold text-emerald-700 tabular-nums">
                                {present}P {late > 0 ? `• ${late}L` : ''}
                              </td>
                              <td className="py-3 px-4 text-center font-semibold text-rose-600 tabular-nums">
                                {absent}A {leave > 0 ? `• ${leave}Lv` : ''}
                              </td>
                              <td className="py-3 px-4 pr-6 text-right">
                                <Badge variant="outline" className="font-bold text-[#102A68] border-[#C7DBFC] bg-[#EEF4FF]">
                                  {pct}%
                                </Badge>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 3: MONTHLY REPORT */}
          <TabsContent value="monthly" className="mt-0">
            <Card className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_1px_3px_rgba(15,23,42,0.03)] font-sans overflow-hidden">
              <CardHeader className="py-2.5 sm:py-3 px-4 sm:px-6 border-b border-slate-100 dark:border-slate-800/80">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div>
                    <CardTitle className="text-base sm:text-[17px] font-bold text-slate-900 dark:text-white tracking-tight uppercase">
                      MONTHLY ATTENDANCE REGISTER ({classStudents.length})
                    </CardTitle>
                    <CardDescription className="text-xs text-slate-400 font-normal mt-0.5">
                      Monthly register summary for {formatMonthLabel(selectedMonth)}.
                    </CardDescription>
                  </div>
                  <select
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className="h-8 px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 self-start sm:self-auto"
                  >
                    {availableMonths.map((m) => (
                      <option key={m} value={m}>
                        {formatMonthLabel(m)}
                      </option>
                    ))}
                  </select>
                </div>
              </CardHeader>

              {renderClassFilterPills()}

              <CardContent className="p-0">
                {classStudents.length === 0 ? (
                  <p className="p-10 text-center text-xs text-slate-500">
                    No enrolled students yet for monthly report.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          <th className="py-3 px-4 pl-6">Student &amp; Unique ID</th>
                          <th className="py-3 px-4">Class &amp; Timing</th>
                          <th className="py-3 px-4 text-center">Marked Days</th>
                          <th className="py-3 px-4 text-center">Present</th>
                          <th className="py-3 px-4 text-center">Late</th>
                          <th className="py-3 px-4 text-center">Absent / Leave</th>
                          <th className="py-3 px-4 pr-6 text-right">Monthly %</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {classStudents.map((adm) => {
                          const monthLogs = state.attendanceLogs.filter(
                            (l) =>
                              l.studentUniqueId === adm.studentUniqueId &&
                              l.date.startsWith(selectedMonth)
                          );
                          const present = monthLogs.filter((l) => l.status === 'Present').length;
                          const late = monthLogs.filter((l) => l.status === 'Late').length;
                          const absent = monthLogs.filter((l) => l.status === 'Absent').length;
                          const leave = monthLogs.filter((l) => l.status === 'Leave').length;
                          const total = monthLogs.length;
                          const pct = total > 0 ? Math.round(((present + late) / total) * 100) : 0;

                          return (
                            <tr key={adm.studentUniqueId} className="hover:bg-slate-50/60">
                              <td className="py-3 px-4 pl-6">
                                <p className="font-bold text-slate-900">{adm.studentName}</p>
                                <p className="text-[11px] font-semibold text-[#2864E8]">
                                  {adm.studentUniqueId}
                                </p>
                              </td>
                              <td className="py-3 px-4">
                                <p className="font-semibold text-slate-800">{adm.className}</p>
                                <p className="text-[11px] text-slate-500">{adm.classTimeLabel}</p>
                              </td>
                              <td className="py-3 px-4 text-center font-semibold text-slate-700 tabular-nums">
                                {total}
                              </td>
                              <td className="py-3 px-4 text-center font-semibold text-emerald-600 tabular-nums">
                                {present}
                              </td>
                              <td className="py-3 px-4 text-center font-semibold text-amber-600 tabular-nums">
                                {late}
                              </td>
                              <td className="py-3 px-4 text-center font-semibold text-rose-600 tabular-nums">
                                {absent + leave}
                              </td>
                              <td className="py-3 px-4 pr-6 text-right">
                                <span className="inline-flex items-center gap-1 font-bold text-[#102A68] tabular-nums">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                  {pct}%
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </SandboxErpShell>
  );
}
