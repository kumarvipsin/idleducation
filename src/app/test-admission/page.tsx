'use client';

import { useEffect, useMemo, useState } from 'react';
import { GraduationCap, School, UserPlus, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SandboxErpShell } from '@/components/sandbox/sandbox-erp-shell';
import { SandboxClassBatchManager } from '@/components/sandbox/sandbox-class-batch-manager';
import { SandboxTeachersManager } from '@/components/sandbox/sandbox-teachers-manager';
import { SandboxManualAdmissionForm } from '@/components/sandbox/sandbox-manual-admission-form';
import { SandboxStudentDirectory } from '@/components/sandbox/sandbox-student-directory';
import {
  SANDBOX_FEE_BRANCHES,
  getCurrentYYYYMM,
  getSandboxStudentStatusForMonth,
  useSandboxErp,
} from '@/lib/sandbox-erp-store';

type HubTab = 'teacher-view' | 'setup' | 'admission' | 'student-view';

const VALID_TABS: HubTab[] = ['teacher-view', 'setup', 'admission', 'student-view'];

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const ADMISSION_TAB_TRIGGER_CLS =
  'flex items-center gap-1.5 py-1 px-2 text-[12px] sm:text-[12.5px] font-semibold tracking-[0.3px] transition-colors bg-transparent rounded-lg border-0 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 data-[state=active]:text-[#2864E8] data-[state=active]:font-semibold data-[state=active]:bg-transparent data-[state=active]:shadow-none shadow-none ring-0 outline-none focus:outline-none focus-visible:ring-0 uppercase cursor-pointer';

export default function TestAdmissionHubPage() {
  const { state, hydrated } = useSandboxErp();
  const [activeTab, setActiveTab] = useState<HubTab>('teacher-view');

  useEffect(() => {
    if (!hydrated || typeof window === 'undefined') return;
    const requested = new URLSearchParams(window.location.search).get('tab') as HubTab | null;
    if (requested && VALID_TABS.includes(requested)) {
      setActiveTab(requested);
    }
  }, [hydrated]);

  const handleTabChange = (nextTab: string) => {
    const valid = nextTab as HubTab;
    setActiveTab(valid);
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `/test-admission?tab=${encodeURIComponent(valid)}`);
    }
  };

  const portalStats = useMemo(() => {
    const currentMonth = getCurrentYYYYMM();
    const [curYear, curMonthNum] = currentMonth.split('-');
    const monthLabel = `${SHORT_MONTHS[Math.max(0, (Number(curMonthNum) || 1) - 1)]} ${curYear || '2026'}`;

    const assignedTeacherIds = new Set<string>();
    let totalBatchSlots = 0;
    state.batches.forEach((b) => {
      (b.subjectTeachers || []).forEach((st) => {
        totalBatchSlots += 1;
        if (st.teacherId) assignedTeacherIds.add(st.teacherId);
      });
    });

    const activeBranchCount = new Set(state.classes.map((c) => c.branchId).filter(Boolean)).size;
    const thisMonthCount = state.admissions.filter((a) =>
      (a.joiningDate || '').startsWith(currentMonth)
    ).length;

    const withPhotoCount = state.admissions.filter((a) => Boolean(a.photoDataUrl)).length;
    const missingPhotoCount = Math.max(0, state.admissions.length - withPhotoCount);
    const activeStudents = state.admissions.filter(
      (a) => getSandboxStudentStatusForMonth(a, currentMonth) === 'active'
    ).length;
    const pausedStudents = Math.max(0, state.admissions.length - activeStudents);

    return {
      monthLabel,
      totalTeachers: state.teachers.length,
      assignedTeachers: assignedTeacherIds.size,
      totalBatchSlots,
      totalClasses: state.classes.length,
      totalBatches: state.batches.length,
      activeBranchCount,
      thisMonthCount,
      withPhotoCount,
      missingPhotoCount,
      totalStudents: state.admissions.length,
      activeStudents,
      pausedStudents,
    };
  }, [state]);

  const kpiTiles: {
    id: string;
    targetTab: HubTab;
    label: string;
    dotCls: string;
    labelCls: string;
    value: string | number;
    valueCls: string;
    subtitle: string;
    subCls: string;
  }[] = [
    {
      id: 'faculty',
      targetTab: 'teacher-view',
      label: 'FACULTY / TEACHERS',
      dotCls: 'bg-slate-400',
      labelCls: 'text-slate-500',
      value: portalStats.totalTeachers,
      valueCls: 'text-slate-900',
      subtitle: `${portalStats.assignedTeachers} Assigned • ${portalStats.totalBatchSlots} Batch Slots`,
      subCls: 'text-slate-500',
    },
    {
      id: 'academics',
      targetTab: 'setup',
      label: 'CLASSES & BATCHES',
      dotCls: 'bg-emerald-500',
      labelCls: 'text-emerald-700',
      value: `${portalStats.totalClasses} / ${portalStats.totalBatches}`,
      valueCls: 'text-emerald-600',
      subtitle: `Across ${portalStats.activeBranchCount} active ${
        portalStats.activeBranchCount === 1 ? 'branch' : 'branches'
      }`,
      subCls: 'text-emerald-700/80',
    },
    {
      id: 'admissions-summary',
      targetTab: 'admission',
      label: 'TOTAL ADMISSIONS',
      dotCls: 'bg-amber-500',
      labelCls: 'text-amber-700',
      value: portalStats.totalStudents,
      valueCls: 'text-amber-600',
      subtitle: `This month (${portalStats.monthLabel}): ${portalStats.thisMonthCount}`,
      subCls: 'text-amber-700/80',
    },
    {
      id: 'id-photos',
      targetTab: 'student-view',
      label: 'ID PHOTO STATUS',
      dotCls:
        portalStats.missingPhotoCount > 0 ? 'bg-rose-500 animate-pulse' : 'bg-slate-400',
      labelCls:
        portalStats.missingPhotoCount > 0 ? 'text-rose-700' : 'text-slate-500',
      value:
        portalStats.missingPhotoCount > 0
          ? `${portalStats.missingPhotoCount} Pending`
          : `${portalStats.withPhotoCount} Ready`,
      valueCls:
        portalStats.missingPhotoCount > 0 ? 'text-rose-600' : 'text-slate-800',
      subtitle: `${portalStats.withPhotoCount} of ${portalStats.totalStudents} photos uploaded`,
      subCls: 'text-slate-400',
    },
    {
      id: 'enrolled',
      targetTab: 'student-view',
      label: 'TOTAL ENROLLED',
      dotCls: 'bg-[#2864E8]',
      labelCls: 'text-blue-700',
      value: portalStats.totalStudents,
      valueCls: 'text-[#2864E8]',
      subtitle: `${portalStats.activeStudents} Active | ${portalStats.pausedStudents} Paused`,
      subCls: 'text-slate-500',
    },
  ];

  return (
    <SandboxErpShell state={state}>
      <div className="space-y-6">
        {/* TOP 5 KPI SUMMARY TILES (Matching Test Fee System Visual Language) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-4">
          {kpiTiles.map((tile) => (
            <Card
              key={tile.id}
              onClick={() => handleTabChange(tile.targetTab)}
              className="rounded-2xl border border-[#E9EEF5] hover:border-[#2864E8]/35 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.03)] transition-colors cursor-pointer"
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
                <p className={`text-[11px] mt-0.5 truncate ${tile.subCls}`}>
                  {tile.subtitle}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
        {/* Horizontal Underline Tabs Bar matching Test Fee System / Main Fee System */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-[#2864E8] pb-2 sm:pb-2.5">
          <div className="overflow-x-auto no-scrollbar -mx-1 px-1">
            <TabsList className="bg-transparent dark:bg-transparent p-0 rounded-none h-auto flex items-center gap-1 sm:gap-6 min-w-max border-0 shadow-none">
              <TabsTrigger value="teacher-view" className={ADMISSION_TAB_TRIGGER_CLS}>
                <Users className="w-[15px] h-[15px] shrink-0" />
                <span>TEACHERS</span>
                <span className="ml-0.5 text-[10.5px] font-bold text-slate-400 tabular-nums">
                  ({state.teachers.length})
                </span>
              </TabsTrigger>
              <TabsTrigger value="setup" className={ADMISSION_TAB_TRIGGER_CLS}>
                <School className="w-[15px] h-[15px] shrink-0" />
                <span>CLASS &amp; BATCH</span>
                <span className="ml-0.5 text-[10.5px] font-bold text-slate-400 tabular-nums">
                  ({state.classes.length}/{state.batches.length})
                </span>
              </TabsTrigger>
              <TabsTrigger value="admission" className={ADMISSION_TAB_TRIGGER_CLS}>
                <UserPlus className="w-[15px] h-[15px] shrink-0" />
                <span>COMPLETE ADMISSION</span>
                <span className="ml-0.5 text-[10.5px] font-bold text-slate-400 tabular-nums">
                  ({state.admissions.length})
                </span>
              </TabsTrigger>
              <TabsTrigger value="student-view" className={ADMISSION_TAB_TRIGGER_CLS}>
                <GraduationCap className="w-[15px] h-[15px] shrink-0" />
                <span>STUDENT DASHBOARD</span>
                <span className="ml-0.5 text-[10.5px] font-bold text-slate-400 tabular-nums">
                  ({state.admissions.length})
                </span>
              </TabsTrigger>
            </TabsList>
          </div>
        </div>

        <TabsContent value="teacher-view" className="mt-0">
          <SandboxTeachersManager state={state} />
        </TabsContent>

        <TabsContent value="setup" className="mt-0">
          <SandboxClassBatchManager
            state={state}
            branches={SANDBOX_FEE_BRANCHES}
            onOpenTeachersSection={() => handleTabChange('teacher-view')}
          />
        </TabsContent>

        <TabsContent value="admission" className="mt-0">
          {state.batches.length === 0 ? (
            <Card className="rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.03)] font-sans overflow-hidden">
              <CardHeader className="py-2.5 sm:py-3 px-4 sm:px-6 border-b border-slate-100">
                <CardTitle className="text-base sm:text-[17px] font-bold text-slate-900 tracking-tight uppercase">
                  COMPLETE ADMISSION ({state.admissions.length})
                </CardTitle>
                <CardDescription className="text-xs text-slate-400 font-normal mt-0.5">
                  Enroll a new student in 3 steps with automatic ID Card, Fee System &amp; Attendance sync.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-8 sm:p-10 text-center space-y-3">
                <School className="w-8 h-8 text-[#1D4ED8] mx-auto" />
                <h3 className="text-sm font-bold text-[#0B1B43]">No Class or Batch Created Yet</h3>
                <p className="text-xs text-[#64748B] max-w-md mx-auto">
                  Create your Academic Class and Batch in Class &amp; Batch first before admitting a student.
                </p>
                <Button
                  size="sm"
                  onClick={() => handleTabChange('setup')}
                  className="h-9 bg-[#2864E8] hover:bg-[#1E4ED8] text-white text-xs cursor-pointer"
                >
                  Go to Class &amp; Batch Setup
                </Button>
              </CardContent>
            </Card>
          ) : (
            <SandboxManualAdmissionForm state={state} onAdmitted={() => {}} />
          )}
        </TabsContent>

        <TabsContent value="student-view" className="mt-0">
          <SandboxStudentDirectory mode="admission" state={state} />
        </TabsContent>
      </Tabs>
      </div>
    </SandboxErpShell>
  );
}
