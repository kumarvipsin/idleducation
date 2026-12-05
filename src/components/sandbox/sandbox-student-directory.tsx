'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowRightLeft,
  Download,
  Edit,
  Eye,
  FileSpreadsheet,
  Plus,
  Power,
  PowerOff,
  Printer,
  Search,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  SANDBOX_FEE_BRANCHES,
  admitStudentAndConnectAll,
  buildSandboxStudentFeeStatement,
  compressSandboxStudentPhoto,
  computeSandboxMonthlyBreakdown,
  deleteSandboxStudent,
  ensureSandboxLedgerEntry,
  formatSandboxSlotTiming,
  getActiveSandboxAdditionalSubjectsForMonth,
  getCurrentYYYYMM,
  getOrderedSandboxBatchSubjects,
  getSandboxStudentStatusForMonth,
  getTodayIsoDate,
  previewNextUniqueId,
  sortSandboxSubjectsCanonical,
  toggleSandboxStudentStatus,
  transferSandboxStudent,
  updateSandboxStudent,
  type SandboxAdditionalSubject,
  type SandboxAdmissionRecord,
  type SandboxErpState,
  type SandboxFeeLedgerEntry,
  type SandboxFeeType,
  type SandboxScheduleDays,
  type SandboxStudentStatus,
  type SandboxSubjectTeacherMap,
} from '@/lib/sandbox-erp-store';
import {
  ADMISSION_BOARD_OPTIONS,
  ADMISSION_MEDIUM_OPTIONS,
  ADMISSION_MODE_OPTIONS,
  ADMISSION_SESSION_OPTIONS,
  INDIAN_STATES,
} from '@/lib/india-locations';
import {
  StudentIdCardPopupDialog,
  resolveIdCardRecord,
} from '@/components/sandbox/student-id-card-view';
import { useToast } from '@/hooks/use-toast';

const STUDENT_MODAL_DIALOG_CLS =
  'max-w-[480px] sm:max-w-[500px] w-[94vw] rounded-2xl p-4 sm:p-5 bg-white dark:bg-slate-950 text-left border border-slate-200/80 dark:border-slate-800 shadow-[0_20px_50px_-12px_rgba(15,23,42,0.12),0_4px_16px_rgba(15,23,42,0.04)] overflow-hidden max-h-[88vh] flex flex-col font-sans';
const STUDENT_WIDE_MODAL_DIALOG_CLS =
  'max-w-[660px] sm:max-w-[700px] w-[95vw] rounded-2xl p-4 sm:p-5 bg-white dark:bg-slate-950 text-left border border-slate-200/80 dark:border-slate-800 shadow-[0_20px_50px_-12px_rgba(15,23,42,0.12),0_4px_16px_rgba(15,23,42,0.04)] overflow-hidden max-h-[90vh] flex flex-col font-sans';
const STUDENT_MODAL_LABEL_CLS = 'text-[11px] font-normal text-slate-400 dark:text-slate-500 block truncate';
const STUDENT_MODAL_INPUT_CLS =
  'w-full bg-transparent border-0 border-b border-transparent hover:border-slate-300 dark:hover:border-slate-700 focus:border-[#2864E8] dark:focus:border-[#2864E8] focus:outline-none focus:ring-0 text-[12.5px] font-medium text-slate-700 dark:text-slate-200 placeholder:font-normal placeholder:text-slate-400/80 p-0 m-0 mt-0.5 h-[19px] leading-tight transition-colors';
const STUDENT_MODAL_MONO_INPUT_CLS =
  'w-full bg-transparent border-0 border-b border-transparent hover:border-slate-300 dark:hover:border-slate-700 focus:border-[#2864E8] dark:focus:border-[#2864E8] focus:outline-none focus:ring-0 text-[12px] font-medium text-slate-700 dark:text-slate-200 font-mono tabular-nums placeholder:font-normal placeholder:text-slate-400/80 p-0 m-0 mt-0.5 h-[19px] leading-tight transition-colors';
const STUDENT_MODAL_SELECT_CLS =
  'w-full bg-transparent border-0 border-b border-transparent hover:border-slate-300 dark:hover:border-slate-700 focus:border-[#2864E8] dark:focus:border-[#2864E8] focus:outline-none focus:ring-0 text-[12.5px] font-medium text-slate-700 dark:text-slate-200 data-[placeholder]:text-slate-400/80 data-[placeholder]:font-normal p-0 m-0 mt-0.5 h-[19px] shadow-none flex items-center justify-between cursor-pointer transition-colors [&>svg]:h-2.5 [&>svg]:w-2.5 [&>svg]:text-slate-400 [&>svg]:opacity-60 hover:[&>svg]:text-[#2864E8] hover:[&>svg]:opacity-100';
const STUDENT_MODAL_FOOTER_BTN_CLS =
  'group w-full h-9 !rounded-[5px] text-xs font-semibold uppercase tracking-wider bg-[#2864E8] hover:bg-[#1E4ED8] active:bg-[#1842BE] text-white shadow-[0_1px_2px_rgba(15,23,42,0.08)] flex items-center justify-center gap-1.5 transition-all cursor-pointer';
const FILTER_TRIGGER_CLS =
  'h-7 !border-0 !border-b-0 !shadow-none !ring-0 !outline-none px-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white focus:!outline-none focus:!ring-0 focus:!ring-offset-0 focus:!shadow-none data-[state=open]:!shadow-none data-[state=open]:!border-b-0 gap-1 cursor-pointer w-auto [&>span]:line-clamp-none [&>svg]:w-3 [&>svg]:h-3 [&>svg]:opacity-60 tracking-wider uppercase';

function toTitleCase(str: string): string {
  return str.replace(/\b\w/g, (c) => c.toUpperCase());
}

function getCleanBranchName(branchId?: string, fallbackName?: string): string {
  if (branchId) {
    const matched = SANDBOX_FEE_BRANCHES.find((b) => b.id === branchId);
    if (matched?.displayName) return matched.displayName;
  }
  return (fallbackName || branchId || '').replace(/\s+Branch$/i, '').trim() || '—';
}

function formatMonthFullLabel(yyyyMm: string): string {
  const [y, m] = (yyyyMm || '').split('-').map(Number);
  const dt = new Date(y || 2026, (m || 1) - 1, 1);
  return dt.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}

function mergeSubjectTeacherRows(
  subjects: string[],
  currentMap?: SandboxSubjectTeacherMap[],
  batchMap?: SandboxSubjectTeacherMap[],
  fallbackSlotTime?: string
): SandboxSubjectTeacherMap[] {
  const ordered = sortSandboxSubjectsCanonical(subjects || []);
  return ordered.map((sub) => {
    const existing = currentMap?.find((t) => t.subjectName.toLowerCase() === sub.toLowerCase());
    if (existing) return { ...existing, subjectName: sub };
    const fromBatch = batchMap?.find((t) => t.subjectName.toLowerCase() === sub.toLowerCase());
    if (fromBatch) return { ...fromBatch, subjectName: sub };
    return {
      subjectName: sub,
      teacherId: '',
      teacherName: '',
      teacherQualification: '',
      slotTime: fallbackSlotTime || '',
      scheduleDays: 'MWF',
    };
  });
}

function formatAdmDate(d?: string): string {
  if (!d) return '—';
  const pure = d.split('T')[0];
  const parts = pure.split('-');
  if (parts.length === 3 && parts[0].length === 4) {
    return `${parts[2]}-${parts[1]}-${parts[0]}`;
  }
  return pure;
}

function toIsoDate(ddMmOrIso?: string, fallbackIso?: string): string {
  const val = (ddMmOrIso || '').trim().replace(/\//g, '-');
  if (!val) return fallbackIso || getTodayIsoDate();
  const parts = val.split('-');
  if (parts.length === 3) {
    if (parts[0].length === 4) {
      return `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`;
    }
    if (parts[2].length === 4) {
      return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
    }
  }
  return fallbackIso || getTodayIsoDate();
}

function handleDateTyping(input: string, prev = ''): string {
  if (input.length < prev.length) {
    if (prev.endsWith('-') && !input.endsWith('-')) return input.slice(0, -1);
    return input;
  }
  if (input.endsWith('-')) {
    const raw = input.slice(0, -1).replace(/\D/g, '');
    if (raw.length === 1) return `0${raw}-`;
    if (raw.length === 3) return `${raw.slice(0, 2)}-0${raw.slice(2, 3)}-`;
  }
  const digits = input.replace(/\D/g, '').slice(0, 8);
  if (!digits) return '';
  if (digits.length === 1) return parseInt(digits, 10) > 3 ? `0${digits}-` : digits;
  let day = digits.slice(0, 2);
  const dNum = parseInt(day, 10);
  if (dNum > 31) day = '31';
  if (dNum === 0) day = '01';
  if (digits.length === 2) return `${day}-`;
  if (digits.length === 3) {
    const m1 = digits[2];
    return parseInt(m1, 10) > 1 ? `${day}-0${m1}-` : `${day}-${m1}`;
  }
  let month = digits.slice(2, 4);
  const mNum = parseInt(month, 10);
  if (mNum > 12) month = '12';
  if (mNum === 0) month = '01';
  if (digits.length === 4) return `${day}-${month}-`;
  return `${day}-${month}-${digits.slice(4, 8)}`;
}

function normalizeDateBlur(val: string): string {
  if (!val) return '';
  const parts = val.split('-');
  if (parts.length === 3) {
    const d = parts[0].padStart(2, '0');
    const m = parts[1].padStart(2, '0');
    let y = parts[2];
    if (y.length === 2) y = `20${y}`;
    if (y.length === 4) return `${d}-${m}-${y}`;
  }
  return val;
}

function getOverdueDays(dueDateStr?: string): number {
  if (!dueDateStr) return 0;
  try {
    const pure = dueDateStr.trim().split('T')[0].replace(/\//g, '-');
    const parts = pure.split('-');
    if (parts.length !== 3) return 0;
    const [year, month, day] =
      parts[0].length === 4
        ? [Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])]
        : [Number(parts[2]), Number(parts[1]) - 1, Number(parts[0])];
    if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return 0;
    const today = new Date();
    const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
    const dueUtc = Date.UTC(year, month, day);
    return Math.max(0, Math.floor((todayUtc - dueUtc) / 86400000));
  } catch {
    return 0;
  }
}

interface StudentFormState {
  studentUniqueId: string;
  admissionSession: string;
  mode: string;
  studentName: string;
  fatherName: string;
  fatherOccupation: string;
  motherName: string;
  motherOccupation: string;
  dob: string;
  gender: 'Male' | 'Female' | 'Other';
  bloodGroup: string;
  aadharNumber: string;
  apaarId: string;
  board: string;
  medium: string;
  phone: string;
  fatherPhone: string;
  motherPhone: string;
  email: string;
  emergencyContact: string;
  address: string;
  stateName: string;
  city: string;
  pincode: string;
  previousSchool: string;
  previousPercentage: string;
  scholarshipTest: string;
  photoDataUrl: string | null;
  branchId: string;
  classId: string;
  batchId: string;
  joiningDate: string; // DD-MM-YYYY
  validTillDate: string; // DD-MM-YYYY
  dueDate: string; // DD-MM-YYYY
  durationLabel: string;
  classTimeLabel: string;
  status: SandboxStudentStatus;
  feeType: SandboxFeeType;
  baseFee: number;
  yearlyCourseMonths: number;
  yearlyStandardFee: number;
  totalYearlyFee: number;
  discountAmount: number;
  scholarshipPercent: number;
  subjects: string[];
  subjectTeachers: SandboxSubjectTeacherMap[];
  additionalSubjects: SandboxAdditionalSubject[];
}

function createEmptyStudentForm(
  suggestedId: string,
  selectedBranch: string,
  selectedMonth: string
): StudentFormState {
  const todayDdMm = formatAdmDate(getTodayIsoDate());
  const [y, m] = (selectedMonth || getCurrentYYYYMM()).split('-');
  const defaultDueDdMm = `10-${m || '12'}-${y || '2026'}`;
  return {
    studentUniqueId: suggestedId,
    admissionSession: '2026-2027',
    mode: 'Offline Classroom',
    studentName: '',
    fatherName: '',
    fatherOccupation: '',
    motherName: '',
    motherOccupation: '',
    dob: '',
    gender: 'Male',
    bloodGroup: 'O+',
    aadharNumber: '',
    apaarId: '',
    board: 'CBSE',
    medium: 'English',
    phone: '',
    fatherPhone: '',
    motherPhone: '',
    email: '',
    emergencyContact: '',
    address: '',
    stateName: 'Delhi',
    city: 'New Delhi',
    pincode: '',
    previousSchool: '',
    previousPercentage: '',
    scholarshipTest: 'No',
    photoDataUrl: null,
    branchId: selectedBranch !== 'all' ? selectedBranch : '',
    classId: '',
    batchId: '',
    joiningDate: todayDdMm,
    validTillDate: '',
    dueDate: defaultDueDdMm,
    durationLabel: '',
    classTimeLabel: '',
    status: 'active',
    feeType: 'monthly',
    baseFee: 0,
    yearlyCourseMonths: 12,
    yearlyStandardFee: 0,
    totalYearlyFee: 0,
    discountAmount: 0,
    scholarshipPercent: 0,
    subjects: [],
    subjectTeachers: [],
    additionalSubjects: [],
  };
}

function applyScholarshipDiscountUpdate(prev: StudentFormState, val: number): StudentFormState {
  const cMonths = prev.yearlyCourseMonths || 12;
  if (prev.feeType === 'yearly_package') {
    const yearlyStd = prev.yearlyStandardFee || prev.baseFee * cMonths;
    const cappedDisc = Math.min(yearlyStd, Math.max(0, val));
    const pct = yearlyStd > 0 ? Number(((cappedDisc / yearlyStd) * 100).toFixed(1)) : 0;
    const net = Math.max(0, yearlyStd - cappedDisc);
    const monthlyDisc = Math.round(cappedDisc / cMonths);
    return {
      ...prev,
      yearlyStandardFee: yearlyStd,
      totalYearlyFee: net,
      scholarshipPercent: pct,
      discountAmount: monthlyDisc,
    };
  }
  const base = Number(prev.baseFee || 0);
  const cappedDisc = Math.min(base, Math.max(0, val));
  const pct = base > 0 ? Number(((cappedDisc / base) * 100).toFixed(1)) : 0;
  const yearlyStd = prev.yearlyStandardFee || base * cMonths;
  return {
    ...prev,
    discountAmount: cappedDisc,
    scholarshipPercent: pct,
    totalYearlyFee: Math.max(0, yearlyStd - cappedDisc * cMonths),
  };
}

function computeFormFeePreview(form: StudentFormState) {
  const isYearly = form.feeType === 'yearly_package';
  const cMonths = form.yearlyCourseMonths || 12;
  const stdYearly = form.yearlyStandardFee || form.baseFee * cMonths;
  const addlFee = (form.additionalSubjects || [])
    .filter((s) => s.status !== 'removed')
    .reduce((sum, s) => sum + (Number(s.fee) || 0), 0);
  const previewDiscount = isYearly
    ? stdYearly > 0 && form.totalYearlyFee < stdYearly
      ? stdYearly - form.totalYearlyFee
      : form.discountAmount * cMonths
    : form.discountAmount;
  const previewNetFee = isYearly
    ? Math.max(0, stdYearly - previewDiscount) + addlFee * cMonths
    : Math.max(0, form.baseFee - previewDiscount) + addlFee;
  return { isYearly, cMonths, stdYearly, addlFee, previewDiscount, previewNetFee };
}

function StudentFeeBreakdownCard({
  form,
  onToggleFeeType,
  onDiscountAmountChange,
}: {
  form: StudentFormState;
  onToggleFeeType: (mode: SandboxFeeType) => void;
  onDiscountAmountChange: (amount: number) => void;
}) {
  const { isYearly, cMonths, stdYearly, addlFee, previewDiscount, previewNetFee } =
    computeFormFeePreview(form);
  const stdFee = isYearly ? stdYearly : form.baseFee;
  const activeAddlCount = (form.additionalSubjects || []).filter((s) => s.status !== 'removed').length;

  return (
    <div className="p-3 rounded-xl bg-slate-50/50 dark:bg-slate-900/30 border border-slate-100 dark:border-slate-800/80 space-y-1.5 text-xs">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
          FEE BREAKDOWN
        </span>
        <div className="flex items-center gap-1.5 text-[10px] font-medium tracking-wider uppercase">
          <button
            type="button"
            onClick={() => onToggleFeeType('monthly')}
            className={`transition-colors cursor-pointer ${
              !isYearly
                ? 'text-slate-700 dark:text-slate-200 font-semibold'
                : 'text-slate-400 hover:text-slate-600 dark:text-slate-500'
            }`}
          >
            Monthly Fee
          </button>
          <span className="text-slate-300 dark:text-slate-700">•</span>
          <button
            type="button"
            onClick={() => onToggleFeeType('yearly_package')}
            className={`transition-colors cursor-pointer ${
              isYearly
                ? 'text-slate-700 dark:text-slate-200 font-semibold'
                : 'text-slate-400 hover:text-slate-600 dark:text-slate-500'
            }`}
          >
            Yearly Package
          </button>
        </div>
      </div>

      <div className="space-y-1 pt-0.5 text-xs">
        <div className="flex justify-between items-center text-slate-500 dark:text-slate-400">
          <span className="font-normal text-[12px]">Standard Fee:</span>
          <span className="font-medium text-slate-700 dark:text-slate-200 font-mono text-[12px] tabular-nums">
            ₹{Number(stdFee || 0).toLocaleString('en-IN')}
            <span className="text-[10px] text-slate-400 font-normal ml-0.5">
              {isYearly ? '/yr' : '/mo'}
            </span>
          </span>
        </div>

        <div className="flex justify-between items-center text-slate-500 dark:text-slate-400">
          <span className="font-normal text-[12px]">Scholarship:</span>
          <div className="flex items-center justify-end font-medium text-emerald-600 dark:text-emerald-400 font-mono text-[12px] tabular-nums">
            <span>{form.scholarshipPercent || 0}%</span>
            <span className="ml-1 mr-0.5 text-emerald-600 dark:text-emerald-400">(-₹</span>
            <input
              type="text"
              inputMode="numeric"
              placeholder="0"
              title="Enter scholarship discount amount in ₹"
              value={previewDiscount ? previewDiscount : ''}
              onChange={(e) => {
                const rawVal = e.target.value.replace(/[^0-9]/g, '');
                onDiscountAmountChange(rawVal === '' ? 0 : Number(rawVal));
              }}
              style={{ width: `${Math.max(2, String(previewDiscount || '').length)}ch` }}
              className="bg-transparent border-0 border-b border-transparent hover:border-emerald-300 focus:border-emerald-500 focus:outline-none focus:ring-0 p-0 m-0 font-medium text-emerald-600 dark:text-emerald-400 font-mono text-[12px] text-right transition-colors"
            />
            <span className="text-emerald-600 dark:text-emerald-400">)</span>
          </div>
        </div>

        {addlFee > 0 && (
          <div className="flex justify-between items-center text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1.5 text-[12px]">
              <span className="font-normal text-[12px]">Additional Subjects:</span>
              <span className="text-[9.5px] text-violet-600 dark:text-violet-400 font-medium bg-violet-50/80 dark:bg-violet-950/40 border border-violet-200/50 dark:border-violet-800/40 px-1.5 py-0.2 rounded">
                {activeAddlCount} subj
              </span>
            </span>
            <span className="font-medium text-violet-600 dark:text-violet-400 font-mono text-[12px] tabular-nums">
              +₹{Number(isYearly ? addlFee * cMonths : addlFee).toLocaleString('en-IN')}
              <span className="text-[10px] text-slate-400 font-normal ml-0.5">
                {isYearly ? '/yr' : '/mo'}
              </span>
            </span>
          </div>
        )}
      </div>

      <div className="flex justify-between items-baseline pt-1.5 border-t border-slate-100 dark:border-slate-800">
        <span className="font-semibold text-slate-900 dark:text-white text-[12.5px] tracking-tight">
          Net Payable Fee:
        </span>
        <span className="text-[#2864E8] font-bold text-[16px] font-mono tracking-tight tabular-nums select-none">
          ₹{Number(previewNetFee || 0).toLocaleString('en-IN')}
          <span className="text-[11px] font-normal text-slate-400 dark:text-slate-500 ml-0.5">
            {isYearly ? '/year' : '/month'}
          </span>
        </span>
      </div>
    </div>
  );
}

function StudentSubjectsTabs({
  activeTab,
  onTabChange,
  showAddInput,
  onToggleAddInput,
  batchSubjects,
  enrolledSubjects,
  onToggleEnrolledSubject,
  emptyEnrolledText,
  additionalSubjects,
  onRemoveAdditionalSubject,
  newAddlName,
  onNewAddlNameChange,
  newAddlFee,
  onNewAddlFeeChange,
  onAddAdditionalSubject,
}: {
  activeTab: 'enrolled' | 'additional';
  onTabChange: (tab: 'enrolled' | 'additional') => void;
  showAddInput: boolean;
  onToggleAddInput: () => void;
  batchSubjects: string[];
  enrolledSubjects: string[];
  onToggleEnrolledSubject: (sub: string) => void;
  emptyEnrolledText: string;
  additionalSubjects: SandboxAdditionalSubject[];
  onRemoveAdditionalSubject: (id: string) => void;
  newAddlName: string;
  onNewAddlNameChange: (val: string) => void;
  newAddlFee: string;
  onNewAddlFeeChange: (val: string) => void;
  onAddAdditionalSubject: () => void;
}) {
  const activeAddlCount = additionalSubjects.filter((s) => s.status !== 'removed').length;
  const availableBatchSubjects =
    batchSubjects.length > 0 ? batchSubjects : enrolledSubjects.length > 0 ? enrolledSubjects : [];

  return (
    <div className="py-2 border-b border-slate-100 dark:border-slate-800/70 space-y-1.5 text-xs">
      <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
        <button
          type="button"
          onClick={() => onTabChange('enrolled')}
          className={`text-[10.5px] uppercase font-semibold tracking-wider transition-colors cursor-pointer bg-transparent border-0 p-0 ${
            activeTab === 'enrolled'
              ? 'text-slate-900 dark:text-white'
              : 'text-slate-400 hover:text-slate-600 dark:text-slate-500'
          }`}
        >
          ENROLLED SUBJECTS ({enrolledSubjects.length})
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onTabChange('additional')}
            className={`text-[10.5px] uppercase font-semibold tracking-wider transition-colors cursor-pointer bg-transparent border-0 p-0 ${
              activeTab === 'additional'
                ? 'text-slate-900 dark:text-white'
                : 'text-slate-400 hover:text-slate-600 dark:text-slate-500'
            }`}
          >
            ADDITIONAL SUBJECTS ({activeAddlCount})
          </button>
          <button
            type="button"
            onClick={onToggleAddInput}
            title={showAddInput ? 'Hide Add Subject Input' : 'Add Additional Subject'}
            className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors cursor-pointer bg-transparent ${
              showAddInput
                ? 'border-[#2864E8] text-[#2864E8]'
                : 'border-slate-200 dark:border-slate-700 hover:border-[#2864E8] text-slate-400 hover:text-[#2864E8]'
            }`}
          >
            <Plus className="w-2.5 h-2.5" />
          </button>
        </div>
      </div>

      {activeTab === 'enrolled' &&
        (availableBatchSubjects.length === 0 ? (
          <div className="pt-0.5 text-xs text-slate-400 italic">{emptyEnrolledText}</div>
        ) : (
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 pt-0.5">
            {availableBatchSubjects.map((sub) => {
              const active = enrolledSubjects.includes(sub);
              return (
                <button
                  type="button"
                  key={sub}
                  onClick={() => onToggleEnrolledSubject(sub)}
                  className={`inline-flex items-center gap-1.5 text-[12px] transition-colors cursor-pointer ${
                    active
                      ? 'font-medium text-slate-700 dark:text-slate-200'
                      : 'font-normal text-slate-400 hover:text-slate-600 dark:text-slate-500'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full shrink-0 transition-colors ${
                      active ? 'bg-blue-500/80 dark:bg-blue-400/80' : 'bg-slate-200 dark:bg-slate-700'
                    }`}
                  />
                  <span>{sub}</span>
                </button>
              );
            })}
          </div>
        ))}

      {activeTab === 'additional' && (
        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 pt-0.5">
          {additionalSubjects.length > 0 ? (
            additionalSubjects.map((sub, idx) => {
              const isRemoved = sub.status === 'removed';
              return (
                <span
                  key={sub.id || idx}
                  className={`inline-flex items-center gap-1 text-[12px] ${
                    isRemoved
                      ? 'line-through text-slate-400 opacity-60'
                      : 'font-medium text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500/80 dark:bg-blue-400/80 shrink-0" />
                  <span>{sub.name}</span>
                  <span
                    className={`text-[11px] font-mono tabular-nums ${
                      isRemoved ? 'text-slate-400' : 'text-violet-600 dark:text-violet-400 font-medium'
                    }`}
                  >
                    (+₹{sub.fee})
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemoveAdditionalSubject(sub.id)}
                    className="text-slate-400 hover:text-rose-500 transition-colors cursor-pointer p-0.5 ml-0.5"
                    title={isRemoved ? `Restore ${sub.name}` : `Remove ${sub.name}`}
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                </span>
              );
            })
          ) : (
            !showAddInput && (
              <div className="text-xs text-slate-400 italic">
                No additional subjects. Click (+) above to add extra subject + fee.
              </div>
            )
          )}

          {showAddInput && (
            <div className="inline-flex items-center gap-1.5">
              <input
                autoFocus
                placeholder="Extra subject..."
                value={newAddlName}
                onChange={(e) => onNewAddlNameChange(toTitleCase(e.target.value))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    onAddAdditionalSubject();
                  }
                }}
                className="h-[21px] w-[110px] sm:w-[125px] bg-transparent border-0 border-b border-transparent hover:border-slate-300 focus:border-[#2864E8] focus:outline-none text-xs font-medium text-slate-800 dark:text-slate-100 placeholder:text-slate-400 p-0 m-0"
              />
              <div className="inline-flex items-center">
                <span className="text-slate-400 text-xs font-mono mr-0.5">₹</span>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="Fee"
                  value={newAddlFee}
                  onChange={(e) => onNewAddlFeeChange(e.target.value.replace(/[^0-9]/g, ''))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      onAddAdditionalSubject();
                    }
                  }}
                  className="h-[21px] w-[42px] bg-transparent border-0 border-b border-transparent hover:border-slate-300 focus:border-[#2864E8] focus:outline-none text-xs font-medium text-violet-600 placeholder:text-slate-400 font-mono p-0 m-0"
                />
              </div>
              <button
                type="button"
                onClick={onAddAdditionalSubject}
                className="w-4 h-4 rounded-full border border-slate-200 hover:border-[#2864E8] text-slate-400 hover:text-[#2864E8] flex items-center justify-center transition-colors cursor-pointer shrink-0 bg-transparent"
                title="Add Extra Subject"
              >
                <Plus className="w-2.5 h-2.5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function SandboxStudentDirectory({
  state,
  mode = 'admission',
  selectedBranch = 'all',
  selectedMonth = getCurrentYYYYMM(),
  selectedMonthLabel,
  openEnrollTrigger = 0,
  onOpenCollectLedger,
}: {
  state: SandboxErpState;
  mode?: 'admission' | 'fees';
  selectedBranch?: string;
  selectedMonth?: string;
  selectedMonthLabel?: string;
  openEnrollTrigger?: number;
  onOpenCollectLedger?: (entry: SandboxFeeLedgerEntry) => void;
}) {
  const { toast } = useToast();

  // Directory filters
  const [branchFilter, setBranchFilter] = useState<string>('all');
  const [sessionFilter, setSessionFilter] = useState<string>('all');
  const [classFilter, setClassFilter] = useState<string>('all');
  const [batchFilter, setBatchFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [studentSearch, setStudentSearch] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const effectiveBranch = mode === 'admission' ? branchFilter : selectedBranch;
  const effectiveMonthLabel = selectedMonthLabel || formatMonthFullLabel(selectedMonth);

  // Selected Profile / Statement / ID Card Popup Modals
  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(null);
  const [profileInspectorTab, setProfileInspectorTab] = useState<
    'subjects' | 'fees' | 'attendance' | 'history'
  >('subjects');
  const [statementStudentId, setStatementStudentId] = useState<string | null>(null);
  const [idCardStudentId, setIdCardStudentId] = useState<string | null>(null);

  // Enroll Student Modal
  const [isEnrollOpen, setIsEnrollOpen] = useState(false);
  const [enrollForm, setEnrollForm] = useState<StudentFormState>(() =>
    createEmptyStudentForm(previewNextUniqueId(state), selectedBranch, selectedMonth)
  );
  const [enrollSubjectTab, setEnrollSubjectTab] = useState<'enrolled' | 'additional'>('enrolled');
  const [showEnrollAddlInput, setShowEnrollAddlInput] = useState(false);
  const [newEnrollAddlName, setNewEnrollAddlName] = useState('');
  const [newEnrollAddlFee, setNewEnrollAddlFee] = useState('');

  // Edit Student Modal
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<StudentFormState>(() =>
    createEmptyStudentForm('IDL-2026-001', selectedBranch, selectedMonth)
  );
  const [editSubjectTab, setEditSubjectTab] = useState<'enrolled' | 'additional'>('enrolled');
  const [showEditAddlInput, setShowEditAddlInput] = useState(false);
  const [newEditAddlName, setNewEditAddlName] = useState('');
  const [newEditAddlFee, setNewEditAddlFee] = useState('');

  // Transfer Student Modal
  const [transferStudentId, setTransferStudentId] = useState<string | null>(null);
  const [transferForm, setTransferForm] = useState<{
    branchId: string;
    classId: string;
    batchId: string;
    effectiveMonth: string;
    feeAdjustmentMode: 'standard' | 'retain_scholarship' | 'custom';
    customMonthlyFee: string;
    reason: string;
  }>({
    branchId: '',
    classId: '',
    batchId: '',
    effectiveMonth: selectedMonth || getCurrentYYYYMM(),
    feeAdjustmentMode: 'retain_scholarship',
    customMonthlyFee: '',
    reason: '',
  });

  // Delete Confirmation Modal
  const [deleteTargetStudent, setDeleteTargetStudent] = useState<SandboxAdmissionRecord | null>(null);

  const selectedProfile = useMemo(
    () =>
      selectedProfileId
        ? state.admissions.find((a) => a.studentUniqueId === selectedProfileId) || null
        : null,
    [state.admissions, selectedProfileId]
  );

  const activeStatement = useMemo(
    () =>
      statementStudentId
        ? buildSandboxStudentFeeStatement(state, statementStudentId, selectedMonth)
        : null,
    [state, statementStudentId, selectedMonth]
  );

  const transferStudentObj = useMemo(
    () =>
      transferStudentId
        ? state.admissions.find((a) => a.studentUniqueId === transferStudentId) || null
        : null,
    [state.admissions, transferStudentId]
  );

  const idCardRecordToShow = useMemo(() => {
    if (!idCardStudentId) return null;
    const card = state.idCards.find((c) => c.studentUniqueId === idCardStudentId);
    const adm = state.admissions.find((a) => a.studentUniqueId === idCardStudentId);
    return resolveIdCardRecord(card, adm);
  }, [state.idCards, state.admissions, idCardStudentId]);

  const availableSessions = useMemo(() => {
    const set = new Set<string>(['2026-27']);
    state.classes.forEach((c) => {
      if (c.academicSession) set.add(c.academicSession);
    });
    state.admissions.forEach((a) => {
      if (a.session) set.add(a.session);
    });
    return Array.from(set).sort();
  }, [state.classes, state.admissions]);

  const availableClasses = useMemo(() => {
    return state.classes.filter((c) => {
      if (effectiveBranch !== 'all' && c.branchId !== effectiveBranch) return false;
      if (sessionFilter !== 'all' && (c.academicSession || '2026-27') !== sessionFilter) return false;
      return true;
    });
  }, [state.classes, effectiveBranch, sessionFilter]);

  const availableBatches = useMemo(() => {
    return state.batches.filter((b) => {
      if (effectiveBranch !== 'all' && b.branchId !== effectiveBranch) return false;
      if (classFilter !== 'all' && b.classId !== classFilter) return false;
      return true;
    });
  }, [state.batches, effectiveBranch, classFilter]);

  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    return state.admissions.filter((stu) => {
      if (effectiveBranch !== 'all' && stu.branchId !== effectiveBranch) return false;
      if (sessionFilter !== 'all' && (stu.session || '2026-27') !== sessionFilter) return false;
      if (classFilter !== 'all' && stu.classId !== classFilter) return false;
      if (batchFilter !== 'all' && stu.batchId !== batchFilter) return false;

      const sStatus = getSandboxStudentStatusForMonth(stu, selectedMonth);
      if (statusFilter !== 'all' && sStatus !== statusFilter) return false;

      if (!q) return true;
      return (
        stu.studentName.toLowerCase().includes(q) ||
        stu.fatherName.toLowerCase().includes(q) ||
        stu.studentUniqueId.toLowerCase().includes(q) ||
        stu.phone.toLowerCase().includes(q) ||
        (stu.fatherPhone || '').toLowerCase().includes(q)
      );
    });
  }, [
    state.admissions,
    effectiveBranch,
    sessionFilter,
    classFilter,
    batchFilter,
    statusFilter,
    studentSearch,
    selectedMonth,
  ]);

  const openEnrollModal = () => {
    const empty = createEmptyStudentForm(previewNextUniqueId(state), selectedBranch, selectedMonth);
    const branchCls = state.classes.filter((c) => !empty.branchId || c.branchId === empty.branchId);
    if (branchCls.length === 1) {
      empty.classId = branchCls[0].id;
      const clsBatches = state.batches.filter((b) => b.classId === branchCls[0].id);
      if (clsBatches.length === 1) {
        empty.batchId = clsBatches[0].id;
        empty.baseFee = clsBatches[0].monthlyFee || 0;
        empty.yearlyStandardFee = clsBatches[0].courseFee || empty.baseFee * 12;
        empty.totalYearlyFee = empty.yearlyStandardFee;
        empty.subjects = getOrderedSandboxBatchSubjects(clsBatches[0]);
      }
    }
    setEnrollForm(empty);
    setEnrollSubjectTab('enrolled');
    setShowEnrollAddlInput(false);
    setNewEnrollAddlName('');
    setNewEnrollAddlFee('');
    setIsEnrollOpen(true);
  };

  useEffect(() => {
    if (openEnrollTrigger > 0) {
      openEnrollModal();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openEnrollTrigger]);

  const handleToggleFormFeeType = (
    setter: React.Dispatch<React.SetStateAction<StudentFormState>>,
    mode: SandboxFeeType
  ) => {
    setter((prev) => {
      const batch = state.batches.find((b) => b.id === prev.batchId);
      const cMonths = prev.yearlyCourseMonths || 12;
      const bMonthly = batch?.monthlyFee || prev.baseFee || 0;
      const bYearly = batch?.courseFee || prev.yearlyStandardFee || bMonthly * cMonths;

      if (mode === 'yearly_package') {
        const yearlyDisc = Math.min(bYearly, prev.discountAmount * cMonths);
        const pct = bYearly > 0 ? Number(((yearlyDisc / bYearly) * 100).toFixed(1)) : 0;
        return {
          ...prev,
          feeType: 'yearly_package',
          baseFee: bMonthly,
          yearlyStandardFee: bYearly,
          totalYearlyFee: Math.max(0, bYearly - yearlyDisc),
          scholarshipPercent: pct,
        };
      }
      const monthlyDisc = Math.min(bMonthly, prev.discountAmount || Math.round((bYearly - prev.totalYearlyFee) / cMonths));
      const pct = bMonthly > 0 ? Number(((monthlyDisc / bMonthly) * 100).toFixed(1)) : 0;
      return {
        ...prev,
        feeType: 'monthly',
        baseFee: bMonthly,
        discountAmount: monthlyDisc,
        yearlyStandardFee: bYearly,
        totalYearlyFee: Math.max(0, bMonthly - monthlyDisc) * cMonths,
        scholarshipPercent: pct,
      };
    });
  };

  const handlePhotoUploadForForm = async (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: React.Dispatch<React.SetStateAction<StudentFormState>>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const compressed = await compressSandboxStudentPhoto(file);
    if (compressed) {
      setter((prev) => ({ ...prev, photoDataUrl: compressed }));
    }
  };

  const handleEnrollSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!enrollForm.studentName.trim() || !enrollForm.fatherName.trim() || !enrollForm.batchId) {
      toast({
        variant: 'destructive',
        title: 'Required Details Missing',
        description: 'Enter Student Name, Father Name, and select Branch / Class / Batch.',
      });
      return;
    }

    const joinIso = toIsoDate(enrollForm.joiningDate, getTodayIsoDate());
    const dueParts = enrollForm.dueDate.split('-');
    const dueDay = Number(dueParts[0]) || 10;
    const dobIso = enrollForm.dob ? toIsoDate(enrollForm.dob, '2011-01-01') : '2011-01-01';
    const cMonths = enrollForm.yearlyCourseMonths || 12;
    const { previewDiscount } = computeFormFeePreview(enrollForm);
    const monthlyDisc =
      enrollForm.feeType === 'yearly_package'
        ? Math.round(previewDiscount / cMonths)
        : previewDiscount;

    const result = admitStudentAndConnectAll({
      customUniqueId: enrollForm.studentUniqueId.trim() || undefined,
      studentName: enrollForm.studentName,
      fatherName: enrollForm.fatherName,
      motherName: enrollForm.motherName,
      dob: dobIso,
      gender: enrollForm.gender,
      bloodGroup: enrollForm.bloodGroup,
      phone: enrollForm.phone || enrollForm.fatherPhone || '0000000000',
      fatherPhone: enrollForm.fatherPhone || enrollForm.phone || '0000000000',
      address: enrollForm.address || 'Delhi NCR',
      photoDataUrl: enrollForm.photoDataUrl,
      batchId: enrollForm.batchId,
      joiningDate: joinIso,
      dueDayOfMonth: dueDay,
      feeType: enrollForm.feeType,
      yearlyCourseMonths: cMonths,
      yearlyStandardFee: enrollForm.yearlyStandardFee,
      totalYearlyFee: enrollForm.totalYearlyFee,
      discountAmount: monthlyDisc,
      discountPercent: enrollForm.scholarshipPercent,
      subjects: enrollForm.subjects,
      additionalSubjects: enrollForm.additionalSubjects,
    });

    if (!result) return;
    setIsEnrollOpen(false);
    toast({
      title: `Student Enrolled • ${result.admission.studentUniqueId}`,
      description: `${result.admission.studentName} synced across Fee Ledgers, ID Card & Attendance.`,
    });
  };

  const openEditModal = (stu: SandboxAdmissionRecord) => {
    const breakdown = computeSandboxMonthlyBreakdown(stu, selectedMonth);
    const dueDdMm = `${String(stu.dueDayOfMonth || 10).padStart(2, '0')}-${selectedMonth.split('-')[1] || '12'}-${selectedMonth.split('-')[0] || '2026'}`;
    const batchObj = state.batches.find((b) => b.id === stu.batchId);
    const orderedSubj = sortSandboxSubjectsCanonical(stu.subjects || []);
    setEditingStudentId(stu.studentUniqueId);
    setEditForm({
      studentUniqueId: stu.studentUniqueId,
      admissionSession: stu.admissionSession || stu.session || '2026-2027',
      mode:
        stu.mode === 'Offline'
          ? 'Offline Classroom'
          : stu.mode === 'Online'
            ? 'Online Classroom'
            : stu.mode || 'Offline Classroom',
      studentName: stu.studentName,
      fatherName: stu.fatherName,
      fatherOccupation: stu.fatherOccupation || '',
      motherName: stu.motherName || '',
      motherOccupation: stu.motherOccupation || '',
      dob: formatAdmDate(stu.dob),
      gender: stu.gender || 'Male',
      bloodGroup: stu.bloodGroup || 'O+',
      aadharNumber: stu.aadharNumber || '',
      apaarId: stu.apaarId || '',
      board: stu.board || 'CBSE',
      medium: stu.medium || 'English',
      phone: stu.phone || '',
      fatherPhone: stu.fatherPhone || stu.phone || '',
      motherPhone: stu.motherPhone || '',
      email: stu.email || '',
      emergencyContact: stu.emergencyContact || '',
      address: stu.address || '',
      stateName: stu.stateName || 'Delhi',
      city: stu.city || 'New Delhi',
      pincode: stu.pincode || '',
      previousSchool: stu.previousSchool || '',
      previousPercentage: stu.previousPercentage || '',
      scholarshipTest: stu.scholarshipTest || 'No',
      photoDataUrl: stu.photoDataUrl || null,
      branchId: stu.branchId,
      classId: stu.classId,
      batchId: stu.batchId,
      joiningDate: formatAdmDate(stu.joiningDate),
      validTillDate: formatAdmDate(stu.validTillDate),
      dueDate: dueDdMm,
      durationLabel: stu.durationLabel || batchObj?.duration || '',
      classTimeLabel: stu.classTimeLabel || batchObj?.classTime || '',
      status: getSandboxStudentStatusForMonth(stu, selectedMonth),
      feeType: stu.feeType || 'monthly',
      baseFee: breakdown.baseFee,
      yearlyCourseMonths: stu.yearlyCourseMonths || 12,
      yearlyStandardFee: stu.yearlyStandardFee || breakdown.baseFee * 12,
      totalYearlyFee:
        stu.totalYearlyFee !== undefined
          ? stu.totalYearlyFee
          : Math.max(0, breakdown.baseFee - breakdown.discountAmount) * 12,
      discountAmount: breakdown.discountAmount,
      scholarshipPercent: breakdown.discountPercent,
      subjects: orderedSubj,
      subjectTeachers: mergeSubjectTeacherRows(
        orderedSubj,
        stu.subjectTeachers,
        batchObj?.subjectTeachers,
        stu.classTimeLabel || batchObj?.classTime || ''
      ),
      additionalSubjects: [...(stu.additionalSubjects || [])],
    });
    setEditSubjectTab('enrolled');
    setShowEditAddlInput(false);
    setNewEditAddlName('');
    setNewEditAddlFee('');
  };

  const handleUpdateStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudentId || !editForm.studentName.trim() || !editForm.batchId) return;

    const joinIso = toIsoDate(editForm.joiningDate, getTodayIsoDate());
    const validTillIso = editForm.validTillDate && editForm.validTillDate !== '—'
      ? toIsoDate(editForm.validTillDate, '')
      : undefined;
    const dueParts = editForm.dueDate.split('-');
    const dueDay = Number(dueParts[0]) || 10;
    const dobIso = editForm.dob && editForm.dob !== '—' ? toIsoDate(editForm.dob, '2011-01-01') : '2011-01-01';
    const cMonths = editForm.yearlyCourseMonths || 12;
    const { previewDiscount } = computeFormFeePreview(editForm);
    const monthlyDisc =
      editForm.feeType === 'yearly_package'
        ? Math.round(previewDiscount / cMonths)
        : previewDiscount;

    const normalizedSubjects = sortSandboxSubjectsCanonical(editForm.subjects);
    const syncedSubjectTeachers = editForm.subjectTeachers
      .filter((row) =>
        normalizedSubjects.some((s) => s.toLowerCase() === row.subjectName.toLowerCase())
      )
      .filter((row) => row.teacherName || row.slotTime);

    const updated = updateSandboxStudent(editingStudentId, {
      newUniqueId: editForm.studentUniqueId.trim(),
      admissionSession: editForm.admissionSession || '2026-2027',
      mode: editForm.mode || 'Offline',
      studentName: editForm.studentName,
      fatherName: editForm.fatherName,
      fatherOccupation: editForm.fatherOccupation,
      motherName: editForm.motherName,
      motherOccupation: editForm.motherOccupation,
      dob: dobIso,
      gender: editForm.gender,
      bloodGroup: editForm.bloodGroup,
      aadharNumber: editForm.aadharNumber,
      apaarId: editForm.apaarId,
      board: editForm.board,
      medium: editForm.medium,
      phone: editForm.phone || editForm.fatherPhone || '0000000000',
      fatherPhone: editForm.fatherPhone || editForm.phone || '0000000000',
      motherPhone: editForm.motherPhone,
      email: editForm.email,
      emergencyContact: editForm.emergencyContact,
      address: editForm.address || 'Delhi NCR',
      stateName: editForm.stateName,
      city: editForm.city,
      pincode: editForm.pincode,
      previousSchool: editForm.previousSchool,
      previousPercentage: editForm.previousPercentage,
      scholarshipTest: editForm.scholarshipTest,
      photoDataUrl: editForm.photoDataUrl,
      batchId: editForm.batchId,
      joiningDate: joinIso,
      validTillDate: validTillIso || undefined,
      durationLabel: editForm.durationLabel,
      classTimeLabel: editForm.classTimeLabel,
      status: editForm.status,
      dueDayOfMonth: dueDay,
      feeType: editForm.feeType,
      yearlyCourseMonths: cMonths,
      yearlyStandardFee: editForm.yearlyStandardFee,
      totalYearlyFee: editForm.totalYearlyFee,
      discountAmount: monthlyDisc,
      discountPercent: editForm.scholarshipPercent,
      subjects: normalizedSubjects,
      subjectTeachers: syncedSubjectTeachers,
      additionalSubjects: editForm.additionalSubjects,
    });

    if (updated) {
      setSelectedProfileId(updated.studentUniqueId);
      setEditingStudentId(null);
      toast({
        title: 'Student Profile Updated',
        description: `${updated.studentName} A-to-Z details, subjects, teachers & fees synced.`,
      });
    }
  };

  const openTransferDialog = (stu: SandboxAdmissionRecord) => {
    setTransferStudentId(stu.studentUniqueId);
    setTransferForm({
      branchId: stu.branchId,
      classId: stu.classId,
      batchId: stu.batchId,
      effectiveMonth: selectedMonth || getCurrentYYYYMM(),
      feeAdjustmentMode: 'retain_scholarship',
      customMonthlyFee: String(stu.netMonthlyFee || 0),
      reason: '',
    });
  };

  const handleTransferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferStudentObj || !transferForm.batchId) return;
    const updated = transferSandboxStudent(transferStudentObj.studentUniqueId, {
      targetBranchId: transferForm.branchId,
      targetClassId: transferForm.classId,
      targetBatchId: transferForm.batchId,
      effectiveMonth: transferForm.effectiveMonth,
      feeAdjustmentMode: transferForm.feeAdjustmentMode,
      customMonthlyFee:
        transferForm.feeAdjustmentMode === 'custom'
          ? Number(transferForm.customMonthlyFee || 0)
          : undefined,
      reason: transferForm.reason,
    });
    if (updated) {
      setTransferStudentId(null);
      setSelectedProfileId(updated.studentUniqueId);
      toast({
        title: 'Student Transferred',
        description: `${updated.studentName} moved to ${updated.className} — ${updated.batchName}.`,
      });
    }
  };

  const handleDownloadStatementCsv = () => {
    if (!activeStatement) return;
    const st = activeStatement;
    const rows: string[] = [
      `"IDL EDUCATION — OFFICIAL STUDENT FEE STATEMENT"`,
      `"Student:","${st.student.studentName}","ID:","${st.student.studentUniqueId}"`,
      `"Class/Batch:","${st.student.className} - ${st.student.batchName}","Branch:","${st.student.branchName}"`,
      `"Period:","${st.startMonthLabel} to ${st.endMonthLabel}"`,
      '',
      '#,Month,Due Date,Base Fee,Scholarship Disc,Additional Subj,Net Due,Paid,Balance,Receipt,Status',
    ];
    st.rows.forEach((r, idx) => {
      rows.push(
        [
          idx + 1,
          `"${r.monthLabel}"`,
          `"${formatAdmDate(r.dueDate)}"`,
          r.baseAmount,
          r.discountAmount,
          r.additionalSubjectFee,
          r.netDueAmount,
          r.paidAmount,
          r.balanceAmount,
          `"${r.receiptNo || '—'}"`,
          r.status,
        ].join(',')
      );
    });
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `IDL_Statement_${st.student.studentUniqueId}_${st.student.studentName.replace(/\s+/g, '_')}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <Card className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_1px_3px_rgba(15,23,42,0.03)] font-sans overflow-hidden">
        <CardHeader className="py-2.5 sm:py-3 px-4 sm:px-6 border-b border-slate-100 dark:border-slate-800/80">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base sm:text-[17px] font-bold text-slate-900 dark:text-white tracking-tight uppercase">
                STUDENT DIRECTORY ({filteredStudents.length})
              </CardTitle>
              <CardDescription className="text-xs text-slate-400 font-normal mt-0.5">
                {mode === 'fees'
                  ? 'View student fee structures and billing statements.'
                  : 'Manage student profiles, fees and enrolment details.'}
              </CardDescription>
            </div>

            {/* Filter Row: [ BRANCH ] [ SESSION ] [ CLASS ] [ BATCH ] [ STATUS ] [ Search ] */}
            <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap justify-end">
              {mode === 'admission' && (
                <Select
                  value={branchFilter}
                  onValueChange={(val) => {
                    setBranchFilter(val);
                    setClassFilter('all');
                    setBatchFilter('all');
                  }}
                >
                  <SelectTrigger className={FILTER_TRIGGER_CLS}>
                    <SelectValue placeholder="BRANCH">
                      {branchFilter === 'all'
                        ? 'BRANCH'
                        : (SANDBOX_FEE_BRANCHES.find((b) => b.id === branchFilter)?.displayName ||
                            'BRANCH').toUpperCase()}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all" className="text-xs font-semibold">All Branches</SelectItem>
                    {SANDBOX_FEE_BRANCHES.map((b) => (
                      <SelectItem key={b.id} value={b.id} className="text-xs">
                        {b.displayName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              <Select
                value={sessionFilter}
                onValueChange={(val) => {
                  setSessionFilter(val);
                  setClassFilter('all');
                  setBatchFilter('all');
                }}
              >
                <SelectTrigger className={FILTER_TRIGGER_CLS}>
                  <SelectValue placeholder="SESSION">
                    {sessionFilter === 'all' ? 'SESSION' : `SESSION: ${sessionFilter}`}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all" className="text-xs font-semibold">All Sessions</SelectItem>
                  {availableSessions.map((s) => (
                    <SelectItem key={s} value={s} className="text-xs">
                      Session {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={classFilter}
                onValueChange={(val) => {
                  setClassFilter(val);
                  setBatchFilter('all');
                }}
              >
                <SelectTrigger className={FILTER_TRIGGER_CLS}>
                  <SelectValue placeholder="CLASS">
                    {classFilter === 'all'
                      ? 'CLASS'
                      : availableClasses.find((c) => c.id === classFilter)?.name.toUpperCase() || 'CLASS'}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all" className="text-xs font-semibold">All Classes</SelectItem>
                  {availableClasses.map((c) => (
                    <SelectItem key={c.id} value={c.id} className="text-xs">
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={batchFilter} onValueChange={setBatchFilter}>
                <SelectTrigger className={FILTER_TRIGGER_CLS}>
                  <SelectValue placeholder="BATCH">
                    {batchFilter === 'all'
                      ? 'BATCH'
                      : availableBatches.find((b) => b.id === batchFilter)?.name.toUpperCase() || 'BATCH'}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all" className="text-xs font-semibold">All Batches</SelectItem>
                  {availableBatches.map((b) => (
                    <SelectItem key={b.id} value={b.id} className="text-xs">
                      {b.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className={FILTER_TRIGGER_CLS}>
                  <SelectValue placeholder="STATUS">
                    {statusFilter === 'all'
                      ? 'STATUS'
                      : statusFilter === 'active'
                        ? 'ACTIVE'
                        : 'PAUSED'}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all" className="text-xs font-semibold">All Status</SelectItem>
                  <SelectItem value="active" className="text-xs">Active Only</SelectItem>
                  <SelectItem value="disabled" className="text-xs">Paused Only</SelectItem>
                </SelectContent>
              </Select>

              {/* Expanding Round Search Input */}
              <div className="relative flex items-center justify-end">
                <div
                  onClick={() => {
                    if (!isSearchOpen && !studentSearch) {
                      setIsSearchOpen(true);
                      setTimeout(() => searchInputRef.current?.focus(), 150);
                    }
                  }}
                  className={`flex items-center rounded-full transition-all duration-300 ease-in-out border ${
                    isSearchOpen || studentSearch
                      ? 'w-48 sm:w-60 h-7 bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 shadow-xs px-2.5'
                      : 'w-7 h-7 bg-slate-100/90 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 border-transparent justify-center cursor-pointer'
                  }`}
                >
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!isSearchOpen && !studentSearch) {
                        setIsSearchOpen(true);
                        setTimeout(() => searchInputRef.current?.focus(), 150);
                      } else if (isSearchOpen && !studentSearch) {
                        setIsSearchOpen(false);
                      }
                    }}
                    className={`shrink-0 flex items-center justify-center text-slate-500 hover:text-slate-800 dark:text-slate-400 transition-colors cursor-pointer ${
                      isSearchOpen || studentSearch ? 'w-4 h-4' : 'w-7 h-7 rounded-full'
                    }`}
                    title="Search students"
                  >
                    <Search className="w-3.5 h-3.5" />
                  </button>
                  <input
                    ref={searchInputRef}
                    type="text"
                    placeholder="Search name, roll..."
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    onFocus={() => setIsSearchOpen(true)}
                    onBlur={() => {
                      if (!studentSearch.trim()) setIsSearchOpen(false);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        setStudentSearch('');
                        setIsSearchOpen(false);
                      }
                    }}
                    className={`text-xs bg-transparent border-none outline-none focus:outline-none focus:ring-0 text-slate-800 dark:text-white placeholder:text-slate-400 transition-all duration-300 ${
                      isSearchOpen || studentSearch ? 'w-full ml-1.5 opacity-100' : 'w-0 ml-0 opacity-0 pointer-events-none'
                    }`}
                  />
                  {(isSearchOpen || studentSearch) && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setStudentSearch('');
                        setIsSearchOpen(false);
                      }}
                      className="shrink-0 p-0.5 ml-1 rounded-full hover:bg-slate-200 text-slate-400 hover:text-slate-600 cursor-pointer"
                      title="Clear search"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50/80 dark:bg-slate-900/60 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[10.5px] border-b border-slate-200/70 dark:border-slate-800/80">
                <tr>
                  <th className="py-2.5 sm:py-3 px-3.5 pl-5 whitespace-nowrap w-[260px] min-w-[260px]">
                    STUDENT NAME &amp; DETAILS
                  </th>
                  <th className="py-2.5 sm:py-3 px-3.5 whitespace-nowrap w-[220px] min-w-[220px]">
                    CLASS/BATCH
                  </th>
                  <th className="py-2.5 sm:py-3 px-3.5 whitespace-nowrap w-[150px] min-w-[150px]">
                    CONTACT
                  </th>
                  <th className="py-2.5 sm:py-3 px-3.5 text-right whitespace-nowrap min-w-[150px]">
                    MONTHLY FEE
                  </th>
                  <th className="py-2.5 sm:py-3 px-3.5 text-center whitespace-nowrap w-[110px] min-w-[100px]">
                    STATUS
                  </th>
                  <th className="py-2.5 sm:py-3 px-3.5 text-right pr-5 whitespace-nowrap min-w-[125px]">
                    ACTIONS
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400">
                      <Users className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-700 mb-2" />
                      <p className="font-semibold text-xs text-slate-600 dark:text-slate-300">
                        {classFilter !== 'all' ||
                        batchFilter !== 'all' ||
                        statusFilter !== 'all' ||
                        studentSearch.trim()
                          ? 'No matching students'
                          : 'No students enrolled yet'}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {mode === 'fees'
                          ? 'Admit students in Admission Portals → Complete Admission to view fee statements here.'
                          : 'Admit students in Complete Admission to manage them here.'}
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((stu) => {
                    const sStatus = getSandboxStudentStatusForMonth(stu, selectedMonth);
                    const ledgerEntry = state.feeLedgers.find(
                      (l) => l.studentUniqueId === stu.studentUniqueId && l.month === selectedMonth
                    );
                    const dueDateStr =
                      ledgerEntry?.dueDate ||
                      `${selectedMonth}-${String(stu.dueDayOfMonth || 10).padStart(2, '0')}`;
                    const isOver =
                      sStatus !== 'disabled' &&
                      ledgerEntry &&
                      ledgerEntry.balanceAmount > 0 &&
                      (ledgerEntry.status === 'OVERDUE' || getOverdueDays(dueDateStr) > 0);
                    const overdueDays = isOver ? getOverdueDays(dueDateStr) : 0;
                    const breakdown = computeSandboxMonthlyBreakdown(stu, selectedMonth);
                    const activeAddl = getActiveSandboxAdditionalSubjectsForMonth(stu, selectedMonth);
                    const isYearly = stu.feeType === 'yearly_package';

                    return (
                      <tr
                        key={stu.studentUniqueId}
                        className={`transition-colors duration-150 ${
                          isOver
                            ? 'bg-rose-50/15 hover:bg-rose-50/30 dark:bg-rose-950/10'
                            : isYearly
                              ? 'bg-[#FFFBEB] hover:bg-[#FEF3C7]/45'
                              : 'bg-white hover:bg-slate-50/60 dark:bg-slate-900 dark:hover:bg-slate-800/40'
                        }`}
                      >
                        {/* 1. STUDENT NAME & DETAILS */}
                        <td className="py-3 px-3.5 pl-5 whitespace-nowrap align-middle">
                          <div className="font-semibold text-slate-900 dark:text-white text-[13.5px] sm:text-[14px] flex items-center gap-1.5 whitespace-nowrap tracking-tight leading-none h-[18px]">
                            <span>{stu.studentName}</span>
                            {isYearly && (
                              <span
                                title="Yearly Package Student"
                                className="w-2 h-2 rounded-full bg-violet-600 shrink-0"
                              />
                            )}
                          </div>
                          <div className="text-[11.5px] text-slate-500 dark:text-slate-400 font-normal whitespace-nowrap mt-1 leading-none h-[16px] flex items-center">
                            Father :{' '}
                            <span className="font-medium text-slate-700 dark:text-slate-300 capitalize ml-1">
                              {stu.fatherName || '—'}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-400 dark:text-slate-500 font-normal whitespace-nowrap mt-1 leading-none h-[16px] flex items-center">
                            Admission No. :{' '}
                            <span className="font-mono font-medium text-slate-600 dark:text-slate-400 ml-1">
                              {stu.studentUniqueId}
                            </span>
                          </div>
                        </td>

                        {/* 2. CLASS / BATCH */}
                        <td className="py-3 px-3.5 whitespace-nowrap align-middle">
                          <div className="flex items-center gap-1 font-medium text-slate-700 dark:text-slate-200 text-[13px] whitespace-nowrap tracking-tight leading-none h-[18px]">
                            <span>{stu.className}</span>
                            {stu.batchName && (
                              <>
                                <span className="inline-block w-px h-3 bg-slate-200 dark:bg-slate-700 mx-1.5 shrink-0" />
                                <span>{stu.batchName}</span>
                              </>
                            )}
                            {mode === 'admission' && (
                              <>
                                <span className="inline-block w-px h-3 bg-slate-200 dark:bg-slate-700 mx-1.5 shrink-0" />
                                <span className="text-slate-400 font-normal text-[12px]">
                                  {getCleanBranchName(stu.branchId, stu.branchName)}
                                </span>
                              </>
                            )}
                          </div>
                          <div className="text-[11.5px] text-slate-400 dark:text-slate-500 font-normal whitespace-nowrap mt-1 leading-none h-[16px] flex items-center">
                            <span className="inline-block w-[64px] shrink-0">Join Date :</span>
                            <span className="font-mono font-medium text-slate-600 dark:text-slate-400 tabular-nums w-[74px] shrink-0">
                              {formatAdmDate(stu.joiningDate)}
                            </span>
                          </div>
                          {sStatus === 'disabled' ? (
                            <div className="text-[11.5px] font-normal whitespace-nowrap mt-1 leading-none h-[16px] flex items-center text-amber-600">
                              <span className="inline-block w-[64px] shrink-0">Due Date :</span>
                              <span className="font-medium tabular-nums">— (Paused)</span>
                            </div>
                          ) : (
                            <div
                              className={`text-[11.5px] font-normal whitespace-nowrap mt-1 leading-none h-[16px] flex items-center ${
                                isOver ? 'text-rose-600' : 'text-slate-400 dark:text-slate-500'
                              }`}
                            >
                              <span className="inline-block w-[64px] shrink-0">Due Date :</span>
                              <span
                                className={`font-mono font-medium tabular-nums w-[74px] shrink-0 ${
                                  isOver ? 'text-rose-600' : 'text-slate-600 dark:text-slate-400'
                                }`}
                              >
                                {formatAdmDate(dueDateStr)}
                              </span>
                              {isOver && overdueDays > 0 && (
                                <span className="inline-flex flex-col items-start justify-center leading-none text-rose-600 shrink-0 ml-2">
                                  <span className="flex items-baseline gap-0.5 leading-none">
                                    <span className="font-bold text-[10.5px] tabular-nums leading-none">
                                      {overdueDays}
                                    </span>
                                    <span className="text-[8px] font-medium leading-none">
                                      {overdueDays === 1 ? 'day' : 'days'}
                                    </span>
                                  </span>
                                  <span className="text-[8px] font-semibold leading-none mt-0.5">
                                    Overdue
                                  </span>
                                </span>
                              )}
                            </div>
                          )}
                        </td>

                        {/* 3. CONTACT */}
                        <td className="py-3 px-3.5 whitespace-nowrap align-middle">
                          <div className="font-medium text-slate-700 dark:text-slate-300 text-[13px] font-mono tabular-nums whitespace-nowrap tracking-tight leading-none h-[18px] flex items-center">
                            {stu.fatherPhone || stu.phone || '—'}
                          </div>
                          {stu.phone && stu.phone !== stu.fatherPhone && (
                            <div className="text-[11px] text-slate-400 dark:text-slate-500 font-mono tabular-nums whitespace-nowrap mt-1 leading-none h-[16px] flex items-center">
                              {stu.phone}
                            </div>
                          )}
                          {stu.bloodGroup && (
                            <div className="text-[10.5px] text-slate-400 dark:text-slate-500 font-medium whitespace-nowrap mt-1 leading-none h-[16px] flex items-center">
                              Blood Group : <span className="font-semibold text-rose-600 ml-1">{stu.bloodGroup}</span>
                            </div>
                          )}
                        </td>

                        {/* 4. MONTHLY FEE + SCHOLARSHIP + ADDITIONAL SUBJECTS */}
                        <td className="py-3 px-3.5 text-right whitespace-nowrap align-middle">
                          <div className="font-medium text-slate-900 dark:text-white text-[13.5px] font-mono tabular-nums tracking-tight whitespace-nowrap leading-none h-[18px] flex items-center justify-end">
                            <span>₹{breakdown.netPayable.toLocaleString('en-IN')}</span>
                            <span className="text-[10.5px] text-slate-400 font-normal ml-0.5">/mo</span>
                          </div>
                          {breakdown.discountAmount > 0 && (
                            <div className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 mt-1 tabular-nums whitespace-nowrap leading-none h-[16px] flex items-center justify-end">
                              {breakdown.discountPercent}% Scholarship (-₹
                              {breakdown.discountAmount.toLocaleString('en-IN')})
                            </div>
                          )}
                          {activeAddl.length > 0 && (
                            <div
                              className="text-[11px] font-medium text-violet-600 dark:text-violet-400 mt-1 cursor-help tabular-nums whitespace-nowrap leading-none h-[16px] flex items-center justify-end"
                              title={`Additional Subjects: ${activeAddl
                                .map((s) => `${s.name} (+₹${s.fee})`)
                                .join(', ')}`}
                            >
                              +{activeAddl.length} Addl Subj (+₹
                              {breakdown.addlFee.toLocaleString('en-IN')})
                            </div>
                          )}
                        </td>

                        {/* 5. STATUS */}
                        <td className="py-3 px-3.5 text-center whitespace-nowrap align-middle">
                          <span
                            className={`h-[28px] min-w-[78px] px-2.5 inline-flex items-center justify-center text-[11px] font-semibold tracking-wider rounded-md whitespace-nowrap uppercase ${
                              sStatus === 'active'
                                ? 'bg-emerald-50/80 text-emerald-700 border border-emerald-200/70'
                                : 'bg-amber-50/80 text-amber-700 border border-amber-200/70'
                            }`}
                          >
                            {sStatus === 'active' ? 'ACTIVE' : 'DISABLED'}
                          </span>
                        </td>

                        {/* 6. ACTIONS */}
                        <td className="py-3 px-3.5 text-right pr-5 whitespace-nowrap align-middle">
                          <div className="flex items-center justify-end gap-1.5">
                            {mode === 'admission' ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => setIdCardStudentId(stu.studentUniqueId)}
                                  className="h-[28px] w-[28px] rounded-md border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-900 text-slate-500 hover:text-[#2864E8] hover:border-blue-300 hover:bg-blue-50/40 flex items-center justify-center cursor-pointer transition-colors shrink-0"
                                  title="View / Download Student ID Card"
                                >
                                  <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth={2}
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="w-3.5 h-3.5"
                                    aria-hidden="true"
                                  >
                                    <rect x="5" y="2" width="14" height="20" rx="2.5" />
                                    <circle cx="12" cy="8.5" r="2.2" />
                                    <path d="M8.5 15h7" />
                                    <path d="M10 18.2h4" />
                                  </svg>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => openEditModal(stu)}
                                  className="h-[28px] w-[28px] rounded-md border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-900 text-slate-500 hover:text-[#2864E8] hover:border-blue-300 hover:bg-blue-50/40 flex items-center justify-center cursor-pointer transition-colors shrink-0"
                                  title="Edit Complete Student Profile (A–Z)"
                                >
                                  <Edit className="w-3.5 h-3.5" />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedProfileId(stu.studentUniqueId);
                                    setProfileInspectorTab('subjects');
                                  }}
                                  className="h-[28px] min-w-[78px] px-2.5 inline-flex items-center justify-center gap-1.5 text-[11px] font-semibold tracking-wider rounded-md border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:text-[#2864E8] hover:border-[#2864E8]/50 hover:bg-blue-50/40 transition-colors cursor-pointer uppercase"
                                  title="View Full Student Profile & History"
                                >
                                  <span>VIEW</span>
                                  <Eye className="w-3.5 h-3.5 shrink-0" />
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setStatementStudentId(stu.studentUniqueId)}
                                className="h-[28px] px-2.5 inline-flex items-center justify-center gap-1.5 text-[11px] font-semibold tracking-wider rounded-md border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:text-[#2864E8] hover:border-[#2864E8]/50 hover:bg-blue-50/40 transition-colors cursor-pointer uppercase shrink-0"
                                title="Full Fee Statement"
                              >
                                <FileSpreadsheet className="w-3.5 h-3.5 shrink-0" />
                                <span>FEE VIEW</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {mode === 'admission' && (
        <>
          {/* MODAL 1: VIEW COMPLETE A-TO-Z STUDENT PROFILE & ALL HISTORY */}
          <Dialog
            open={Boolean(selectedProfile)}
            onOpenChange={(open) => {
              if (!open) {
                setSelectedProfileId(null);
                setProfileInspectorTab('subjects');
              }
            }}
          >
        <DialogContent className={STUDENT_WIDE_MODAL_DIALOG_CLS}>
          {selectedProfile &&
            (() => {
              const pStatus = getSandboxStudentStatusForMonth(selectedProfile, selectedMonth);
              const isPaused = pStatus === 'disabled';
              const ledgerEntry = state.feeLedgers.find(
                (l) => l.studentUniqueId === selectedProfile.studentUniqueId && l.month === selectedMonth
              );
              const effectiveDueDate =
                ledgerEntry?.dueDate ||
                `${selectedMonth}-${String(selectedProfile.dueDayOfMonth || 10).padStart(2, '0')}`;
              const oDays = getOverdueDays(effectiveDueDate);
              const isOver = !isPaused && oDays > 0 && (!ledgerEntry || ledgerEntry.balanceAmount > 0);
              const breakdown = computeSandboxMonthlyBreakdown(selectedProfile, selectedMonth);
              const activeAddl = getActiveSandboxAdditionalSubjectsForMonth(
                selectedProfile,
                selectedMonth
              );
              const branchName = getCleanBranchName(
                selectedProfile.branchId,
                selectedProfile.branchName
              );
              const batchObj = state.batches.find((b) => b.id === selectedProfile.batchId);
              const scheduleRows = mergeSubjectTeacherRows(
                selectedProfile.subjects || [],
                selectedProfile.subjectTeachers,
                batchObj?.subjectTeachers,
                selectedProfile.classTimeLabel || batchObj?.classTime || ''
              );

              const studentLedgers = state.feeLedgers
                .filter((l) => l.studentUniqueId === selectedProfile.studentUniqueId)
                .sort((a, b) => a.month.localeCompare(b.month));
              const studentPayments = state.feePayments
                .filter((p) => p.studentUniqueId === selectedProfile.studentUniqueId)
                .sort((a, b) => b.paymentDate.localeCompare(a.paymentDate));
              const totalPaidAll = studentLedgers.reduce((s, l) => s + l.paidAmount, 0);
              const totalBalanceAll = studentLedgers.reduce((s, l) => s + l.balanceAmount, 0);
              const nextUnpaid = studentLedgers.find((l) => l.balanceAmount > 0);

              const studentAttendance = state.attendanceLogs
                .filter((a) => a.studentUniqueId === selectedProfile.studentUniqueId)
                .sort((a, b) => b.date.localeCompare(a.date));
              const attPresent = studentAttendance.filter((a) => a.status === 'Present').length;
              const attLate = studentAttendance.filter((a) => a.status === 'Late').length;
              const attAbsent = studentAttendance.filter(
                (a) => a.status === 'Absent' || a.status === 'Leave'
              ).length;
              const attRate =
                studentAttendance.length > 0
                  ? Math.round(((attPresent + attLate) / studentAttendance.length) * 100)
                  : 0;

              const totalHistoryCount =
                1 +
                (selectedProfile.transferHistory?.length || 0) +
                (selectedProfile.statusHistory?.length || 0);

              return (
                <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
                  <DialogHeader className="pb-2.5 border-b border-slate-100 dark:border-slate-800/80 shrink-0">
                    <div>
                      <div className="flex items-center justify-between pr-8 gap-2">
                        <DialogTitle className="text-[16px] sm:text-[17px] font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2 leading-snug">
                          {selectedProfile.photoDataUrl && (
                            <img
                              src={selectedProfile.photoDataUrl}
                              alt={selectedProfile.studentName}
                              className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0"
                            />
                          )}
                          <span>{selectedProfile.studentName}</span>
                          {isPaused ? (
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 shrink-0">
                              PAUSED
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                              ACTIVE
                            </span>
                          )}
                        </DialogTitle>
                      </div>

                      <div className="text-[11px] text-slate-500 font-mono mt-1.5 flex items-center flex-wrap gap-x-2 gap-y-1">
                        <span className="inline-flex items-center gap-1 whitespace-nowrap">
                          <span className="text-[10px] uppercase tracking-wider text-slate-400">ID:</span>
                          <span className="font-semibold text-[#2864E8]">
                            {selectedProfile.studentUniqueId}
                          </span>
                        </span>
                        <span className="text-slate-300">•</span>
                        <span className="inline-flex items-center gap-1 whitespace-nowrap">
                          <span className="text-[10px] uppercase tracking-wider text-slate-400">JOIN:</span>
                          <span className="font-medium text-slate-700 tabular-nums">
                            {formatAdmDate(selectedProfile.joiningDate)}
                          </span>
                        </span>
                        <span className="text-slate-300">•</span>
                        <span className="inline-flex items-center gap-1 whitespace-nowrap">
                          <span className="text-[10px] uppercase tracking-wider text-slate-400">VALID:</span>
                          <span className="font-medium text-emerald-700 tabular-nums">
                            {formatAdmDate(selectedProfile.validTillDate)}
                          </span>
                        </span>
                        <span className="text-slate-300">•</span>
                        {isPaused ? (
                          <span className="inline-flex items-center gap-1 whitespace-nowrap">
                            <span className="text-[10px] uppercase tracking-wider text-amber-500">DUE:</span>
                            <span className="font-medium text-amber-700">— (Paused)</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 whitespace-nowrap">
                            <span
                              className={`text-[10px] uppercase tracking-wider ${
                                isOver ? 'text-rose-600' : 'text-slate-400'
                              }`}
                            >
                              DUE:
                            </span>
                            <span
                              className={`font-medium tabular-nums ${
                                isOver ? 'text-rose-600' : 'text-slate-700'
                              }`}
                            >
                              {formatAdmDate(effectiveDueDate)}
                            </span>
                            {isOver && (
                              <span className="ml-1 text-[10px] font-bold text-rose-600">
                                ({oDays}d overdue)
                              </span>
                            )}
                          </span>
                        )}
                        <span className="text-slate-300">•</span>
                        <span className="inline-flex items-center gap-1 whitespace-nowrap">
                          <span className="text-[10px] uppercase tracking-wider text-slate-400">SESSION:</span>
                          <span className="font-medium text-slate-700">
                            {selectedProfile.session || '2026-27'}
                          </span>
                        </span>
                      </div>
                    </div>
                  </DialogHeader>

                  <div className="flex-1 overflow-y-auto pr-1 pb-1 space-y-3 pt-2.5">
                    {/* Linked Summary Strip (Course & Timing + Linked Fee Ledger + Linked Attendance) */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                      <div className="p-2.5 rounded-xl bg-slate-50/70 border border-slate-200/70 space-y-0.5">
                        <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
                          Course &amp; Timing
                        </span>
                        <div className="font-semibold text-slate-900 truncate">
                          {selectedProfile.className}
                          {selectedProfile.classDivision ? ` (${selectedProfile.classDivision})` : ''} •{' '}
                          {selectedProfile.batchName}
                        </div>
                        <div className="text-[11px] text-slate-500 flex items-center justify-between gap-1">
                          <span>{branchName}</span>
                          <span className="font-mono text-[#2864E8] font-medium">
                            {selectedProfile.classTimeLabel || '—'}
                          </span>
                        </div>
                        <div className="text-[10.5px] text-slate-400 truncate">
                          {selectedProfile.durationLabel || `${selectedProfile.durationMonths || 12} Months`}
                        </div>
                      </div>

                      <div className="p-2.5 rounded-xl bg-white border border-slate-200/80 space-y-0.5">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                            Linked Fee Status
                          </span>
                          <Link
                            href={`/test-fees?studentId=${encodeURIComponent(selectedProfile.studentUniqueId)}`}
                            className="text-[10.5px] font-semibold text-[#2864E8] hover:underline"
                          >
                            Open Ledger →
                          </Link>
                        </div>
                        <div
                          className={`text-[14px] font-bold font-mono tabular-nums ${
                            totalBalanceAll > 0 ? 'text-rose-600' : 'text-emerald-600'
                          }`}
                        >
                          {totalBalanceAll > 0
                            ? `₹${totalBalanceAll.toLocaleString('en-IN')} Due`
                            : 'All Cleared'}
                        </div>
                        <div className="text-[11px] text-slate-500 tabular-nums">
                          Paid: ₹{totalPaidAll.toLocaleString('en-IN')} •{' '}
                          {nextUnpaid ? `Next: ${formatAdmDate(nextUnpaid.dueDate)}` : 'No Pending'}
                        </div>
                      </div>

                      <div className="p-2.5 rounded-xl bg-white border border-slate-200/80 space-y-0.5">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                            Linked Attendance
                          </span>
                          <Link
                            href={`/test-attendance?class=${encodeURIComponent(selectedProfile.className)}`}
                            className="text-[10.5px] font-semibold text-[#2864E8] hover:underline"
                          >
                            Open Sheet →
                          </Link>
                        </div>
                        <div className="text-[14px] font-bold font-mono text-emerald-700 tabular-nums">
                          {studentAttendance.length > 0 ? `${attRate}% Rate` : 'No Logs Yet'}
                        </div>
                        <div className="text-[11px] text-slate-500 tabular-nums">
                          Present: {attPresent} • Late: {attLate} • Absent: {attAbsent}
                        </div>
                      </div>
                    </div>

                    {/* Complete Personal, Family, Contact & Academic Fields */}
                    <div className="py-2 border-y border-slate-100 dark:border-slate-800/80 space-y-2 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-4 gap-y-1.5">
                        <div>
                          <span className={STUDENT_MODAL_LABEL_CLS}>Father / Guardian Name</span>
                          <div className="text-[12.5px] font-medium text-slate-700 dark:text-slate-200 mt-0.5 truncate">
                            {selectedProfile.fatherName || '—'}
                            {selectedProfile.fatherOccupation ? (
                              <span className="text-[11px] font-normal text-slate-400 ml-1">
                                ({selectedProfile.fatherOccupation})
                              </span>
                            ) : null}
                          </div>
                        </div>
                        <div>
                          <span className={STUDENT_MODAL_LABEL_CLS}>Mother Name</span>
                          <div className="text-[12.5px] font-medium text-slate-700 dark:text-slate-200 mt-0.5 truncate">
                            {selectedProfile.motherName || '—'}
                            {selectedProfile.motherOccupation ? (
                              <span className="text-[11px] font-normal text-slate-400 ml-1">
                                ({selectedProfile.motherOccupation})
                              </span>
                            ) : null}
                          </div>
                        </div>
                        <div>
                          <span className={STUDENT_MODAL_LABEL_CLS}>Date of Birth &amp; Gender</span>
                          <div className="text-[12px] font-medium text-slate-700 dark:text-slate-200 mt-0.5 tabular-nums">
                            {formatAdmDate(selectedProfile.dob)} • {selectedProfile.gender || '—'}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-4 gap-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800/60">
                        <div>
                          <span className={STUDENT_MODAL_LABEL_CLS}>Student Mobile</span>
                          <div className="text-[12px] font-medium text-slate-700 dark:text-slate-200 font-mono tabular-nums mt-0.5">
                            {selectedProfile.phone || '—'}
                          </div>
                        </div>
                        <div>
                          <span className={STUDENT_MODAL_LABEL_CLS}>Father Mobile</span>
                          <div className="text-[12px] font-medium text-slate-700 dark:text-slate-200 font-mono tabular-nums mt-0.5">
                            {selectedProfile.fatherPhone || '—'}
                          </div>
                        </div>
                        <div>
                          <span className={STUDENT_MODAL_LABEL_CLS}>Mother / Emergency Mobile</span>
                          <div className="text-[12px] font-medium text-slate-700 dark:text-slate-200 font-mono tabular-nums mt-0.5">
                            {selectedProfile.motherPhone || '—'}
                            {selectedProfile.emergencyContact ? ` • ${selectedProfile.emergencyContact}` : ''}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-4 gap-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800/60">
                        <div>
                          <span className={STUDENT_MODAL_LABEL_CLS}>Session &amp; Classroom Mode</span>
                          <div className="text-[12px] font-medium text-slate-700 dark:text-slate-200 mt-0.5 truncate">
                            {selectedProfile.admissionSession || selectedProfile.session || '2026-27'} •{' '}
                            {selectedProfile.mode || 'Offline'}
                          </div>
                        </div>
                        <div>
                          <span className={STUDENT_MODAL_LABEL_CLS}>Board &amp; Medium</span>
                          <div className="text-[12px] font-medium text-slate-700 dark:text-slate-200 mt-0.5 truncate">
                            {selectedProfile.board || '—'} • {selectedProfile.medium || '—'}
                          </div>
                        </div>
                        <div>
                          <span className={STUDENT_MODAL_LABEL_CLS}>Blood Group &amp; Admitted On</span>
                          <div className="text-[12px] font-medium text-slate-700 mt-0.5">
                            <span className="font-semibold text-rose-600">
                              {selectedProfile.bloodGroup || 'O+'}
                            </span>{' '}
                            <span className="text-slate-400">
                              • {formatAdmDate(selectedProfile.createdAt)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-4 gap-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800/60">
                        <div>
                          <span className={STUDENT_MODAL_LABEL_CLS}>Aadhar / APAAR ID</span>
                          <div className="text-[12px] font-medium text-slate-700 dark:text-slate-200 font-mono tabular-nums mt-0.5 truncate">
                            {selectedProfile.aadharNumber || '—'}
                            {selectedProfile.apaarId ? ` • ${selectedProfile.apaarId}` : ''}
                          </div>
                        </div>
                        <div>
                          <span className={STUDENT_MODAL_LABEL_CLS}>Email Address</span>
                          <div className="text-[12px] font-medium text-slate-700 dark:text-slate-200 mt-0.5 truncate">
                            {selectedProfile.email || '—'}
                          </div>
                        </div>
                        <div>
                          <span className={STUDENT_MODAL_LABEL_CLS}>Previous School &amp; Marks</span>
                          <div className="text-[12px] font-medium text-slate-700 dark:text-slate-200 mt-0.5 truncate">
                            {selectedProfile.previousSchool || '—'}
                            {selectedProfile.previousPercentage ? ` (${selectedProfile.previousPercentage})` : ''}
                            {selectedProfile.scholarshipTest === 'Yes' ? ' • Scholarship' : ''}
                          </div>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800/60">
                        <span className={STUDENT_MODAL_LABEL_CLS}>Residential Address</span>
                        <div className="text-[12px] font-medium text-slate-700 dark:text-slate-200 mt-0.5 leading-snug">
                          {[
                            selectedProfile.address,
                            selectedProfile.city,
                            selectedProfile.stateName,
                            selectedProfile.pincode ? `- ${selectedProfile.pincode}` : '',
                          ]
                            .filter(Boolean)
                            .join(', ') || '—'}
                        </div>
                      </div>
                    </div>

                    {/* Fee Breakdown Card */}
                    <div className="p-3 rounded-xl bg-slate-50/50 dark:bg-slate-900/30 border border-slate-100 dark:border-slate-800/80 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                          FEE BREAKDOWN
                        </span>
                        <span className="text-[10px] font-medium text-slate-400 tracking-wider uppercase">
                          {selectedProfile.feeType === 'yearly_package' ? 'YEARLY PACKAGE' : 'MONTHLY FEE'} (Due{' '}
                          {selectedProfile.dueDayOfMonth || 10}th)
                        </span>
                      </div>
                      <div className="space-y-1 pt-0.5 text-xs">
                        <div className="flex justify-between items-center text-slate-500">
                          <span className="font-normal text-[12px]">Standard Fee:</span>
                          <span className="font-medium text-slate-700 dark:text-slate-200 font-mono tabular-nums">
                            ₹{breakdown.baseFee.toLocaleString('en-IN')}/mo
                          </span>
                        </div>
                        <div className="flex justify-between items-center text-slate-500">
                          <span className="font-normal text-[12px]">Scholarship:</span>
                          <span className="font-medium text-emerald-600 font-mono tabular-nums">
                            {breakdown.discountPercent}% (-₹
                            {breakdown.discountAmount.toLocaleString('en-IN')})
                          </span>
                        </div>
                        {activeAddl.length > 0 && (
                          <div className="flex justify-between items-center text-slate-500">
                            <span className="flex items-center gap-1.5">
                              <span className="font-normal text-[12px]">Additional Subjects:</span>
                              <span className="text-[9.5px] text-violet-600 font-medium bg-violet-50 border border-violet-200/60 px-1.5 rounded">
                                {activeAddl.length} subj
                              </span>
                            </span>
                            <span className="font-medium text-violet-600 font-mono tabular-nums">
                              +₹{breakdown.addlFee.toLocaleString('en-IN')}/mo
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="flex justify-between items-baseline pt-1.5 border-t border-slate-100 dark:border-slate-800">
                        <span className="font-semibold text-slate-900 dark:text-white text-[12.5px]">
                          Net Payable Fee:
                        </span>
                        {isPaused ? (
                          <span className="text-amber-600 font-bold text-[13px] font-mono tabular-nums">
                            ₹0 (Paused for {effectiveMonthLabel})
                          </span>
                        ) : (
                          <span className="text-[#2864E8] font-bold text-[16px] font-mono tabular-nums">
                            ₹{breakdown.netPayable.toLocaleString('en-IN')}
                            <span className="text-[11px] font-normal text-slate-400 ml-0.5">/month</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* A-to-Z Tabbed Inspector: Subjects & Teachers | Fee History | Attendance | All History */}
                    <div className="rounded-xl border border-slate-200/80 overflow-hidden bg-white">
                      <div className="flex items-center gap-3 sm:gap-4 px-3.5 py-2 bg-slate-50/80 border-b border-slate-200/70 overflow-x-auto whitespace-nowrap">
                        {[
                          {
                            id: 'subjects' as const,
                            label: `SUBJECTS & TEACHERS (${scheduleRows.length})`,
                          },
                          {
                            id: 'fees' as const,
                            label: `FEE HISTORY (${studentPayments.length} PAID / ${studentLedgers.length})`,
                          },
                          {
                            id: 'attendance' as const,
                            label: `ATTENDANCE (${studentAttendance.length})`,
                          },
                          {
                            id: 'history' as const,
                            label: `ALL HISTORY (${totalHistoryCount})`,
                          },
                        ].map((tab) => (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setProfileInspectorTab(tab.id)}
                            className={`text-[10.5px] uppercase font-bold tracking-wider cursor-pointer bg-transparent border-0 p-0 pb-0.5 transition-colors ${
                              profileInspectorTab === tab.id
                                ? 'text-[#2864E8] border-b-2 border-[#2864E8]'
                                : 'text-slate-400 hover:text-slate-700'
                            }`}
                          >
                            {tab.label}
                          </button>
                        ))}
                      </div>

                      <div className="p-3 text-xs space-y-2.5">
                        {/* TAB 1: SUBJECTS, TEACHERS, TIME & DAYS + ADDITIONAL SUBJECTS */}
                        {profileInspectorTab === 'subjects' && (
                          <div className="space-y-2.5">
                            {scheduleRows.length > 0 ? (
                              <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse text-[12px]">
                                  <thead>
                                    <tr className="border-b border-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                      <th className="py-1.5 pr-2">Subject</th>
                                      <th className="py-1.5 px-2">Teacher</th>
                                      <th className="py-1.5 px-2">Time</th>
                                      <th className="py-1.5 pl-2 text-right">Days</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-100">
                                    {scheduleRows.map((row, idx) => (
                                      <tr key={`${row.subjectName}-${idx}`}>
                                        <td className="py-2 pr-2">
                                          <span className="inline-flex items-center px-2 py-0.5 rounded border border-slate-200 text-[11px] font-semibold text-slate-700">
                                            {row.subjectName}
                                          </span>
                                        </td>
                                        <td className="py-2 px-2">
                                          <span className="font-semibold text-slate-900">
                                            {row.teacherName || 'To Be Assigned'}
                                          </span>
                                          {row.teacherQualification && (
                                            <span className="ml-1 text-[10.5px] text-slate-400">
                                              ({row.teacherQualification})
                                            </span>
                                          )}
                                        </td>
                                        <td className="py-2 px-2 font-mono text-[11.5px] text-slate-600 whitespace-nowrap">
                                          {row.slotTime || selectedProfile.classTimeLabel || '—'}
                                        </td>
                                        <td className="py-2 pl-2 text-right whitespace-nowrap">
                                          <span className="inline-flex items-center justify-center min-w-[40px] h-[20px] px-1.5 rounded border border-blue-200/80 text-[#2864E8] text-[10px] font-bold uppercase">
                                            {row.scheduleDays ||
                                              (formatSandboxSlotTiming(
                                                row.slotTime,
                                                row.scheduleDays
                                              ).includes('TTS')
                                                ? 'TTS'
                                                : 'MWF')}
                                          </span>
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            ) : (
                              <p className="text-slate-400 italic text-[11.5px]">
                                No enrolled subjects mapped yet.
                              </p>
                            )}

                            {selectedProfile.additionalSubjects &&
                              selectedProfile.additionalSubjects.length > 0 && (
                                <div className="pt-2 border-t border-slate-100 space-y-1">
                                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                                    Additional Subjects History
                                  </span>
                                  <div className="flex flex-wrap gap-2">
                                    {selectedProfile.additionalSubjects.map((sub) => (
                                      <span
                                        key={sub.id}
                                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded border text-[11.5px] ${
                                          sub.status === 'removed'
                                            ? 'border-slate-200 bg-slate-50 text-slate-400 line-through'
                                            : 'border-violet-200 bg-violet-50/40 text-slate-800 font-medium'
                                        }`}
                                      >
                                        <span>{sub.name}</span>
                                        <span className="font-mono text-violet-600">+₹{sub.fee}/mo</span>
                                        <span className="text-[10px] text-slate-400">
                                          ({sub.addedMonth}
                                          {sub.removedMonth ? ` → removed ${sub.removedMonth}` : ''})
                                        </span>
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}
                          </div>
                        )}

                        {/* TAB 2: FEE PAYMENTS & LEDGER HISTORY */}
                        {profileInspectorTab === 'fees' && (
                          <div className="space-y-3">
                            {studentPayments.length > 0 && (
                              <div className="space-y-1">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                                  Payment Receipts ({studentPayments.length})
                                </span>
                                <div className="space-y-1">
                                  {studentPayments.map((pay) => (
                                    <div
                                      key={pay.id}
                                      className="px-2.5 py-1.5 rounded-lg bg-emerald-50/50 border border-emerald-200/60 flex items-center justify-between gap-2"
                                    >
                                      <div>
                                        <span className="font-mono font-bold text-emerald-800">
                                          {pay.receiptNo}
                                        </span>
                                        <span className="text-slate-600 ml-2">
                                          {pay.monthLabel} • {pay.mode}
                                        </span>
                                      </div>
                                      <div className="text-right font-mono">
                                        <span className="font-bold text-emerald-700">
                                          ₹{pay.amount.toLocaleString('en-IN')}
                                        </span>
                                        <span className="text-[10.5px] text-slate-400 ml-2">
                                          {formatAdmDate(pay.paymentDate)}
                                        </span>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            <div className="space-y-1">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                                Fee Cycles ({studentLedgers.length})
                              </span>
                              {studentLedgers.length > 0 ? (
                                <div className="overflow-x-auto">
                                  <table className="w-full text-left border-collapse text-[11.5px]">
                                    <thead>
                                      <tr className="border-b border-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                        <th className="py-1 pr-2">Month</th>
                                        <th className="py-1 px-2">Due Date</th>
                                        <th className="py-1 px-2 text-right">Net</th>
                                        <th className="py-1 px-2 text-right">Paid</th>
                                        <th className="py-1 px-2 text-right">Balance</th>
                                        <th className="py-1 pl-2 text-right">Status</th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                      {studentLedgers.map((l) => (
                                        <tr key={l.id}>
                                          <td className="py-1.5 pr-2 font-medium text-slate-800">
                                            {l.monthLabel}
                                          </td>
                                          <td className="py-1.5 px-2 font-mono text-slate-500">
                                            {formatAdmDate(l.dueDate)}
                                          </td>
                                          <td className="py-1.5 px-2 text-right font-mono">
                                            ₹{l.netPayable.toLocaleString('en-IN')}
                                          </td>
                                          <td className="py-1.5 px-2 text-right font-mono text-emerald-600">
                                            ₹{l.paidAmount.toLocaleString('en-IN')}
                                          </td>
                                          <td
                                            className={`py-1.5 px-2 text-right font-mono font-semibold ${
                                              l.balanceAmount > 0 ? 'text-rose-600' : 'text-emerald-600'
                                            }`}
                                          >
                                            ₹{l.balanceAmount.toLocaleString('en-IN')}
                                          </td>
                                          <td className="py-1.5 pl-2 text-right">
                                            <span className="text-[10px] font-bold uppercase text-slate-600">
                                              {l.status}
                                            </span>
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              ) : (
                                <p className="text-slate-400 italic text-[11.5px]">
                                  No fee cycles generated yet.
                                </p>
                              )}
                            </div>
                          </div>
                        )}

                        {/* TAB 3: ATTENDANCE LOGS */}
                        {profileInspectorTab === 'attendance' && (
                          <div>
                            {studentAttendance.length > 0 ? (
                              <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse text-[11.5px]">
                                  <thead>
                                    <tr className="border-b border-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                      <th className="py-1 pr-2">Date</th>
                                      <th className="py-1 px-2">Batch</th>
                                      <th className="py-1 px-2">In / Out</th>
                                      <th className="py-1 px-2">Remarks</th>
                                      <th className="py-1 pl-2 text-right">Status</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-100">
                                    {studentAttendance.map((att) => (
                                      <tr key={att.id}>
                                        <td className="py-1.5 pr-2 font-mono font-medium text-slate-800">
                                          {formatAdmDate(att.date)}
                                        </td>
                                        <td className="py-1.5 px-2 text-slate-600">
                                          {att.className} • {att.courseName}
                                        </td>
                                        <td className="py-1.5 px-2 font-mono text-slate-500">
                                          {att.inTime} – {att.outTime}
                                        </td>
                                        <td className="py-1.5 px-2 text-slate-500">
                                          {att.remarks || '—'}
                                        </td>
                                        <td className="py-1.5 pl-2 text-right">
                                          <span
                                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                                              att.status === 'Present'
                                                ? 'bg-emerald-50 text-emerald-700'
                                                : att.status === 'Late'
                                                  ? 'bg-amber-50 text-amber-700'
                                                  : 'bg-rose-50 text-rose-700'
                                            }`}
                                          >
                                            {att.status}
                                          </span>
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            ) : (
                              <p className="text-slate-400 italic text-[11.5px]">
                                No attendance logs recorded yet.
                              </p>
                            )}
                          </div>
                        )}

                        {/* TAB 4: ALL HISTORY (ADMISSION + TRANSFERS + STATUS CHANGES) */}
                        {profileInspectorTab === 'history' && (
                          <div className="space-y-2">
                            <div className="p-2 rounded-lg bg-slate-50 border border-slate-200/70 flex items-center justify-between gap-2">
                              <div>
                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                                  Admission Created
                                </span>
                                <span className="font-semibold text-slate-800">
                                  Enrolled in {selectedProfile.className} • {selectedProfile.batchName} ({branchName})
                                </span>
                              </div>
                              <span className="text-[10.5px] font-mono text-slate-500 shrink-0">
                                {formatAdmDate(selectedProfile.joiningDate)}
                              </span>
                            </div>

                            {selectedProfile.transferHistory &&
                              selectedProfile.transferHistory.map((tr) => {
                                const fromCls =
                                  state.classes.find((c) => c.id === tr.fromClassId)?.name || tr.fromClassId;
                                const toCls =
                                  state.classes.find((c) => c.id === tr.toClassId)?.name || tr.toClassId;
                                const fromB =
                                  state.batches.find((b) => b.id === tr.fromBatchId)?.name || tr.fromBatchId;
                                const toB =
                                  state.batches.find((b) => b.id === tr.toBatchId)?.name || tr.toBatchId;
                                return (
                                  <div
                                    key={tr.id}
                                    className="p-2 rounded-lg bg-blue-50/40 border border-blue-200/60 flex items-center justify-between gap-2"
                                  >
                                    <div>
                                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#2864E8] block">
                                        Class / Batch Transfer ({tr.effectiveMonth})
                                      </span>
                                      <span className="font-semibold text-slate-800">
                                        {fromCls} ({fromB}) → <span className="text-[#2864E8]">{toCls} ({toB})</span>
                                      </span>
                                      {tr.reason && (
                                        <span className="block text-[11px] text-slate-500">
                                          Reason: {tr.reason}
                                        </span>
                                      )}
                                    </div>
                                    <span className="text-[10.5px] text-slate-400 font-mono shrink-0">
                                      {formatAdmDate(tr.transferDate)}
                                    </span>
                                  </div>
                                );
                              })}

                            {selectedProfile.statusHistory &&
                              selectedProfile.statusHistory.map((st, idx) => (
                                <div
                                  key={`${st.month}-${st.updatedAt}-${idx}`}
                                  className="p-2 rounded-lg bg-amber-50/40 border border-amber-200/60 flex items-center justify-between gap-2"
                                >
                                  <div>
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 block">
                                      Status Updated ({st.month})
                                    </span>
                                    <span className="font-semibold text-slate-800 uppercase">
                                      {st.status === 'disabled' ? 'PAUSED / DISABLED' : 'ACTIVE / ENABLED'}
                                    </span>
                                  </div>
                                  <span className="text-[10.5px] text-slate-400 font-mono shrink-0">
                                    {formatAdmDate(st.updatedAt)}
                                  </span>
                                </div>
                              ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Bottom Action Bar (ID Card + Pause/Resume + Delete + Transfer + Edit A-Z) */}
                  <div className="pt-2.5 mt-1 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setIdCardStudentId(selectedProfile.studentUniqueId)}
                      className="h-8 px-2.5 rounded-lg border border-slate-200 text-slate-600 hover:text-[#2864E8] hover:border-blue-300 hover:bg-blue-50/40 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                      title="View / Download Student ID Card"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="w-3.5 h-3.5"
                        aria-hidden="true"
                      >
                        <rect x="5" y="2" width="14" height="20" rx="2.5" />
                        <circle cx="12" cy="8.5" r="2.2" />
                        <path d="M8.5 15h7" />
                        <path d="M10 18.2h4" />
                      </svg>
                      <span>ID Card</span>
                    </button>

                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        title={isPaused ? 'Re-activate Student' : 'Pause / Disable Student'}
                        onClick={() => {
                          const nextStatus = isPaused ? 'active' : 'disabled';
                          toggleSandboxStudentStatus(
                            selectedProfile.studentUniqueId,
                            nextStatus,
                            selectedMonth
                          );
                          toast({
                            title: nextStatus === 'disabled' ? 'Student Paused' : 'Student Re-activated',
                            description: `${selectedProfile.studentName} status updated for ${effectiveMonthLabel}.`,
                          });
                        }}
                        className={`h-8 w-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                          isPaused
                            ? 'text-amber-600 bg-amber-50 border border-amber-200 hover:text-emerald-600'
                            : 'text-slate-400 hover:text-amber-500 hover:bg-amber-50/60'
                        }`}
                      >
                        {isPaused ? <Power className="w-4 h-4" /> : <PowerOff className="w-4 h-4" />}
                      </button>

                      <button
                        type="button"
                        title="Delete Student"
                        onClick={() => setDeleteTargetStudent(selectedProfile)}
                        className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-rose-50/60 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        title="Transfer Student Class / Batch"
                        onClick={() => openTransferDialog(selectedProfile)}
                        className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-[#2864E8] hover:bg-blue-50/60 transition-colors cursor-pointer"
                      >
                        <ArrowRightLeft className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        title="Edit Student Details (A–Z)"
                        onClick={() => openEditModal(selectedProfile)}
                        className="h-8 px-2.5 rounded-lg bg-[#2864E8] hover:bg-[#1E4ED8] text-white inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider transition-colors cursor-pointer ml-1"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span>Edit A–Z</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()}
        </DialogContent>
      </Dialog>

      {/* MODAL 2: ENROLL NEW STUDENT (+ STUDENT) */}
      <Dialog open={isEnrollOpen} onOpenChange={setIsEnrollOpen}>
        <DialogContent onOpenAutoFocus={(e) => e.preventDefault()} className={STUDENT_MODAL_DIALOG_CLS}>
          <form onSubmit={handleEnrollSubmit} className="flex flex-col flex-1 min-h-0 overflow-hidden text-left">
            <DialogHeader className="pb-2.5 border-b border-slate-100 dark:border-slate-800/80 shrink-0">
              <div>
                <DialogTitle className="text-[16px] sm:text-[17px] font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5 leading-snug pr-8">
                  <input
                    type="text"
                    placeholder="Student Full Name"
                    value={enrollForm.studentName}
                    onChange={(e) =>
                      setEnrollForm((p) => ({ ...p, studentName: toTitleCase(e.target.value) }))
                    }
                    required
                    className="text-[16px] sm:text-[17px] font-bold tracking-tight text-slate-900 dark:text-white bg-transparent border-0 border-b border-transparent hover:border-slate-300 focus:border-[#2864E8] p-0 m-0 focus:outline-none w-full placeholder:text-slate-400/90"
                  />
                </DialogTitle>
                <div className="text-[11.5px] text-slate-500 font-mono mt-1.5 flex items-center flex-wrap gap-x-1.5 gap-y-1">
                  <span className="inline-flex items-center gap-1">
                    <span className="text-[10px] uppercase tracking-wider text-slate-400">ID:</span>
                    <input
                      type="text"
                      value={enrollForm.studentUniqueId}
                      onChange={(e) =>
                        setEnrollForm((p) => ({
                          ...p,
                          studentUniqueId: e.target.value.toUpperCase(),
                        }))
                      }
                      className="w-[105px] font-medium text-slate-700 bg-transparent border-0 border-b border-transparent hover:border-slate-300 focus:border-[#2864E8] focus:outline-none p-0 font-mono text-[11.5px]"
                    />
                  </span>
                  <span className="text-slate-300">•</span>
                  <span className="inline-flex items-center gap-1">
                    <span className="text-[10px] uppercase tracking-wider text-slate-400">JOIN:</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="DD-MM-YYYY"
                      value={enrollForm.joiningDate}
                      onChange={(e) =>
                        setEnrollForm((p) => ({
                          ...p,
                          joiningDate: handleDateTyping(e.target.value, p.joiningDate),
                        }))
                      }
                      onBlur={(e) =>
                        setEnrollForm((p) => ({
                          ...p,
                          joiningDate: normalizeDateBlur(e.target.value),
                        }))
                      }
                      className="w-[78px] font-medium tabular-nums text-slate-700 bg-transparent border-0 border-b border-transparent hover:border-slate-300 focus:border-[#2864E8] focus:outline-none p-0 font-mono text-[11.5px]"
                    />
                  </span>
                  <span className="text-slate-300">•</span>
                  <span className="inline-flex items-center gap-1">
                    <span className="text-[10px] uppercase tracking-wider text-slate-400">DUE:</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="DD-MM-YYYY"
                      value={enrollForm.dueDate}
                      onChange={(e) =>
                        setEnrollForm((p) => ({
                          ...p,
                          dueDate: handleDateTyping(e.target.value, p.dueDate),
                        }))
                      }
                      onBlur={(e) =>
                        setEnrollForm((p) => ({
                          ...p,
                          dueDate: normalizeDateBlur(e.target.value),
                        }))
                      }
                      className="w-[78px] font-medium tabular-nums text-slate-700 bg-transparent border-0 border-b border-transparent hover:border-slate-300 focus:border-[#2864E8] focus:outline-none p-0 font-mono text-[11.5px]"
                    />
                  </span>
                </div>
              </div>
            </DialogHeader>

            <div className="flex-1 overflow-y-auto pr-1 pb-1 space-y-2.5 pt-2">
              <div className="py-2 border-b border-slate-100 space-y-2 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-4 gap-y-1.5">
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>Father / Guardian Name *</span>
                    <input
                      placeholder="Father Name"
                      value={enrollForm.fatherName}
                      onChange={(e) =>
                        setEnrollForm((p) => ({ ...p, fatherName: toTitleCase(e.target.value) }))
                      }
                      required
                      className={STUDENT_MODAL_INPUT_CLS}
                    />
                  </div>
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>Date of Birth</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="DD-MM-YYYY"
                      value={enrollForm.dob}
                      onChange={(e) =>
                        setEnrollForm((p) => ({
                          ...p,
                          dob: handleDateTyping(e.target.value, p.dob),
                        }))
                      }
                      onBlur={(e) =>
                        setEnrollForm((p) => ({ ...p, dob: normalizeDateBlur(e.target.value) }))
                      }
                      className={STUDENT_MODAL_MONO_INPUT_CLS}
                    />
                  </div>
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>Gender</span>
                    <Select
                      value={enrollForm.gender}
                      onValueChange={(val: 'Male' | 'Female' | 'Other') =>
                        setEnrollForm((p) => ({ ...p, gender: val }))
                      }
                    >
                      <SelectTrigger className={STUDENT_MODAL_SELECT_CLS}>
                        <SelectValue placeholder="Gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Male" className="text-xs">Male</SelectItem>
                        <SelectItem value="Female" className="text-xs">Female</SelectItem>
                        <SelectItem value="Other" className="text-xs">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-4 gap-y-1.5 pt-2 border-t border-slate-100">
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>Parent Mobile</span>
                    <input
                      type="tel"
                      maxLength={10}
                      placeholder="Parent Phone"
                      value={enrollForm.fatherPhone}
                      onChange={(e) =>
                        setEnrollForm((p) => ({
                          ...p,
                          fatherPhone: e.target.value.replace(/\D/g, ''),
                        }))
                      }
                      className={STUDENT_MODAL_MONO_INPUT_CLS}
                    />
                  </div>
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>Student Mobile</span>
                    <input
                      type="tel"
                      maxLength={10}
                      placeholder="Student Phone"
                      value={enrollForm.phone}
                      onChange={(e) =>
                        setEnrollForm((p) => ({ ...p, phone: e.target.value.replace(/\D/g, '') }))
                      }
                      className={STUDENT_MODAL_MONO_INPUT_CLS}
                    />
                  </div>
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>Blood Group</span>
                    <Select
                      value={enrollForm.bloodGroup}
                      onValueChange={(val) => setEnrollForm((p) => ({ ...p, bloodGroup: val }))}
                    >
                      <SelectTrigger className={STUDENT_MODAL_SELECT_CLS}>
                        <SelectValue placeholder="Blood Group" />
                      </SelectTrigger>
                      <SelectContent>
                        {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bg) => (
                          <SelectItem key={bg} value={bg} className="text-xs">
                            {bg}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-4 gap-y-1.5 pt-2 border-t border-slate-100">
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>Mother Name</span>
                    <input
                      placeholder="Mother Name"
                      value={enrollForm.motherName}
                      onChange={(e) =>
                        setEnrollForm((p) => ({ ...p, motherName: toTitleCase(e.target.value) }))
                      }
                      className={STUDENT_MODAL_INPUT_CLS}
                    />
                  </div>
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>Residential Address</span>
                    <input
                      placeholder="Full Address"
                      value={enrollForm.address}
                      onChange={(e) =>
                        setEnrollForm((p) => ({ ...p, address: toTitleCase(e.target.value) }))
                      }
                      className={STUDENT_MODAL_INPUT_CLS}
                    />
                  </div>
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>ID Card Photo</span>
                    <label className="mt-0.5 h-[19px] inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#2864E8] hover:underline cursor-pointer">
                      <Upload className="w-3 h-3" />
                      <span>{enrollForm.photoDataUrl ? 'Attached ✓' : 'Upload Photo'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handlePhotoUploadForForm(e, setEnrollForm)}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-x-4 gap-y-1.5">
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>Branch *</span>
                    <Select
                      value={enrollForm.branchId || undefined}
                      onValueChange={(val) => {
                        const brCls = state.classes.filter((c) => c.branchId === val);
                        const autoC = brCls.length === 1 ? brCls[0] : undefined;
                        const cBats = autoC ? state.batches.filter((b) => b.classId === autoC.id) : [];
                        const autoB = cBats.length === 1 ? cBats[0] : undefined;
                        const mFee = autoB?.monthlyFee || 0;
                        const yFee = autoB?.courseFee || mFee * 12;
                        setEnrollForm((p) => ({
                          ...p,
                          branchId: val,
                          classId: autoC?.id || '',
                          batchId: autoB?.id || '',
                          baseFee: mFee,
                          yearlyStandardFee: yFee,
                          totalYearlyFee: yFee,
                          discountAmount: 0,
                          scholarshipPercent: 0,
                          subjects: getOrderedSandboxBatchSubjects(autoB),
                        }));
                      }}
                    >
                      <SelectTrigger className={STUDENT_MODAL_SELECT_CLS}>
                        <SelectValue placeholder="Branch" />
                      </SelectTrigger>
                      <SelectContent>
                        {SANDBOX_FEE_BRANCHES.map((b) => (
                          <SelectItem key={b.id} value={b.id} className="text-xs">
                            {b.displayName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>Class *</span>
                    <Select
                      value={enrollForm.classId || undefined}
                      onValueChange={(val) => {
                        const c = state.classes.find((item) => item.id === val);
                        const cBats = state.batches.filter((b) => b.classId === val);
                        const autoB = cBats.length === 1 ? cBats[0] : undefined;
                        const mFee = autoB?.monthlyFee || 0;
                        const yFee = autoB?.courseFee || mFee * 12;
                        setEnrollForm((p) => ({
                          ...p,
                          classId: val,
                          branchId: p.branchId || c?.branchId || p.branchId,
                          batchId: autoB?.id || '',
                          baseFee: mFee,
                          yearlyStandardFee: yFee,
                          totalYearlyFee: yFee,
                          discountAmount: 0,
                          scholarshipPercent: 0,
                          subjects: getOrderedSandboxBatchSubjects(autoB),
                        }));
                      }}
                    >
                      <SelectTrigger className={STUDENT_MODAL_SELECT_CLS}>
                        <SelectValue placeholder="Class" />
                      </SelectTrigger>
                      <SelectContent>
                        {state.classes
                          .filter((c) => !enrollForm.branchId || c.branchId === enrollForm.branchId)
                          .map((c) => (
                            <SelectItem key={c.id} value={c.id} className="text-xs">
                              {c.name}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>Batch *</span>
                    <Select
                      value={enrollForm.batchId || undefined}
                      onValueChange={(val) => {
                        const b = state.batches.find((item) => item.id === val);
                        const mFee = b?.monthlyFee || 0;
                        const cMonths = enrollForm.yearlyCourseMonths || 12;
                        const yFee = b?.courseFee || mFee * cMonths;
                        setEnrollForm((p) => {
                          const pct = p.scholarshipPercent || 0;
                          const mDisc = Math.round((mFee * pct) / 100);
                          const yDisc = Math.round((yFee * pct) / 100);
                          return {
                            ...p,
                            batchId: val,
                            baseFee: mFee,
                            yearlyStandardFee: yFee,
                            totalYearlyFee: Math.max(0, yFee - yDisc),
                            discountAmount: mDisc,
                            subjects: b ? getOrderedSandboxBatchSubjects(b) : p.subjects,
                          };
                        });
                      }}
                    >
                      <SelectTrigger className={STUDENT_MODAL_SELECT_CLS}>
                        <SelectValue placeholder="Batch" />
                      </SelectTrigger>
                      <SelectContent>
                        {state.batches
                          .filter((b) => b.classId === enrollForm.classId)
                          .map((b) => (
                            <SelectItem key={b.id} value={b.id} className="text-xs">
                              {b.name}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <StudentFeeBreakdownCard
                form={enrollForm}
                onToggleFeeType={(mode) => handleToggleFormFeeType(setEnrollForm, mode)}
                onDiscountAmountChange={(amt) =>
                  setEnrollForm((p) => applyScholarshipDiscountUpdate(p, amt))
                }
              />

              <StudentSubjectsTabs
                activeTab={enrollSubjectTab}
                onTabChange={setEnrollSubjectTab}
                showAddInput={showEnrollAddlInput}
                onToggleAddInput={() => {
                  if (enrollSubjectTab !== 'additional') {
                    setEnrollSubjectTab('additional');
                    setShowEnrollAddlInput(true);
                  } else {
                    setShowEnrollAddlInput((p) => !p);
                  }
                }}
                batchSubjects={getOrderedSandboxBatchSubjects(
                  state.batches.find((b) => b.id === enrollForm.batchId)
                )}
                enrolledSubjects={enrollForm.subjects}
                onToggleEnrolledSubject={(sub) =>
                  setEnrollForm((p) => ({
                    ...p,
                    subjects: p.subjects.includes(sub)
                      ? p.subjects.filter((s) => s !== sub)
                      : [...p.subjects, sub],
                  }))
                }
                emptyEnrolledText={
                  enrollForm.batchId
                    ? 'No subjects configured in selected batch.'
                    : 'Select a batch to view enrolled subjects.'
                }
                additionalSubjects={enrollForm.additionalSubjects}
                onRemoveAdditionalSubject={(id) =>
                  setEnrollForm((p) => ({
                    ...p,
                    additionalSubjects: p.additionalSubjects.filter((s) => s.id !== id),
                  }))
                }
                newAddlName={newEnrollAddlName}
                onNewAddlNameChange={setNewEnrollAddlName}
                newAddlFee={newEnrollAddlFee}
                onNewAddlFeeChange={setNewEnrollAddlFee}
                onAddAdditionalSubject={() => {
                  const rawName = newEnrollAddlName.trim();
                  if (!rawName) return;
                  const newSub: SandboxAdditionalSubject = {
                    id: `addl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                    name: toTitleCase(rawName),
                    fee: Number(newEnrollAddlFee) || 0,
                    addedMonth: toIsoDate(enrollForm.joiningDate).slice(0, 7),
                    status: 'active',
                    addedAt: new Date().toISOString(),
                  };
                  setEnrollForm((p) => ({
                    ...p,
                    additionalSubjects: [...p.additionalSubjects, newSub],
                  }));
                  setNewEnrollAddlName('');
                  setNewEnrollAddlFee('');
                }}
              />
            </div>

            <div className="pt-2 mt-1 border-t border-slate-100 shrink-0">
              <Button type="submit" className={STUDENT_MODAL_FOOTER_BTN_CLS}>
                <span>ENROLL STUDENT</span>
                <ArrowRight className="w-3.5 h-3.5 text-white/90 group-hover:translate-x-0.5 transition-transform" />
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* MODAL 3: COMPLETE A-TO-Z EDIT STUDENT DETAILS */}
      <Dialog
        open={Boolean(editingStudentId)}
        onOpenChange={(open) => {
          if (!open) setEditingStudentId(null);
        }}
      >
        <DialogContent
          overlayClassName="z-[120]"
          onOpenAutoFocus={(e) => e.preventDefault()}
          className={`z-[121] ${STUDENT_WIDE_MODAL_DIALOG_CLS}`}
        >
          <form onSubmit={handleUpdateStudentSubmit} className="flex flex-col flex-1 min-h-0 overflow-hidden text-left">
            <DialogHeader className="pb-2.5 border-b border-slate-100 dark:border-slate-800/80 shrink-0">
              <div>
                <div className="flex items-center justify-between gap-2 pr-8">
                  <DialogTitle className="text-[16px] sm:text-[17px] font-bold tracking-tight text-slate-900 dark:text-white flex-1">
                    <input
                      type="text"
                      placeholder="Student Full Name"
                      value={editForm.studentName}
                      onChange={(e) =>
                        setEditForm((p) => ({ ...p, studentName: toTitleCase(e.target.value) }))
                      }
                      required
                      className="text-[16px] sm:text-[17px] font-bold tracking-tight text-slate-900 dark:text-white bg-transparent border-0 border-b border-transparent hover:border-slate-300 focus:border-[#2864E8] p-0 m-0 focus:outline-none w-full"
                    />
                  </DialogTitle>
                  <button
                    type="button"
                    onClick={() =>
                      setEditForm((p) => ({
                        ...p,
                        status: p.status === 'active' ? 'disabled' : 'active',
                      }))
                    }
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border cursor-pointer shrink-0 transition-colors ${
                      editForm.status === 'active'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                        : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                    }`}
                    title="Click to toggle Active / Paused status"
                  >
                    {editForm.status === 'active' ? 'ACTIVE' : 'PAUSED'}
                  </button>
                </div>
                <div className="text-[11px] text-slate-500 font-mono mt-1.5 flex items-center flex-wrap gap-x-2 gap-y-1">
                  <span className="inline-flex items-center gap-1">
                    <span className="text-[10px] uppercase tracking-wider text-slate-400">ID:</span>
                    <input
                      type="text"
                      value={editForm.studentUniqueId}
                      onChange={(e) =>
                        setEditForm((p) => ({
                          ...p,
                          studentUniqueId: e.target.value.toUpperCase(),
                        }))
                      }
                      className="w-[100px] font-medium text-[#2864E8] bg-transparent border-0 border-b border-transparent hover:border-slate-300 focus:border-[#2864E8] focus:outline-none p-0 font-mono text-[11px]"
                    />
                  </span>
                  <span className="text-slate-300">•</span>
                  <span className="inline-flex items-center gap-1">
                    <span className="text-[10px] uppercase tracking-wider text-slate-400">JOIN:</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={editForm.joiningDate}
                      onChange={(e) =>
                        setEditForm((p) => ({
                          ...p,
                          joiningDate: handleDateTyping(e.target.value, p.joiningDate),
                        }))
                      }
                      className="w-[78px] font-medium tabular-nums text-slate-700 bg-transparent border-0 border-b border-transparent hover:border-slate-300 focus:border-[#2864E8] focus:outline-none p-0 font-mono text-[11px]"
                    />
                  </span>
                  <span className="text-slate-300">•</span>
                  <span className="inline-flex items-center gap-1">
                    <span className="text-[10px] uppercase tracking-wider text-slate-400">VALID:</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="DD-MM-YYYY"
                      value={editForm.validTillDate}
                      onChange={(e) =>
                        setEditForm((p) => ({
                          ...p,
                          validTillDate: handleDateTyping(e.target.value, p.validTillDate),
                        }))
                      }
                      className="w-[78px] font-medium tabular-nums text-emerald-700 bg-transparent border-0 border-b border-transparent hover:border-slate-300 focus:border-[#2864E8] focus:outline-none p-0 font-mono text-[11px]"
                    />
                  </span>
                  <span className="text-slate-300">•</span>
                  <span className="inline-flex items-center gap-1">
                    <span className="text-[10px] uppercase tracking-wider text-slate-400">DUE:</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={editForm.dueDate}
                      onChange={(e) =>
                        setEditForm((p) => ({
                          ...p,
                          dueDate: handleDateTyping(e.target.value, p.dueDate),
                        }))
                      }
                      className="w-[78px] font-medium tabular-nums text-slate-700 bg-transparent border-0 border-b border-transparent hover:border-slate-300 focus:border-[#2864E8] focus:outline-none p-0 font-mono text-[11px]"
                    />
                  </span>
                </div>
              </div>
            </DialogHeader>

            <div className="flex-1 overflow-y-auto pr-1 pb-1 space-y-2.5 pt-2">
              <div className="py-2 border-b border-slate-100 space-y-2 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-4 gap-y-1.5">
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>Father / Guardian Name</span>
                    <input
                      value={editForm.fatherName}
                      onChange={(e) =>
                        setEditForm((p) => ({ ...p, fatherName: toTitleCase(e.target.value) }))
                      }
                      required
                      className={STUDENT_MODAL_INPUT_CLS}
                    />
                  </div>
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>Date of Birth</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={editForm.dob}
                      onChange={(e) =>
                        setEditForm((p) => ({ ...p, dob: handleDateTyping(e.target.value, p.dob) }))
                      }
                      className={STUDENT_MODAL_MONO_INPUT_CLS}
                    />
                  </div>
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>Gender</span>
                    <Select
                      value={editForm.gender}
                      onValueChange={(val: 'Male' | 'Female' | 'Other') =>
                        setEditForm((p) => ({ ...p, gender: val }))
                      }
                    >
                      <SelectTrigger className={STUDENT_MODAL_SELECT_CLS}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Male" className="text-xs">Male</SelectItem>
                        <SelectItem value="Female" className="text-xs">Female</SelectItem>
                        <SelectItem value="Other" className="text-xs">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-4 gap-y-1.5 pt-2 border-t border-slate-100">
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>Parent Mobile</span>
                    <input
                      type="tel"
                      maxLength={10}
                      value={editForm.fatherPhone}
                      onChange={(e) =>
                        setEditForm((p) => ({ ...p, fatherPhone: e.target.value.replace(/\D/g, '') }))
                      }
                      className={STUDENT_MODAL_MONO_INPUT_CLS}
                    />
                  </div>
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>Student Mobile</span>
                    <input
                      type="tel"
                      maxLength={10}
                      value={editForm.phone}
                      onChange={(e) =>
                        setEditForm((p) => ({ ...p, phone: e.target.value.replace(/\D/g, '') }))
                      }
                      className={STUDENT_MODAL_MONO_INPUT_CLS}
                    />
                  </div>
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>Blood Group</span>
                    <Select
                      value={editForm.bloodGroup}
                      onValueChange={(val) => setEditForm((p) => ({ ...p, bloodGroup: val }))}
                    >
                      <SelectTrigger className={STUDENT_MODAL_SELECT_CLS}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bg) => (
                          <SelectItem key={bg} value={bg} className="text-xs">
                            {bg}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-4 gap-y-1.5 pt-2 border-t border-slate-100">
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>Father Occupation</span>
                    <input
                      value={editForm.fatherOccupation}
                      onChange={(e) =>
                        setEditForm((p) => ({ ...p, fatherOccupation: toTitleCase(e.target.value) }))
                      }
                      placeholder="Business / Service"
                      className={STUDENT_MODAL_INPUT_CLS}
                    />
                  </div>
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>Mother Name</span>
                    <input
                      value={editForm.motherName}
                      onChange={(e) =>
                        setEditForm((p) => ({ ...p, motherName: toTitleCase(e.target.value) }))
                      }
                      className={STUDENT_MODAL_INPUT_CLS}
                    />
                  </div>
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>Mother Occupation</span>
                    <input
                      value={editForm.motherOccupation}
                      onChange={(e) =>
                        setEditForm((p) => ({ ...p, motherOccupation: toTitleCase(e.target.value) }))
                      }
                      placeholder="Homemaker / Service"
                      className={STUDENT_MODAL_INPUT_CLS}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-4 gap-y-1.5 pt-2 border-t border-slate-100">
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>Mother Mobile</span>
                    <input
                      type="tel"
                      maxLength={10}
                      value={editForm.motherPhone}
                      onChange={(e) =>
                        setEditForm((p) => ({ ...p, motherPhone: e.target.value.replace(/\D/g, '') }))
                      }
                      className={STUDENT_MODAL_MONO_INPUT_CLS}
                    />
                  </div>
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>Emergency Contact</span>
                    <input
                      type="tel"
                      maxLength={10}
                      value={editForm.emergencyContact}
                      onChange={(e) =>
                        setEditForm((p) => ({ ...p, emergencyContact: e.target.value.replace(/\D/g, '') }))
                      }
                      className={STUDENT_MODAL_MONO_INPUT_CLS}
                    />
                  </div>
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>Email Address</span>
                    <input
                      type="email"
                      value={editForm.email}
                      onChange={(e) =>
                        setEditForm((p) => ({ ...p, email: e.target.value }))
                      }
                      placeholder="student@email.com"
                      className={STUDENT_MODAL_INPUT_CLS}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-4 gap-y-1.5 pt-2 border-t border-slate-100">
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>Academic Session</span>
                    <Select
                      value={editForm.admissionSession}
                      onValueChange={(val) => setEditForm((p) => ({ ...p, admissionSession: val }))}
                    >
                      <SelectTrigger className={STUDENT_MODAL_SELECT_CLS}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ADMISSION_SESSION_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value} className="text-xs">
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>Classroom Mode</span>
                    <Select
                      value={editForm.mode}
                      onValueChange={(val) => setEditForm((p) => ({ ...p, mode: val }))}
                    >
                      <SelectTrigger className={STUDENT_MODAL_SELECT_CLS}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ADMISSION_MODE_OPTIONS.map((opt) => (
                          <SelectItem key={opt} value={opt} className="text-xs">
                            {opt}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>Education Board</span>
                    <Select
                      value={editForm.board}
                      onValueChange={(val) => setEditForm((p) => ({ ...p, board: val }))}
                    >
                      <SelectTrigger className={STUDENT_MODAL_SELECT_CLS}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[
                          ...ADMISSION_BOARD_OPTIONS,
                          ...(editForm.board &&
                          !ADMISSION_BOARD_OPTIONS.includes(
                            editForm.board as (typeof ADMISSION_BOARD_OPTIONS)[number]
                          )
                            ? [editForm.board]
                            : []),
                        ].map((opt) => (
                          <SelectItem key={opt} value={opt} className="text-xs">
                            {opt}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-4 gap-y-1.5 pt-2 border-t border-slate-100">
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>Medium</span>
                    <Select
                      value={editForm.medium}
                      onValueChange={(val) => setEditForm((p) => ({ ...p, medium: val }))}
                    >
                      <SelectTrigger className={STUDENT_MODAL_SELECT_CLS}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ADMISSION_MEDIUM_OPTIONS.map((opt) => (
                          <SelectItem key={opt} value={opt} className="text-xs">
                            {opt}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>Aadhar Number</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={12}
                      value={editForm.aadharNumber}
                      onChange={(e) =>
                        setEditForm((p) => ({ ...p, aadharNumber: e.target.value.replace(/\D/g, '') }))
                      }
                      className={STUDENT_MODAL_MONO_INPUT_CLS}
                    />
                  </div>
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>APAAR / ABC ID</span>
                    <input
                      type="text"
                      maxLength={12}
                      value={editForm.apaarId}
                      onChange={(e) =>
                        setEditForm((p) => ({
                          ...p,
                          apaarId: e.target.value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase(),
                        }))
                      }
                      className={STUDENT_MODAL_MONO_INPUT_CLS}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-4 gap-y-1.5 pt-2 border-t border-slate-100">
                  <div className="sm:col-span-2">
                    <span className={STUDENT_MODAL_LABEL_CLS}>Residential Address</span>
                    <input
                      value={editForm.address}
                      onChange={(e) =>
                        setEditForm((p) => ({ ...p, address: toTitleCase(e.target.value) }))
                      }
                      className={STUDENT_MODAL_INPUT_CLS}
                    />
                  </div>
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>Pincode</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={editForm.pincode}
                      onChange={(e) =>
                        setEditForm((p) => ({ ...p, pincode: e.target.value.replace(/\D/g, '') }))
                      }
                      className={STUDENT_MODAL_MONO_INPUT_CLS}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-4 gap-y-1.5 pt-2 border-t border-slate-100">
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>State</span>
                    <Select
                      value={editForm.stateName}
                      onValueChange={(val) => setEditForm((p) => ({ ...p, stateName: val }))}
                    >
                      <SelectTrigger className={STUDENT_MODAL_SELECT_CLS}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {INDIAN_STATES.map((st) => (
                          <SelectItem key={st} value={st} className="text-xs">
                            {st}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>City / District</span>
                    <input
                      value={editForm.city}
                      onChange={(e) =>
                        setEditForm((p) => ({ ...p, city: toTitleCase(e.target.value) }))
                      }
                      className={STUDENT_MODAL_INPUT_CLS}
                    />
                  </div>
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>Scholarship Test</span>
                    <Select
                      value={editForm.scholarshipTest}
                      onValueChange={(val) => setEditForm((p) => ({ ...p, scholarshipTest: val }))}
                    >
                      <SelectTrigger className={STUDENT_MODAL_SELECT_CLS}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="No" className="text-xs">No</SelectItem>
                        <SelectItem value="Yes" className="text-xs">Yes</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-4 gap-y-1.5 pt-2 border-t border-slate-100">
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>Previous School</span>
                    <input
                      value={editForm.previousSchool}
                      onChange={(e) =>
                        setEditForm((p) => ({ ...p, previousSchool: toTitleCase(e.target.value) }))
                      }
                      className={STUDENT_MODAL_INPUT_CLS}
                    />
                  </div>
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>Last Exam Marks %</span>
                    <input
                      value={editForm.previousPercentage}
                      onChange={(e) =>
                        setEditForm((p) => ({ ...p, previousPercentage: e.target.value }))
                      }
                      placeholder="e.g. 92%"
                      className={STUDENT_MODAL_INPUT_CLS}
                    />
                  </div>
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>ID Card Photo</span>
                    <div className="mt-0.5 h-[19px] inline-flex items-center gap-2.5">
                      <label className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#2864E8] hover:underline cursor-pointer">
                        <Upload className="w-3 h-3" />
                        <span>{editForm.photoDataUrl ? 'Change' : 'Upload Photo'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handlePhotoUploadForForm(e, setEditForm)}
                          className="hidden"
                        />
                      </label>
                      {editForm.photoDataUrl && (
                        <button
                          type="button"
                          onClick={() => setEditForm((p) => ({ ...p, photoDataUrl: null }))}
                          className="text-[11px] font-medium text-rose-500 hover:underline cursor-pointer"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-x-4 gap-y-1.5">
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>Branch</span>
                    <Select
                      value={editForm.branchId}
                      onValueChange={(val) =>
                        setEditForm((p) => ({ ...p, branchId: val, classId: '', batchId: '' }))
                      }
                    >
                      <SelectTrigger className={STUDENT_MODAL_SELECT_CLS}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {SANDBOX_FEE_BRANCHES.map((b) => (
                          <SelectItem key={b.id} value={b.id} className="text-xs">
                            {b.displayName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>Class</span>
                    <Select
                      value={editForm.classId}
                      onValueChange={(val) =>
                        setEditForm((p) => ({ ...p, classId: val, batchId: '' }))
                      }
                    >
                      <SelectTrigger className={STUDENT_MODAL_SELECT_CLS}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {state.classes
                          .filter((c) => c.branchId === editForm.branchId)
                          .map((c) => (
                            <SelectItem key={c.id} value={c.id} className="text-xs">
                              {c.name}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>Batch</span>
                    <Select
                      value={editForm.batchId}
                      onValueChange={(val) => {
                        const b = state.batches.find((item) => item.id === val);
                        const mFee = b?.monthlyFee || editForm.baseFee;
                        const cMonths = editForm.yearlyCourseMonths || 12;
                        const yFee = b?.courseFee || mFee * cMonths;
                        const orderedBatchSubjects = b
                          ? getOrderedSandboxBatchSubjects(b)
                          : editForm.subjects;
                        setEditForm((p) => {
                          const pct = p.scholarshipPercent || 0;
                          const mDisc = Math.round((mFee * pct) / 100);
                          return {
                            ...p,
                            batchId: val,
                            baseFee: mFee,
                            yearlyStandardFee: yFee,
                            discountAmount: mDisc,
                            totalYearlyFee: Math.max(0, yFee - Math.round((yFee * pct) / 100)),
                            durationLabel: b?.duration || p.durationLabel,
                            classTimeLabel: b?.classTime || p.classTimeLabel,
                            subjects: orderedBatchSubjects,
                            subjectTeachers: b
                              ? mergeSubjectTeacherRows(
                                  orderedBatchSubjects,
                                  [],
                                  b.subjectTeachers,
                                  b.classTime
                                )
                              : p.subjectTeachers,
                          };
                        });
                      }}
                    >
                      <SelectTrigger className={STUDENT_MODAL_SELECT_CLS}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {state.batches
                          .filter((b) => b.classId === editForm.classId)
                          .map((b) => (
                            <SelectItem key={b.id} value={b.id} className="text-xs">
                              {b.name}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>Batch Timing</span>
                    <input
                      value={editForm.classTimeLabel}
                      onChange={(e) =>
                        setEditForm((p) => ({ ...p, classTimeLabel: e.target.value }))
                      }
                      placeholder="e.g. 9:00 - 11:00"
                      className={STUDENT_MODAL_MONO_INPUT_CLS}
                    />
                  </div>
                  <div>
                    <span className={STUDENT_MODAL_LABEL_CLS}>Course Duration Label</span>
                    <input
                      value={editForm.durationLabel}
                      onChange={(e) =>
                        setEditForm((p) => ({ ...p, durationLabel: e.target.value }))
                      }
                      placeholder="e.g. 01 Apr 2026 - 31 Mar 2027"
                      className={STUDENT_MODAL_INPUT_CLS}
                    />
                  </div>
                </div>
              </div>

              <StudentFeeBreakdownCard
                form={editForm}
                onToggleFeeType={(mode) => handleToggleFormFeeType(setEditForm, mode)}
                onDiscountAmountChange={(amt) =>
                  setEditForm((p) => applyScholarshipDiscountUpdate(p, amt))
                }
              />

              <StudentSubjectsTabs
                activeTab={editSubjectTab}
                onTabChange={setEditSubjectTab}
                showAddInput={showEditAddlInput}
                onToggleAddInput={() => {
                  if (editSubjectTab !== 'additional') {
                    setEditSubjectTab('additional');
                    setShowEditAddlInput(true);
                  } else {
                    setShowEditAddlInput((p) => !p);
                  }
                }}
                batchSubjects={getOrderedSandboxBatchSubjects(
                  state.batches.find((b) => b.id === editForm.batchId)
                )}
                enrolledSubjects={editForm.subjects}
                onToggleEnrolledSubject={(sub) =>
                  setEditForm((p) => {
                    const nextSubs = p.subjects.includes(sub)
                      ? p.subjects.filter((s) => s !== sub)
                      : sortSandboxSubjectsCanonical([...p.subjects, sub]);
                    const batchObj = state.batches.find((b) => b.id === p.batchId);
                    return {
                      ...p,
                      subjects: nextSubs,
                      subjectTeachers: mergeSubjectTeacherRows(
                        nextSubs,
                        p.subjectTeachers,
                        batchObj?.subjectTeachers,
                        p.classTimeLabel || batchObj?.classTime || ''
                      ),
                    };
                  })
                }
                emptyEnrolledText="No subjects configured in batch."
                additionalSubjects={editForm.additionalSubjects}
                onRemoveAdditionalSubject={(id) =>
                  setEditForm((p) => ({
                    ...p,
                    additionalSubjects: p.additionalSubjects.map((s) =>
                      s.id === id
                        ? {
                            ...s,
                            status: s.status === 'removed' ? 'active' : 'removed',
                            removedMonth:
                              s.status === 'removed' ? undefined : selectedMonth || getCurrentYYYYMM(),
                          }
                        : s
                    ),
                  }))
                }
                newAddlName={newEditAddlName}
                onNewAddlNameChange={setNewEditAddlName}
                newAddlFee={newEditAddlFee}
                onNewAddlFeeChange={setNewEditAddlFee}
                onAddAdditionalSubject={() => {
                  const rawName = newEditAddlName.trim();
                  if (!rawName) return;
                  const newSub: SandboxAdditionalSubject = {
                    id: `addl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                    name: toTitleCase(rawName),
                    fee: Number(newEditAddlFee) || 0,
                    addedMonth: selectedMonth || getCurrentYYYYMM(),
                    status: 'active',
                    addedAt: new Date().toISOString(),
                  };
                  setEditForm((p) => ({
                    ...p,
                    additionalSubjects: [...p.additionalSubjects, newSub],
                  }));
                  setNewEditAddlName('');
                  setNewEditAddlFee('');
                }}
              />

              {/* Per-Subject Teacher, Slot Time & Days Editor */}
              {editSubjectTab === 'enrolled' && editForm.subjects.length > 0 && (
                <div className="p-2.5 rounded-xl bg-slate-50/70 border border-slate-200/80 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-600">
                      Subject Teachers, Timing &amp; Days (Student Override)
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {mergeSubjectTeacherRows(
                      editForm.subjects,
                      editForm.subjectTeachers,
                      state.batches.find((b) => b.id === editForm.batchId)?.subjectTeachers,
                      editForm.classTimeLabel
                    ).map((row) => (
                      <div
                        key={row.subjectName}
                        className="grid grid-cols-12 gap-1.5 items-center bg-white px-2 py-1.5 rounded-lg border border-slate-200/70"
                      >
                        <div className="col-span-3 font-semibold text-slate-800 truncate text-[11.5px]">
                          {row.subjectName}
                        </div>
                        <div className="col-span-4">
                          <select
                            value={row.teacherId || ''}
                            onChange={(e) => {
                              const tId = e.target.value;
                              const teacherObj = state.teachers.find((t) => t.id === tId);
                              setEditForm((p) => {
                                const currentRows = mergeSubjectTeacherRows(
                                  p.subjects,
                                  p.subjectTeachers,
                                  state.batches.find((b) => b.id === p.batchId)?.subjectTeachers,
                                  p.classTimeLabel
                                );
                                return {
                                  ...p,
                                  subjectTeachers: currentRows.map((item) =>
                                    item.subjectName === row.subjectName
                                      ? {
                                          ...item,
                                          teacherId: teacherObj?.id || '',
                                          teacherName: teacherObj?.name || '',
                                          teacherQualification: teacherObj?.qualification || '',
                                        }
                                      : item
                                  ),
                                };
                              });
                            }}
                            className="w-full h-7 px-1.5 rounded border border-slate-200 bg-white text-[11.5px] text-slate-800 cursor-pointer focus:outline-none focus:border-[#2864E8]"
                          >
                            <option value="">Select Teacher</option>
                            {state.teachers.map((t) => (
                              <option key={t.id} value={t.id}>
                                {t.name} ({t.primarySubject})
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="col-span-3">
                          <input
                            type="text"
                            placeholder="Time (4:00-5:00)"
                            value={row.slotTime || ''}
                            onChange={(e) => {
                              const nextTime = e.target.value;
                              setEditForm((p) => {
                                const currentRows = mergeSubjectTeacherRows(
                                  p.subjects,
                                  p.subjectTeachers,
                                  state.batches.find((b) => b.id === p.batchId)?.subjectTeachers,
                                  p.classTimeLabel
                                );
                                return {
                                  ...p,
                                  subjectTeachers: currentRows.map((item) =>
                                    item.subjectName === row.subjectName
                                      ? { ...item, slotTime: nextTime }
                                      : item
                                  ),
                                };
                              });
                            }}
                            className="w-full h-7 px-1.5 rounded border border-slate-200 bg-white text-[11px] font-mono text-slate-700 focus:outline-none focus:border-[#2864E8]"
                          />
                        </div>
                        <div className="col-span-2 flex justify-end gap-1">
                          {(['MWF', 'TTS'] as SandboxScheduleDays[]).map((dOpt) => {
                            const activeDay = (row.scheduleDays || 'MWF') === dOpt;
                            return (
                              <button
                                key={dOpt}
                                type="button"
                                onClick={() =>
                                  setEditForm((p) => {
                                    const currentRows = mergeSubjectTeacherRows(
                                      p.subjects,
                                      p.subjectTeachers,
                                      state.batches.find((b) => b.id === p.batchId)?.subjectTeachers,
                                      p.classTimeLabel
                                    );
                                    return {
                                      ...p,
                                      subjectTeachers: currentRows.map((item) =>
                                        item.subjectName === row.subjectName
                                          ? { ...item, scheduleDays: dOpt }
                                          : item
                                      ),
                                    };
                                  })
                                }
                                className={`h-6 px-1.5 rounded text-[9.5px] font-bold uppercase border cursor-pointer transition-colors ${
                                  activeDay
                                    ? 'bg-blue-50 border-[#2864E8] text-[#2864E8]'
                                    : 'bg-white border-slate-200 text-slate-400'
                                }`}
                              >
                                {dOpt}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="pt-2 mt-1 border-t border-slate-100 shrink-0">
              <Button type="submit" className={STUDENT_MODAL_FOOTER_BTN_CLS}>
                <span>SAVE STUDENT DETAILS</span>
                <ArrowRight className="w-3.5 h-3.5 text-white/90 group-hover:translate-x-0.5 transition-transform" />
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
        </>
      )}

      {mode === 'fees' && (
        /* MODAL 4: STUDENT FEE STATEMENT */
        <Dialog
          open={Boolean(activeStatement)}
          onOpenChange={(open) => {
            if (!open) setStatementStudentId(null);
          }}
        >
        <DialogContent className="max-w-[960px] w-[95vw] rounded-2xl p-4 sm:p-6 bg-white dark:bg-slate-950 text-left border border-slate-200/80 shadow-[0_20px_50px_-12px_rgba(15,23,42,0.12)] overflow-hidden max-h-[92vh] flex flex-col font-sans">
          <DialogHeader className="sr-only">
            <DialogTitle>
              {activeStatement ? `${activeStatement.student.studentName} - Fee Statement` : 'Statement'}
            </DialogTitle>
            <DialogDescription>Month-by-month billing statement for sandbox student.</DialogDescription>
          </DialogHeader>

          {activeStatement && (
            <div className="flex flex-col flex-1 min-h-0 overflow-hidden space-y-3.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 shrink-0">
                <div>
                  <div className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                    <span>{activeStatement.student.studentName}</span>
                    <span className="text-xs font-normal font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                      {activeStatement.student.studentUniqueId}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-2 flex-wrap">
                    <span>{activeStatement.student.className}</span>
                    <span>•</span>
                    <span>{activeStatement.student.batchName}</span>
                    <span>•</span>
                    <span className="text-slate-600 font-medium">
                      {getCleanBranchName(
                        activeStatement.student.branchId,
                        activeStatement.student.branchName
                      )}
                    </span>
                    <span>•</span>
                    <span className="text-[#2864E8] font-medium font-mono">
                      {activeStatement.startMonthLabel} — {activeStatement.endMonthLabel} (
                      {activeStatement.totalMonths} Months)
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0 mr-8 sm:mr-10">
                  <button
                    type="button"
                    onClick={handleDownloadStatementCsv}
                    className="h-8 w-8 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 flex items-center justify-center cursor-pointer"
                    title="Download CSV Statement"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="h-8 w-8 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 flex items-center justify-center cursor-pointer"
                    title="Print Statement"
                  >
                    <Printer className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0">
                <div className="p-2.5 rounded-xl bg-slate-50/80 border border-slate-200/70">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                    Total Billed
                  </span>
                  <div className="text-base font-bold text-slate-900 font-mono mt-0.5">
                    ₹{activeStatement.totals.totalBilled.toLocaleString('en-IN')}
                  </div>
                  <span className="text-[10.5px] text-slate-400 mt-0.5 block">
                    {activeStatement.totals.activeMonthsCount} active cycles
                    {activeStatement.totals.pausedMonthsCount
                      ? ` (${activeStatement.totals.pausedMonthsCount} paused)`
                      : ''}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-emerald-50/50 border border-emerald-200/60">
                  <span className="text-[10px] uppercase font-bold text-emerald-600 block tracking-wider">
                    Scholarship / Disc.
                  </span>
                  <div className="text-base font-bold text-emerald-700 font-mono mt-0.5">
                    ₹{activeStatement.totals.totalDiscounts.toLocaleString('en-IN')}
                  </div>
                  <span className="text-[10.5px] text-emerald-600/80 mt-0.5 block">
                    {activeStatement.student.discountPercent || 0}% concession
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-blue-50/50 border border-blue-200/60">
                  <span className="text-[10px] uppercase font-bold text-[#2864E8] block tracking-wider">
                    Total Paid
                  </span>
                  <div className="text-base font-bold text-[#2864E8] font-mono mt-0.5">
                    ₹{activeStatement.totals.totalPaid.toLocaleString('en-IN')}
                  </div>
                  <span className="text-[10.5px] text-blue-600/80 mt-0.5 block">
                    {activeStatement.totals.paidMonthsCount} cycles paid
                  </span>
                </div>

                <div
                  className={`p-2.5 rounded-xl border ${
                    activeStatement.totals.totalBalance <= 0
                      ? 'bg-emerald-50/50 border-emerald-200/60'
                      : 'bg-rose-50/50 border-rose-200/60'
                  }`}
                >
                  <span
                    className={`text-[10px] uppercase font-bold block tracking-wider ${
                      activeStatement.totals.totalBalance <= 0 ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    Net Outstanding
                  </span>
                  <div
                    className={`text-base font-bold font-mono mt-0.5 ${
                      activeStatement.totals.totalBalance <= 0 ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    ₹{activeStatement.totals.totalBalance.toLocaleString('en-IN')}
                  </div>
                  <span
                    className={`text-[10.5px] mt-0.5 block ${
                      activeStatement.totals.totalBalance <= 0 ? 'text-emerald-600/80' : 'text-rose-600/80'
                    }`}
                  >
                    {activeStatement.totals.totalBalance <= 0
                      ? 'All cleared'
                      : `${activeStatement.totals.pendingMonthsCount} cycles pending`}
                  </span>
                </div>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto border border-slate-200/80 rounded-xl">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="sticky top-0 bg-slate-100 z-10 border-b border-slate-200 text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                    <tr>
                      <th className="py-2.5 px-3 text-center w-10">#</th>
                      <th className="py-2.5 px-3">Billing Month</th>
                      <th className="py-2.5 px-3">Due Date</th>
                      <th className="py-2.5 px-3 text-right">Base Fee</th>
                      <th className="py-2.5 px-3 text-right">Extra Subj</th>
                      <th className="py-2.5 px-3 text-right">Net Due</th>
                      <th className="py-2.5 px-3 text-right">Paid</th>
                      <th className="py-2.5 px-3 text-right">Balance</th>
                      <th className="py-2.5 px-3">Receipt</th>
                      <th className="py-2.5 px-3 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {activeStatement.rows.map((row, idx) => (
                      <tr key={row.month} className="hover:bg-slate-50/70">
                        <td className="py-2.5 px-3 text-center font-mono text-slate-400">{idx + 1}</td>
                        <td className="py-2.5 px-3 font-semibold text-slate-900">{row.monthLabel}</td>
                        <td className="py-2.5 px-3 font-mono text-slate-500">
                          {formatAdmDate(row.dueDate)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono text-slate-600">
                          ₹{row.baseAmount.toLocaleString('en-IN')}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono text-violet-600">
                          {row.additionalSubjectFee > 0 ? `+₹${row.additionalSubjectFee}` : '—'}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                          ₹{row.netDueAmount.toLocaleString('en-IN')}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-semibold text-emerald-600">
                          ₹{row.paidAmount.toLocaleString('en-IN')}
                        </td>
                        <td
                          className={`py-2.5 px-3 text-right font-mono font-bold ${
                            row.balanceAmount > 0 ? 'text-rose-600' : 'text-emerald-600'
                          }`}
                        >
                          ₹{row.balanceAmount.toLocaleString('en-IN')}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500">
                          {row.receiptNo || '—'}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          {row.balanceAmount > 0 && row.status !== 'PAUSED' ? (
                            <Button
                              size="sm"
                              onClick={() => {
                                const entry = ensureSandboxLedgerEntry(
                                  activeStatement.student.studentUniqueId,
                                  row.month
                                );
                                if (entry) {
                                  setStatementStudentId(null);
                                  onOpenCollectLedger?.(entry);
                                }
                              }}
                              className="h-6 px-2 text-[10.5px] bg-[#2864E8] hover:bg-[#1E4ED8] text-white cursor-pointer"
                            >
                              Collect
                            </Button>
                          ) : (
                            <span
                              className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                row.status === 'PAUSED'
                                  ? 'bg-amber-50 text-amber-700'
                                  : 'bg-emerald-50 text-emerald-700'
                              }`}
                            >
                              {row.status}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
      )}

      {mode === 'admission' && (
        <>
          {/* MODAL 5: TRANSFER STUDENT */}
          <Dialog
            open={Boolean(transferStudentObj)}
            onOpenChange={(open) => {
              if (!open) setTransferStudentId(null);
            }}
          >
            <DialogContent className={STUDENT_MODAL_DIALOG_CLS}>
              {transferStudentObj && (
                <form onSubmit={handleTransferSubmit} className="space-y-4 text-left">
                  <DialogHeader className="pb-2 border-b border-slate-100">
                    <DialogTitle className="text-base font-bold text-slate-900">
                      Transfer Student — {transferStudentObj.studentName}
                    </DialogTitle>
                    <DialogDescription className="text-xs text-slate-500">
                      Current: {transferStudentObj.className} ({transferStudentObj.batchName}) •{' '}
                      {getCleanBranchName(
                        transferStudentObj.branchId,
                        transferStudentObj.branchName
                      )}
                    </DialogDescription>
                  </DialogHeader>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <span className={STUDENT_MODAL_LABEL_CLS}>Target Branch</span>
                  <Select
                    value={transferForm.branchId}
                    onValueChange={(val) =>
                      setTransferForm((p) => ({ ...p, branchId: val, classId: '', batchId: '' }))
                    }
                  >
                    <SelectTrigger className={STUDENT_MODAL_SELECT_CLS}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SANDBOX_FEE_BRANCHES.map((b) => (
                        <SelectItem key={b.id} value={b.id} className="text-xs">
                          {b.displayName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <span className={STUDENT_MODAL_LABEL_CLS}>Target Class</span>
                  <Select
                    value={transferForm.classId}
                    onValueChange={(val) =>
                      setTransferForm((p) => ({ ...p, classId: val, batchId: '' }))
                    }
                  >
                    <SelectTrigger className={STUDENT_MODAL_SELECT_CLS}>
                      <SelectValue placeholder="Class" />
                    </SelectTrigger>
                    <SelectContent>
                      {state.classes
                        .filter((c) => c.branchId === transferForm.branchId)
                        .map((c) => (
                          <SelectItem key={c.id} value={c.id} className="text-xs">
                            {c.name}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <span className={STUDENT_MODAL_LABEL_CLS}>Target Batch</span>
                  <Select
                    value={transferForm.batchId}
                    onValueChange={(val) => setTransferForm((p) => ({ ...p, batchId: val }))}
                  >
                    <SelectTrigger className={STUDENT_MODAL_SELECT_CLS}>
                      <SelectValue placeholder="Batch" />
                    </SelectTrigger>
                    <SelectContent>
                      {state.batches
                        .filter((b) => b.classId === transferForm.classId)
                        .map((b) => (
                          <SelectItem key={b.id} value={b.id} className="text-xs">
                            {b.name} (₹{b.monthlyFee}/mo)
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2 text-xs pt-2 border-t border-slate-100">
                <span className={STUDENT_MODAL_LABEL_CLS}>Fee Adjustment Policy</span>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'retain_scholarship', label: 'Keep Scholarship %' },
                    { id: 'standard', label: 'New Standard Fee' },
                    { id: 'custom', label: 'Custom Monthly ₹' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setTransferForm((p) => ({
                          ...p,
                          feeAdjustmentMode: opt.id as 'standard' | 'retain_scholarship' | 'custom',
                        }))
                      }
                      className={`py-2 px-2 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors ${
                        transferForm.feeAdjustmentMode === opt.id
                          ? 'bg-blue-50 border-[#2864E8] text-[#2864E8]'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {transferForm.feeAdjustmentMode === 'custom' && (
                  <input
                    type="number"
                    placeholder="Custom monthly fee (₹)"
                    value={transferForm.customMonthlyFee}
                    onChange={(e) =>
                      setTransferForm((p) => ({ ...p, customMonthlyFee: e.target.value }))
                    }
                    className={STUDENT_MODAL_MONO_INPUT_CLS}
                  />
                )}
              </div>

              <div>
                <span className={STUDENT_MODAL_LABEL_CLS}>Transfer Reason (Optional)</span>
                <input
                  placeholder="e.g. Promoted / Batch timing change"
                  value={transferForm.reason}
                  onChange={(e) => setTransferForm((p) => ({ ...p, reason: e.target.value }))}
                  className={STUDENT_MODAL_INPUT_CLS}
                />
              </div>

              <Button type="submit" disabled={!transferForm.batchId} className={STUDENT_MODAL_FOOTER_BTN_CLS}>
                <span>CONFIRM TRANSFER</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* MODAL 6: DELETE CONFIRMATION */}
      <AlertDialog
        open={Boolean(deleteTargetStudent)}
        onOpenChange={(open) => !open && setDeleteTargetStudent(null)}
      >
        <AlertDialogContent className="max-w-md rounded-2xl p-6 bg-white">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-base font-bold text-rose-600">
              Delete Sandbox Student?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs text-slate-600">
              Remove <strong>{deleteTargetStudent?.studentName}</strong> ({deleteTargetStudent?.studentUniqueId})
              and all associated sandbox ledgers, ID card, and attendance logs?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="text-xs">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (!deleteTargetStudent) return;
                deleteSandboxStudent(deleteTargetStudent.studentUniqueId);
                toast({
                  title: 'Student Deleted',
                  description: `${deleteTargetStudent.studentName} removed from Test ERP.`,
                });
                if (selectedProfileId === deleteTargetStudent.studentUniqueId) {
                  setSelectedProfileId(null);
                }
                setDeleteTargetStudent(null);
              }}
              className="bg-rose-600 hover:bg-rose-700 text-white text-xs"
            >
              Delete Student
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* MODAL 7: READ-ONLY AUTO-GENERATED STUDENT ID CARD POPUP */}
      <StudentIdCardPopupDialog
        card={idCardRecordToShow}
        open={Boolean(idCardRecordToShow)}
        onOpenChange={(open) => {
          if (!open) setIdCardStudentId(null);
        }}
      />
        </>
      )}
    </>
  );
}
