'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Edit,
  Eye,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  SANDBOX_BRANCHES,
  SANDBOX_FEE_BRANCHES,
  addSandboxTeacher,
  deleteSandboxTeacher,
  updateSandboxTeacher,
  type SandboxErpState,
  type SandboxTeacher,
} from '@/lib/sandbox-erp-store';
import { useToast } from '@/hooks/use-toast';

const FORM_CARD_DIALOG_CLS =
  'max-w-[440px] w-[94vw] rounded-2xl p-5 bg-white dark:bg-slate-950 border border-[#E2E8F0] dark:border-slate-800 shadow-[0_24px_56px_-12px_rgba(11,31,75,0.16),0_6px_18px_-4px_rgba(15,23,42,0.07),0_0_0_1px_rgba(15,23,42,0.03)] font-sans antialiased [&>button:last-child]:border-slate-200/90 [&>button:last-child]:text-slate-400 [&>button:last-child]:hover:text-[#0B1F4B] [&>button:last-child]:hover:border-slate-300 [&>button:last-child]:hover:bg-slate-50 [&>button:last-child]:shadow-[0_1px_2px_rgba(15,23,42,0.04)] [&>button:last-child]:transition-colors';
const FORM_CARD_HEADER_CLS =
  'pb-3 border-b border-[#EEF2F7] dark:border-slate-800/80 shrink-0 text-left pr-9';
const FORM_CARD_TITLE_CLS =
  'text-[16px] sm:text-[17px] font-bold text-[#0B1F4B] dark:text-white tracking-[-0.015em] leading-snug';
const FORM_CARD_DESC_CLS =
  'text-[11.5px] text-slate-500 dark:text-slate-400 font-normal leading-relaxed mt-0.5';
const FORM_CARD_LABEL_CLS =
  'text-xs font-medium text-slate-400 dark:text-slate-500 tracking-[0.005em]';
const FORM_CARD_FIELD_CLS =
  'h-9 text-xs sm:text-[13px] md:text-[13px] font-semibold !rounded-none !border-0 !border-b border-slate-200/85 dark:border-slate-800 !bg-transparent px-0 hover:!border-b-slate-300 dark:hover:!border-b-slate-700 focus:!bg-transparent focus:!border-b-[#2864E8] focus-visible:ring-0 focus-visible:!border-b-[#2864E8] placeholder:font-normal placeholder:text-slate-400/65 dark:placeholder:text-slate-600 text-[#0B1F4B] dark:text-slate-100 transition-colors duration-150 !shadow-none';
const FORM_CARD_SUBMIT_BTN_CLS =
  'group w-full h-9 !rounded-[5px] text-xs font-semibold uppercase tracking-[0.06em] bg-[#2864E8] hover:bg-[#1E4ED8] active:bg-[#1842BE] text-white shadow-[0_2px_8px_-1px_rgba(40,100,232,0.26),0_1px_2px_rgba(23,32,51,0.08)] hover:shadow-[0_4px_12px_rgba(40,100,232,0.3),0_1px_3px_rgba(23,32,51,0.1)] flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer active:scale-[0.995]';

interface TeacherFormState {
  name: string;
  primarySubject: string;
  phone: string;
  qualification: string;
  branchId: string;
}

const EMPTY_TEACHER_FORM: TeacherFormState = {
  name: '',
  primarySubject: '',
  phone: '',
  qualification: '',
  branchId: 'all',
};

interface TeacherAssignedSlot {
  key: string;
  batchId: string;
  classLabel: string;
  batchLabel: string;
  branchName: string;
  subjectName: string;
  slotTime: string;
  scheduleDays: string;
}

function resolveBranchDisplay(branchId?: string): string {
  if (!branchId || branchId === 'all') return 'All Branches';
  return SANDBOX_BRANCHES.find((b) => b.id === branchId)?.displayName || branchId;
}

function DayBadge({ dayTag }: { dayTag: string }) {
  if (!dayTag) {
    return <span className="text-[11px] text-slate-300">—</span>;
  }
  return (
    <span
      className={`inline-flex items-center justify-center w-[38px] h-[20px] rounded-[4px] text-[9.5px] font-bold tracking-wider uppercase ${
        dayTag === 'MWF'
          ? 'bg-blue-50 text-[#2864E8] border border-blue-200/70'
          : 'bg-indigo-50 text-indigo-600 border border-indigo-200/70'
      }`}
    >
      {dayTag}
    </span>
  );
}

function TeacherAssignedScheduleTable({
  slots,
  showBranch = false,
  emptyText = 'Not assigned to any batch yet',
}: {
  slots: TeacherAssignedSlot[];
  showBranch?: boolean;
  emptyText?: string;
}) {
  if (slots.length === 0) {
    return (
      <div className="py-4 px-3 rounded-xl text-center bg-slate-50/50 border border-dashed border-slate-200/90">
        <p className="text-[11.5px] font-medium text-slate-500">{emptyText}</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-slate-200/80 bg-white overflow-x-auto">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="bg-slate-50/90 border-b border-slate-200/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            <th className="py-1.5 pl-3 pr-2 font-bold whitespace-nowrap">Batch</th>
            {showBranch && (
              <th className="py-1.5 px-2 font-bold whitespace-nowrap">Branch</th>
            )}
            <th className="py-1.5 px-2 font-bold whitespace-nowrap">Subject</th>
            <th className="py-1.5 px-2 font-bold whitespace-nowrap">Time</th>
            <th className="py-1.5 pl-1.5 pr-3 text-center font-bold whitespace-nowrap w-[54px]">
              Days
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-[11.5px]">
          {slots.map((slot) => (
            <tr key={slot.key} className="hover:bg-slate-50/70 transition-colors">
              <td className="py-1.5 pl-3 pr-2 font-semibold text-[#0B1F4B] whitespace-nowrap">
                {slot.classLabel} — {slot.batchLabel}
              </td>
              {showBranch && (
                <td className="py-1.5 px-2 text-slate-500 whitespace-nowrap">
                  {slot.branchName}
                </td>
              )}
              <td className="py-1.5 px-2 font-medium text-slate-600 whitespace-nowrap">
                {slot.subjectName}
              </td>
              <td className="py-1.5 px-2 font-mono text-[11px] font-medium text-slate-600 tabular-nums whitespace-nowrap">
                {slot.slotTime || '—'}
              </td>
              <td className="py-1.5 pl-1.5 pr-3 text-center whitespace-nowrap w-[54px]">
                <DayBadge dayTag={slot.scheduleDays} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function SandboxTeachersManager({ state }: { state: SandboxErpState }) {
  const { toast } = useToast();

  // Shared Create / Edit Teacher Dialog State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<SandboxTeacher | null>(null);
  const [formState, setFormState] = useState<TeacherFormState>({ ...EMPTY_TEACHER_FORM });

  // View Profile Dialog State
  const [viewingTeacherId, setViewingTeacherId] = useState<string | null>(null);

  const teacherAssignmentsMap = useMemo(() => {
    const map = new Map<string, TeacherAssignedSlot[]>();
    state.teachers.forEach((t) => map.set(t.id, []));

    state.batches.forEach((batch) => {
      const cls = state.classes.find((c) => c.id === batch.classId);
      const branchName = resolveBranchDisplay(cls?.branchId || batch.branchId);
      (batch.subjectTeachers || []).forEach((st, idx) => {
        const list = map.get(st.teacherId);
        if (!list) return;
        list.push({
          key: `${batch.id}-${st.subjectName}-${idx}`,
          batchId: batch.id,
          classLabel: cls?.name || 'Class',
          batchLabel: batch.name,
          branchName,
          subjectName: st.subjectName,
          slotTime: (st.slotTime || '').trim(),
          scheduleDays: (st.scheduleDays || '').trim().toUpperCase(),
        });
      });
    });

    return map;
  }, [state.teachers, state.batches, state.classes]);

  const viewingTeacher = useMemo(
    () => state.teachers.find((t) => t.id === viewingTeacherId) || null,
    [state.teachers, viewingTeacherId]
  );

  const openAddTeacherModal = () => {
    setEditingTeacher(null);
    setFormState({ ...EMPTY_TEACHER_FORM });
    setIsFormOpen(true);
  };

  const openEditTeacherModal = (teacher: SandboxTeacher) => {
    setEditingTeacher(teacher);
    setFormState({
      name: teacher.name,
      primarySubject: teacher.primarySubject,
      phone: teacher.phone || '',
      qualification: teacher.qualification || '',
      branchId: teacher.branchId || 'all',
    });
    setIsFormOpen(true);
  };

  const handleSaveTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.primarySubject.trim()) {
      toast({
        variant: 'destructive',
        title: 'Required Details Missing',
        description: 'Enter Teacher Full Name and Primary Subject.',
      });
      return;
    }

    if (editingTeacher) {
      const updated = updateSandboxTeacher(editingTeacher.id, formState);
      setIsFormOpen(false);
      setEditingTeacher(null);
      if (updated) {
        toast({
          title: 'Teacher Updated',
          description: `${updated.name} details updated cleanly.`,
        });
      }
      return;
    }

    const created = addSandboxTeacher(formState);
    setIsFormOpen(false);
    toast({
      title: 'Teacher Added',
      description: `${created.name} (${created.primarySubject}) can now be assigned inside Batches.`,
    });
  };

  return (
    <>
      <Card className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_1px_3px_rgba(15,23,42,0.03)] font-sans overflow-hidden">
        <CardHeader className="py-2.5 sm:py-3 px-4 sm:px-6 border-b border-slate-100 dark:border-slate-800/80">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base sm:text-[17px] font-bold text-slate-900 dark:text-white tracking-tight uppercase">
                FACULTY DIRECTORY ({state.teachers.length})
              </CardTitle>
              <CardDescription className="text-xs text-slate-400 font-normal mt-0.5">
                Manage faculty details, assigned batches, and individual class schedules.
              </CardDescription>
            </div>

            <button
              type="button"
              onClick={openAddTeacherModal}
              className="group inline-flex items-center gap-1.5 text-[12px] sm:text-[12.5px] font-semibold text-slate-600 hover:text-[#2864E8] uppercase tracking-[0.3px] transition-colors cursor-pointer self-start sm:self-auto"
            >
              <span className="w-[18px] h-[18px] rounded-full border border-slate-300 group-hover:border-[#2864E8] flex items-center justify-center shrink-0 transition-colors">
                <Plus
                  className="w-2.5 h-2.5 text-slate-500 group-hover:text-[#2864E8]"
                  strokeWidth={2.5}
                />
              </span>
              <span>TEACHER</span>
            </button>
          </div>
        </CardHeader>

        <CardContent className="p-4 sm:p-6">
          {/* Empty State or Teacher Cards Grid */}
          {state.teachers.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-10 text-center space-y-3">
              <Users className="w-8 h-8 mx-auto text-slate-300" />
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-800">No Teachers Added Yet</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Click + TEACHER above to add faculty members with basic details and assign them to batches.
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                onClick={openAddTeacherModal}
                className="h-9 px-4 bg-[#2864E8] hover:bg-[#1E4ED8] text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 mr-1.5" />
                Add New Teacher
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {state.teachers.map((teacher) => {
            const slots = teacherAssignmentsMap.get(teacher.id) || [];
            const uniqueBatchCount = new Set(slots.map((s) => s.batchId)).size;
            return (
              <Card
                key={teacher.id}
                className="rounded-2xl border border-[#E6ECF4] dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:shadow-[0_4px_14px_-4px_rgba(15,23,42,0.08)] transition-all duration-200 overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {/* 1. Card Header (Exact Class Card Header Layout) */}
                  <div className="px-4 sm:px-5 py-3.5 border-b border-slate-100/90 dark:border-slate-800/80 bg-slate-50/55 dark:bg-slate-800/40 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-[15.5px] font-bold text-slate-950 dark:text-white tracking-[-0.015em] truncate">
                        {teacher.name}
                      </h3>

                      <div className="flex items-center gap-0.5 -mr-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditTeacherModal(teacher)}
                          className="h-7 w-7 rounded-lg text-slate-400 hover:text-[#2864E8] hover:bg-blue-50 flex items-center justify-center transition-colors cursor-pointer"
                          title="Edit Teacher Details"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (viewingTeacherId === teacher.id) setViewingTeacherId(null);
                            deleteSandboxTeacher(teacher.id);
                            toast({
                              title: 'Teacher Removed',
                              description: `${teacher.name} removed from directory.`,
                            });
                          }}
                          className="h-7 w-7 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center transition-colors cursor-pointer"
                          title="Delete Teacher"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-[11.5px] text-slate-500 font-medium flex-wrap">
                      <span className="font-semibold text-[#2864E8] bg-blue-50/90 border border-blue-200/60 px-2 py-0.5 rounded-[4px] text-[10.5px] leading-none">
                        {teacher.primarySubject}
                      </span>
                      {teacher.qualification && (
                        <>
                          <span className="text-slate-300">•</span>
                          <span className="text-slate-700 font-semibold">{teacher.qualification}</span>
                        </>
                      )}
                      <span className="text-slate-300">•</span>
                      <span className="text-slate-600">{resolveBranchDisplay(teacher.branchId)}</span>
                    </div>

                    <div className="flex items-center gap-3 pt-0.5 text-[11.5px] text-slate-500 flex-wrap">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                            uniqueBatchCount > 0 ? 'bg-[#2864E8]' : 'bg-slate-300'
                          }`}
                        />
                        <span>Assigned Batches:</span>
                        <span className="font-semibold tabular-nums text-slate-900">
                          {uniqueBatchCount}
                        </span>
                      </div>
                      {teacher.phone && (
                        <>
                          <span className="text-slate-300">•</span>
                          <span className="font-mono tabular-nums text-slate-700">
                            +91 {teacher.phone}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* 2. Assigned Batches & Timings Table */}
                  <div className="px-4 sm:px-5 py-3.5 space-y-2">
                    <span className="text-[10.5px] font-bold uppercase tracking-[0.06em] text-slate-400 block">
                      Assigned Batches &amp; Timings
                    </span>
                    <TeacherAssignedScheduleTable slots={slots} />
                  </div>
                </div>

                {/* 3. Card Footer with View Profile */}
                <div className="px-4 sm:px-5 py-2.5 border-t border-slate-100 bg-slate-50/35 flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => setViewingTeacherId(teacher.id)}
                    className="h-[28px] px-3 inline-flex items-center justify-center gap-1.5 text-[11px] font-semibold tracking-wider rounded-md border border-slate-200/80 bg-white text-slate-700 hover:text-[#2864E8] hover:border-[#2864E8]/50 hover:bg-blue-50/40 transition-colors cursor-pointer uppercase"
                  >
                    <span>VIEW PROFILE</span>
                    <Eye className="w-3.5 h-3.5 shrink-0" />
                  </button>
                </div>
              </Card>
            );
          })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* MODAL 1: ADD / EDIT TEACHER (Shared Clean Underline Form Dialog) */}
      <Dialog
        open={isFormOpen}
        onOpenChange={(open) => {
          setIsFormOpen(open);
          if (!open) setEditingTeacher(null);
        }}
      >
        <DialogContent
          onOpenAutoFocus={(e) => e.preventDefault()}
          className={`${FORM_CARD_DIALOG_CLS} !pt-3.5 !pb-4 !px-4 sm:!px-5`}
        >
          <DialogHeader className={`${FORM_CARD_HEADER_CLS} !pb-2`}>
            <DialogTitle className={FORM_CARD_TITLE_CLS}>
              {editingTeacher ? 'Edit Teacher Details' : 'Add New Teacher'}
            </DialogTitle>
            <DialogDescription className={FORM_CARD_DESC_CLS}>
              {editingTeacher
                ? 'Update teacher basic information cleanly.'
                : 'Add faculty basic details to assign them inside batches.'}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveTeacher} className="space-y-3 pt-1" autoComplete="off">
            <div className="space-y-0.5">
              <Label className={FORM_CARD_LABEL_CLS}>Teacher Full Name *</Label>
              <Input
                value={formState.name}
                onChange={(e) => setFormState((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="e.g. Rajesh Verma"
                className={FORM_CARD_FIELD_CLS}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-2.5">
              <div className="space-y-0.5">
                <Label className={FORM_CARD_LABEL_CLS}>Primary Subject *</Label>
                <Input
                  value={formState.primarySubject}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, primarySubject: e.target.value }))
                  }
                  placeholder="e.g. Science, Maths"
                  className={FORM_CARD_FIELD_CLS}
                  required
                />
              </div>

              <div className="space-y-0.5">
                <Label className={FORM_CARD_LABEL_CLS}>Mobile Number</Label>
                <Input
                  value={formState.phone}
                  onChange={(e) => setFormState((prev) => ({ ...prev, phone: e.target.value }))}
                  placeholder="10-digit mobile"
                  className={FORM_CARD_FIELD_CLS}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-2.5">
              <div className="space-y-0.5">
                <Label className={FORM_CARD_LABEL_CLS}>Qualification</Label>
                <Input
                  value={formState.qualification}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, qualification: e.target.value }))
                  }
                  placeholder="e.g. M.Sc. / B.Ed."
                  className={FORM_CARD_FIELD_CLS}
                />
              </div>

              <div className="space-y-0.5">
                <Label className={FORM_CARD_LABEL_CLS}>Branch</Label>
                <select
                  value={formState.branchId}
                  onChange={(e) => setFormState((prev) => ({ ...prev, branchId: e.target.value }))}
                  className="w-full h-9 border-0 border-b border-slate-200/85 bg-transparent text-xs sm:text-[13px] font-semibold text-[#0B1F4B] focus:outline-none focus:border-b-[#2864E8] cursor-pointer"
                >
                  <option value="all">All Branches</option>
                  {SANDBOX_FEE_BRANCHES.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.displayName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <DialogFooter className="pt-2">
              <Button type="submit" className={FORM_CARD_SUBMIT_BTN_CLS}>
                <span>{editingTeacher ? 'UPDATE TEACHER' : 'ADD TEACHER'}</span>
                <ArrowRight className="w-3.5 h-3.5 text-white/90 group-hover:translate-x-0.5 transition-transform duration-150 shrink-0" />
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* MODAL 2: VIEW TEACHER PROFILE (Basic Details + Assigned Batches & Timings Only) */}
      <Dialog
        open={Boolean(viewingTeacher)}
        onOpenChange={(open) => !open && setViewingTeacherId(null)}
      >
        <DialogContent
          onOpenAutoFocus={(e) => e.preventDefault()}
          className="max-w-lg w-[94vw] rounded-2xl p-5 bg-white dark:bg-slate-950 border border-slate-200/90 shadow-[0_24px_56px_-12px_rgba(11,31,75,0.18)] text-left font-sans"
        >
          {viewingTeacher &&
            (() => {
              const slots = teacherAssignmentsMap.get(viewingTeacher.id) || [];
              const uniqueBatches = new Set(slots.map((s) => s.batchId)).size;
              return (
                <div className="space-y-4">
                  <DialogHeader className="pb-3 border-b border-slate-100 pr-8 text-left">
                    <div className="flex items-center gap-2 flex-wrap">
                      <DialogTitle className="text-[17px] font-bold text-[#0B1F4B] tracking-tight">
                        {viewingTeacher.name}
                      </DialogTitle>
                      <span className="font-semibold text-[#2864E8] bg-blue-50 border border-blue-200/70 px-2 py-0.5 rounded-[4px] text-[10.5px]">
                        {viewingTeacher.primarySubject}
                      </span>
                    </div>
                    <DialogDescription className="text-[11.5px] text-slate-500 mt-0.5">
                      Teacher Profile &amp; Assigned Batch Schedule
                    </DialogDescription>
                  </DialogHeader>

                  {/* Basic Details */}
                  <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5 space-y-2">
                    <span className="text-[10.5px] font-bold uppercase tracking-[0.06em] text-slate-400 block">
                      Basic Details
                    </span>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
                      <div>
                        <p className="text-[10.5px] text-slate-400">Full Name</p>
                        <p className="font-semibold text-[#0B1F4B] mt-0.5">{viewingTeacher.name}</p>
                      </div>
                      <div>
                        <p className="text-[10.5px] text-slate-400">Primary Subject</p>
                        <p className="font-semibold text-[#0B1F4B] mt-0.5">
                          {viewingTeacher.primarySubject}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10.5px] text-slate-400">Qualification</p>
                        <p className="font-medium text-slate-700 mt-0.5">
                          {viewingTeacher.qualification || '—'}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10.5px] text-slate-400">Mobile Number</p>
                        <p className="font-mono font-medium text-slate-700 mt-0.5">
                          {viewingTeacher.phone ? `+91 ${viewingTeacher.phone}` : '—'}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10.5px] text-slate-400">Branch</p>
                        <p className="font-medium text-slate-700 mt-0.5">
                          {resolveBranchDisplay(viewingTeacher.branchId)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10.5px] text-slate-400">Assigned Batches</p>
                        <p className="font-semibold text-[#2864E8] mt-0.5 tabular-nums">
                          {uniqueBatches} {uniqueBatches === 1 ? 'Batch' : 'Batches'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Assigned Batches & Timings */}
                  <div className="space-y-1.5">
                    <span className="text-[10.5px] font-bold uppercase tracking-[0.06em] text-slate-400 block">
                      Assigned Batches &amp; Timings ({slots.length})
                    </span>
                    <TeacherAssignedScheduleTable
                      slots={slots}
                      showBranch
                      emptyText="Not assigned to any batch yet."
                    />
                  </div>

                  {/* Clean Profile Footer */}
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const target = viewingTeacher;
                        setViewingTeacherId(null);
                        openEditTeacherModal(target);
                      }}
                      className="h-8 px-3 rounded-lg text-xs font-semibold gap-1.5 cursor-pointer"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      <span>Edit Details</span>
                    </Button>
                  </div>
                </div>
              );
            })()}
        </DialogContent>
      </Dialog>
    </>
  );
}
