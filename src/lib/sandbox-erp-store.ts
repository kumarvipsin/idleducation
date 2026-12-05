'use client';

import { useCallback, useEffect, useState } from 'react';
import { CANONICAL_BRANCHES } from '@/lib/branch-utils';

export type SandboxAttendanceStatus = 'Present' | 'Late' | 'Absent' | 'Leave';
export type SandboxFeeStatus = 'PAID' | 'PARTIAL' | 'PENDING' | 'OVERDUE';
export type SandboxPaymentMode = 'Cash' | 'UPI' | 'Online' | 'Card';

export const SANDBOX_BRANCHES = CANONICAL_BRANCHES;
export const SANDBOX_FEE_BRANCHES = CANONICAL_BRANCHES.filter(
  (b) => b.id !== 'online' && b.id !== 'rohini'
);

export type SandboxFeeType = 'monthly' | 'yearly_package';
export type SandboxStudentStatus = 'active' | 'disabled';

export interface SandboxStatusTransition {
  month: string; // YYYY-MM
  status: SandboxStudentStatus;
  updatedAt: string;
}

export interface SandboxAdditionalSubject {
  id: string;
  name: string;
  fee: number;
  addedMonth: string; // YYYY-MM
  removedMonth?: string;
  status: 'active' | 'removed';
  addedAt?: string;
  removedAt?: string;
}

export interface SandboxTransferRecord {
  id: string;
  fromBranchId: string;
  toBranchId: string;
  fromClassId: string;
  toClassId: string;
  fromBatchId: string;
  toBatchId: string;
  transferDate: string;
  effectiveMonth: string;
  reason?: string;
  previousNetFee?: number;
  newNetFee?: number;
}

export interface SandboxTeacher {
  id: string;
  name: string;
  phone?: string;
  qualification: string;
  experience?: string;
  primarySubject: string;
  branchId?: string;
  createdAt?: string;
}

export interface SandboxClass {
  id: string;
  name: string; // e.g. "Class 9"
  division?: string; // Class Title e.g. "CBSE", "FOUNDATION"
  branchId: string;
  branchName: string;
  academicSession: string; // e.g. "2026-27"
  order?: number | '';
  createdAt: string;
}

export type SandboxScheduleDays = 'MWF' | 'TTS';

export interface SandboxSubjectTeacherMap {
  subjectName: string;
  teacherId: string;
  teacherName: string;
  teacherQualification: string;
  slotTime: string;
  scheduleDays?: SandboxScheduleDays | '';
}

export function formatSandboxSlotTiming(
  slotTime?: string,
  scheduleDays?: SandboxScheduleDays | ''
): string {
  const time = (slotTime || '').trim();
  const days = (scheduleDays || '').trim();
  if (time && days) {
    return new RegExp(`\\b${days}\\b`, 'i').test(time) ? time : `${time} • ${days}`;
  }
  return time || days;
}

export interface SandboxBatch {
  id: string;
  classId: string;
  branchId: string;
  name: string; // e.g. "Alpha", "Batch A1"
  startDate?: string; // DD-MM-YYYY
  endDate?: string; // DD-MM-YYYY
  duration?: string; // e.g. "01 Apr 2026 – 31 Mar 2027"
  classTime: string; // e.g. "4:00 - 6:00 PM"
  order?: number | '';
  monthlyFee: number;
  courseFee?: number; // yearly fee
  subjects: string[];
  subjectsOrderLocked?: boolean;
  subjectTeachers?: SandboxSubjectTeacherMap[];
  createdAt: string;
}

const SUBJECT_CANONICAL_PATTERNS: RegExp[] = [
  /^(math|maths|mathematics)\b/i,
  /^(sci|science)\b/i,
  /^(eng|english)\b/i,
  /^(soc|sst|social\s*(studies|science)|socil)\b/i,
];

function subjectCanonicalRank(subjectName: string): number {
  const trimmed = (subjectName || '').trim();
  const idx = SUBJECT_CANONICAL_PATTERNS.findIndex((re) => re.test(trimmed));
  return idx === -1 ? 999 : idx;
}

/** Arranges subjects in default Maths -> Science -> English -> Social Studies order while preserving extra subjects' relative order. */
export function sortSandboxSubjectsCanonical(subjects: string[]): string[] {
  return subjects
    .map((name, index) => ({
      name: (name || '').trim(),
      index,
      rank: subjectCanonicalRank(name),
    }))
    .filter((item) => item.name.length > 0)
    .sort((a, b) => (a.rank !== b.rank ? a.rank - b.rank : a.index - b.index))
    .map((item) => item.name);
}

export function getOrderedSandboxBatchSubjects(
  batch?: Pick<SandboxBatch, 'subjects' | 'subjectsOrderLocked'> | null
): string[] {
  const list = batch?.subjects || [];
  if (list.length === 0) return [];
  return batch?.subjectsOrderLocked ? list : sortSandboxSubjectsCanonical(list);
}

export interface SandboxAdmissionRecord {
  studentUniqueId: string;
  studentName: string;
  fatherName: string;
  motherName: string;
  dob: string;
  gender: 'Male' | 'Female' | 'Other';
  bloodGroup: string;
  phone: string;
  fatherPhone: string;
  address: string;
  photoDataUrl?: string | null;
  branchId: string;
  branchName: string;
  classId: string;
  className: string;
  classDivision?: string;
  batchId: string;
  batchName: string;
  session: string;
  durationMonths: number;
  durationLabel: string;
  classTimeLabel: string;
  subjects: string[];
  subjectTeachers: SandboxSubjectTeacherMap[];
  joiningDate: string; // YYYY-MM-DD
  validTillDate: string; // YYYY-MM-DD
  dueDayOfMonth: number;
  monthlyFee: number;
  discountPercent: number;
  discountAmount?: number;
  feeType?: SandboxFeeType;
  yearlyCourseMonths?: number;
  yearlyStandardFee?: number;
  totalYearlyFee?: number;
  netMonthlyFee: number;
  status?: SandboxStudentStatus;
  statusHistory?: SandboxStatusTransition[];
  additionalSubjects?: SandboxAdditionalSubject[];
  transferHistory?: SandboxTransferRecord[];
  admissionSession?: string;
  mode?: string;
  fatherOccupation?: string;
  motherOccupation?: string;
  motherPhone?: string;
  aadharNumber?: string;
  apaarId?: string;
  board?: string;
  medium?: string;
  email?: string;
  stateName?: string;
  city?: string;
  pincode?: string;
  emergencyContact?: string;
  previousSchool?: string;
  previousPercentage?: string;
  scholarshipTest?: string;
  createdAt: string;
}

export interface SandboxIdCardRecord {
  studentUniqueId: string;
  studentName: string;
  fatherName: string;
  applyFor: string;
  classCourse: string;
  branch: string;
  dob: string;
  joiningDate?: string;
  phone: string;
  bloodGroup: string;
  validTill: string;
  photoDataUrl?: string | null;
  generatedAt: string;
}

export interface SandboxFeeLedgerEntry {
  id: string;
  studentUniqueId: string;
  branchId: string;
  className: string;
  courseName: string;
  month: string; // YYYY-MM
  monthLabel: string;
  dueDate: string; // YYYY-MM-DD
  feeKind: 'Monthly Tuition';
  baseAmount: number;
  discountAmount: number;
  additionalSubjectFee?: number;
  netPayable: number;
  paidAmount: number;
  balanceAmount: number;
  status: SandboxFeeStatus;
  lastReceiptNo?: string;
  lastPaymentDate?: string;
  lastPaymentMode?: SandboxPaymentMode;
}

export interface SandboxFeePayment {
  id: string;
  receiptNo: string;
  ledgerId: string;
  studentUniqueId: string;
  studentName: string;
  className: string;
  courseName: string;
  branchId?: string;
  branchName: string;
  month?: string;
  monthLabel: string;
  amount: number;
  mode: SandboxPaymentMode;
  paymentDate: string;
  notes?: string;
  createdAt: string;
}

export interface SandboxAttendanceRecord {
  id: string;
  studentUniqueId: string;
  branchId: string;
  className: string;
  courseName: string;
  date: string; // YYYY-MM-DD
  scheduledTime: string;
  inTime: string; // HH:mm 24h or '-'
  outTime: string; // HH:mm 24h or '-'
  status: SandboxAttendanceStatus;
  remarks?: string;
}

export interface SandboxErpState {
  version: number;
  nextSerial: number;
  classes: SandboxClass[];
  batches: SandboxBatch[];
  teachers: SandboxTeacher[];
  admissions: SandboxAdmissionRecord[];
  idCards: SandboxIdCardRecord[];
  feeLedgers: SandboxFeeLedgerEntry[];
  feePayments: SandboxFeePayment[];
  attendanceLogs: SandboxAttendanceRecord[];
}

export interface AdmitSandboxStudentInput {
  customUniqueId?: string;
  studentName: string;
  fatherName: string;
  motherName?: string;
  dob: string;
  gender?: 'Male' | 'Female' | 'Other';
  bloodGroup?: string;
  phone: string;
  fatherPhone?: string;
  address: string;
  photoDataUrl?: string | null;
  batchId: string;
  joiningDate: string;
  dueDayOfMonth?: number;
  feeType?: SandboxFeeType;
  yearlyCourseMonths?: number;
  yearlyStandardFee?: number;
  totalYearlyFee?: number;
  discountPercent?: number;
  discountAmount?: number;
  subjects?: string[];
  additionalSubjects?: SandboxAdditionalSubject[];
  admissionSession?: string;
  mode?: string;
  fatherOccupation?: string;
  motherOccupation?: string;
  motherPhone?: string;
  aadharNumber?: string;
  apaarId?: string;
  board?: string;
  medium?: string;
  email?: string;
  stateName?: string;
  city?: string;
  pincode?: string;
  emergencyContact?: string;
  previousSchool?: string;
  previousPercentage?: string;
  scholarshipTest?: string;
}

export interface UpdateSandboxStudentInput {
  newUniqueId?: string;
  studentName: string;
  fatherName: string;
  motherName?: string;
  dob: string;
  gender?: 'Male' | 'Female' | 'Other';
  bloodGroup?: string;
  phone: string;
  fatherPhone?: string;
  address: string;
  photoDataUrl?: string | null;
  batchId: string;
  joiningDate: string;
  dueDayOfMonth: number;
  feeType: SandboxFeeType;
  yearlyCourseMonths?: number;
  yearlyStandardFee?: number;
  totalYearlyFee?: number;
  discountPercent: number;
  discountAmount: number;
  subjects: string[];
  additionalSubjects: SandboxAdditionalSubject[];
  validTillDate?: string;
  durationLabel?: string;
  classTimeLabel?: string;
  subjectTeachers?: SandboxSubjectTeacherMap[];
  status?: SandboxStudentStatus;
  admissionSession?: string;
  mode?: string;
  fatherOccupation?: string;
  motherOccupation?: string;
  motherPhone?: string;
  aadharNumber?: string;
  apaarId?: string;
  board?: string;
  medium?: string;
  email?: string;
  stateName?: string;
  city?: string;
  pincode?: string;
  emergencyContact?: string;
  previousSchool?: string;
  previousPercentage?: string;
  scholarshipTest?: string;
}

export interface SandboxFeeStatementRow {
  month: string;
  monthLabel: string;
  dueDate: string;
  baseAmount: number;
  discountAmount: number;
  additionalSubjectFee: number;
  netDueAmount: number;
  paidAmount: number;
  balanceAmount: number;
  receiptNo?: string;
  lastPaymentDate?: string;
  status: SandboxFeeStatus | 'PAUSED';
  ledgerId?: string;
}

export interface SandboxStudentFeeStatement {
  student: SandboxAdmissionRecord;
  startMonthLabel: string;
  endMonthLabel: string;
  totalMonths: number;
  rows: SandboxFeeStatementRow[];
  totals: {
    totalBilled: number;
    totalDiscounts: number;
    totalAdditional: number;
    totalPaid: number;
    totalBalance: number;
    activeMonthsCount: number;
    pausedMonthsCount: number;
    paidMonthsCount: number;
    pendingMonthsCount: number;
  };
}

export interface AdmitSandboxResult {
  admission: SandboxAdmissionRecord;
  idCard: SandboxIdCardRecord;
  feeEntriesCreated: number;
  attendanceEntryCreated: boolean;
  assignedTeachers: SandboxSubjectTeacherMap[];
}

const LEGACY_KEYS = ['idl_sandbox_erp_v1', 'idl_sandbox_erp_v2'];
const STORAGE_KEY = 'idl_sandbox_erp_v3';
const BROADCAST_NAME = 'idl-sandbox-erp-sync';
const SAME_TAB_EVENT = 'idl-sandbox-erp-updated';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getCurrentYYYYMM(): string {
  return new Date().toISOString().slice(0, 7);
}

export function formatMonthLabel(ym: string): string {
  const [y, m] = ym.split('-').map(Number);
  if (!y || !m || m < 1 || m > 12) return ym;
  return `${MONTH_NAMES[m - 1]} ${y}`;
}

export function addMonthsIsoDate(isoDate: string, monthsToAdd: number): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  d.setMonth(d.getMonth() + monthsToAdd);
  return d.toISOString().slice(0, 10);
}

export function addMonthsYYYYMM(ym: string, offset: number): string {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(y, (m || 1) - 1 + offset, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function clampDueDate(ym: string, dueDay: number): string {
  const [y, m] = ym.split('-').map(Number);
  const lastDay = new Date(y, m, 0).getDate();
  const safeDay = Math.min(Math.max(1, dueDay), lastDay);
  return `${ym}-${String(safeDay).padStart(2, '0')}`;
}

export function formatDateShort(isoDate: string): string {
  if (!isoDate) return '—';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const [y, m, d] = parts;
  const monthIdx = Number(m) - 1;
  return `${d} ${MONTH_NAMES[monthIdx] || m} ${y}`;
}

export function formatDisplayDdMmYyyy(dateStr?: string): string {
  if (!dateStr) return '—';
  const pure = dateStr.split('T')[0];
  const parts = pure.split('-');
  if (parts.length === 3 && parts[0].length === 4) {
    return `${parts[2]}-${parts[1]}-${parts[0]}`;
  }
  return pure;
}

export function getSandboxOverdueDays(dueDateStr?: string): number {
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

export function formatDobForIdCard(isoOrSlash: string): string {
  if (!isoOrSlash) return '01/01/2010';
  if (isoOrSlash.includes('/')) return isoOrSlash;
  const parts = isoOrSlash.split('-');
  if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
  return isoOrSlash;
}

export function format12hTime(hhmm: string): string {
  if (!hhmm || hhmm === '-') return '—';
  if (hhmm.includes('AM') || hhmm.includes('PM')) return hhmm;
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  if (Number.isNaN(h)) return hhmm;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, '0')}:${mStr || '00'} ${suffix}`;
}

function parseStartEndFromClassTime(classTime: string): { inTime: string; outTime: string } {
  if (!classTime) return { inTime: '16:00', outTime: '18:00' };
  const matches = classTime.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/gi);
  if (!matches || matches.length === 0) return { inTime: '16:00', outTime: '18:00' };
  const to24 = (token: string, fallbackPeriod?: string) => {
    const m = token.trim().toUpperCase().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/);
    if (!m) return '16:00';
    let h = Number(m[1]);
    const min = m[2];
    const p = m[3] || fallbackPeriod;
    if (p === 'PM' && h < 12) h += 12;
    if (p === 'AM' && h === 12) h = 0;
    return `${String(h).padStart(2, '0')}:${min}`;
  };
  const lastPeriodMatch = classTime.toUpperCase().match(/(AM|PM)\s*$/);
  const trailingPeriod = lastPeriodMatch ? lastPeriodMatch[1] : undefined;
  const inTime = to24(matches[0], trailingPeriod);
  const outTime = matches[1] ? to24(matches[1], trailingPeriod) : '18:00';
  return { inTime, outTime };
}

function buildEmptyState(): SandboxErpState {
  return {
    version: 3,
    nextSerial: 1,
    classes: [],
    batches: [],
    teachers: [],
    admissions: [],
    idCards: [],
    feeLedgers: [],
    feePayments: [],
    attendanceLogs: [],
  };
}

function readStoredState(): SandboxErpState {
  if (typeof window === 'undefined') {
    return buildEmptyState();
  }
  try {
    LEGACY_KEYS.forEach((k) => {
      if (window.localStorage.getItem(k) !== null) {
        window.localStorage.removeItem(k);
      }
    });

    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const empty = buildEmptyState();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(empty));
      return empty;
    }
    const parsed = JSON.parse(raw) as SandboxErpState;
    if (!parsed || parsed.version !== 3 || !Array.isArray(parsed.classes) || !Array.isArray(parsed.batches)) {
      const empty = buildEmptyState();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(empty));
      return empty;
    }
    return parsed;
  } catch {
    return buildEmptyState();
  }
}

function stripDuplicateIdCardPhotos(nextState: SandboxErpState): SandboxErpState {
  const admPhotoIds = new Set(
    nextState.admissions
      .filter((a) => Boolean(a.photoDataUrl))
      .map((a) => a.studentUniqueId)
  );
  let changed = false;
  const nextIdCards = nextState.idCards.map((c) => {
    if (c.photoDataUrl && admPhotoIds.has(c.studentUniqueId)) {
      changed = true;
      return { ...c, photoDataUrl: null };
    }
    return c;
  });
  return changed ? { ...nextState, idCards: nextIdCards } : nextState;
}

export async function compressSandboxStudentPhoto(
  file: Blob,
  maxDimension = 360,
  quality = 0.8
): Promise<string> {
  if (typeof window === 'undefined') return '';
  const objectUrl = URL.createObjectURL(file);
  try {
    return await compressImageSourceToDataUrl(objectUrl, maxDimension, quality);
  } catch {
    return await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : '');
      reader.onerror = () => resolve('');
      reader.readAsDataURL(file);
    });
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function compressImageSourceToDataUrl(
  src: string,
  maxDimension = 360,
  quality = 0.8
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const width = img.naturalWidth || img.width;
      const height = img.naturalHeight || img.height;
      if (!width || !height) {
        reject(new Error('Invalid image dimensions'));
        return;
      }
      const scale = Math.min(1, maxDimension / Math.max(width, height));
      const targetW = Math.max(1, Math.round(width * scale));
      const targetH = Math.max(1, Math.round(height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas context unavailable'));
        return;
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, targetW, targetH);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, targetW, targetH);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => reject(new Error('Failed to load image for compression'));
    img.src = src;
  });
}

function persistState(nextState: SandboxErpState): void {
  if (typeof window === 'undefined') return;
  const compacted = stripDuplicateIdCardPhotos(nextState);
  const broadcast = () => {
    window.dispatchEvent(new CustomEvent(SAME_TAB_EVENT));
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(BROADCAST_NAME);
      ch.postMessage({ type: 'updated', ts: Date.now() });
      ch.close();
    }
  };

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(compacted));
    broadcast();
    return;
  } catch (err) {
    const isQuotaError =
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' || err.code === 22 || err.name === 'NS_ERROR_DOM_QUOTA_REACHED');
    if (!isQuotaError) {
      console.warn('Sandbox storage persist warning:', err);
      return;
    }

    // Fallback under storage quota pressure: prune oversized (>80KB) uncompacted photos starting from oldest entries
    const trimmedAdmissions = compacted.admissions.map((adm, idx) =>
      idx > 0 && adm.photoDataUrl && adm.photoDataUrl.length > 80_000
        ? { ...adm, photoDataUrl: null }
        : adm
    );
    const trimmedState: SandboxErpState = {
      ...compacted,
      idCards: compacted.idCards.map((c, idx) =>
        idx > 0 && c.photoDataUrl && c.photoDataUrl.length > 80_000
          ? { ...c, photoDataUrl: null }
          : c
      ),
      admissions: trimmedAdmissions,
    };

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmedState));
      broadcast();
      return;
    } catch {
      // Final fallback: save records without raw base64 blobs rather than crashing submission
      const minimalState: SandboxErpState = {
        ...trimmedState,
        admissions: trimmedState.admissions.map((adm) => ({ ...adm, photoDataUrl: null })),
        idCards: trimmedState.idCards.map((c) => ({ ...c, photoDataUrl: null })),
      };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(minimalState));
        broadcast();
      } catch (finalErr) {
        console.warn('Sandbox storage quota exceeded cleanly handled:', finalErr);
      }
    }
  }
}

export function previewNextUniqueId(state: SandboxErpState): string {
  return `IDL-2026-${String(state.nextSerial).padStart(3, '0')}`;
}

export function addSandboxClass(input: {
  name: string;
  division?: string;
  branchId: string;
  academicSession?: string;
  order?: number | '';
}): SandboxClass {
  const current = readStoredState();
  const branchMeta = SANDBOX_BRANCHES.find((b) => b.id === input.branchId);
  const newClass: SandboxClass = {
    id: `CLS-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: input.name.trim(),
    division: (input.division || '').trim().toUpperCase(),
    branchId: input.branchId,
    branchName: branchMeta?.adminLabel || input.branchId,
    academicSession: (input.academicSession || '2026-27').trim(),
    order: input.order === '' || input.order === undefined ? '' : Number(input.order),
    createdAt: new Date().toISOString(),
  };

  persistState({
    ...current,
    classes: [...current.classes, newClass],
  });
  return newClass;
}

export function updateSandboxClass(
  classId: string,
  input: {
    name: string;
    division?: string;
    branchId: string;
    academicSession?: string;
    order?: number | '';
  }
): void {
  const current = readStoredState();
  const branchMeta = SANDBOX_BRANCHES.find((b) => b.id === input.branchId);
  persistState({
    ...current,
    classes: current.classes.map((c) =>
      c.id === classId
        ? {
            ...c,
            name: input.name.trim(),
            division: (input.division || '').trim().toUpperCase(),
            branchId: input.branchId,
            branchName: branchMeta?.adminLabel || input.branchId,
            academicSession: (input.academicSession || '2026-27').trim(),
            order: input.order === '' || input.order === undefined ? '' : Number(input.order),
          }
        : c
    ),
  });
}

export function deleteSandboxClass(classId: string): void {
  const current = readStoredState();
  persistState({
    ...current,
    classes: current.classes.filter((c) => c.id !== classId),
    batches: current.batches.filter((b) => b.classId !== classId),
  });
}

export function addSandboxBatch(input: {
  classId: string;
  branchId: string;
  name: string;
  startDate?: string;
  endDate?: string;
  duration?: string;
  classTime: string;
  order?: number | '';
  monthlyFee: number;
  courseFee?: number;
  subjects: string[];
  subjectsOrderLocked?: boolean;
  subjectTeachers?: SandboxSubjectTeacherMap[];
}): SandboxBatch {
  const current = readStoredState();
  const normalizedMappings = (input.subjectTeachers || []).filter(
    (m) => m.teacherId && m.subjectName.trim()
  );
  const rawMergedSubjects = Array.from(
    new Set([
      ...(input.subjects || []).map((s) => s.trim()).filter(Boolean),
      ...normalizedMappings.map((m) => m.subjectName.trim()),
    ])
  );
  const mergedSubjects = input.subjectsOrderLocked
    ? rawMergedSubjects
    : sortSandboxSubjectsCanonical(rawMergedSubjects);

  const newBatch: SandboxBatch = {
    id: `BAT-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    classId: input.classId,
    branchId: input.branchId,
    name: input.name.trim(),
    startDate: input.startDate || '',
    endDate: input.endDate || '',
    duration: input.duration || '',
    classTime: (input.classTime || '').trim(),
    order: input.order === '' || input.order === undefined ? '' : Number(input.order),
    monthlyFee: Math.max(0, Number(input.monthlyFee) || 0),
    courseFee: Math.max(0, Number(input.courseFee) || 0),
    subjects: mergedSubjects,
    subjectsOrderLocked: Boolean(input.subjectsOrderLocked),
    subjectTeachers: normalizedMappings,
    createdAt: new Date().toISOString(),
  };

  persistState({
    ...current,
    batches: [...current.batches, newBatch],
  });
  return newBatch;
}

export function updateSandboxBatch(
  batchId: string,
  input: {
    classId: string;
    branchId: string;
    name: string;
    startDate?: string;
    endDate?: string;
    duration?: string;
    classTime: string;
    order?: number | '';
    monthlyFee: number;
    courseFee?: number;
    subjects: string[];
    subjectsOrderLocked?: boolean;
    subjectTeachers?: SandboxSubjectTeacherMap[];
  }
): void {
  const current = readStoredState();
  const normalizedMappings = (input.subjectTeachers || []).filter(
    (m) => m.teacherId && m.subjectName.trim()
  );
  const rawMergedSubjects = Array.from(
    new Set([
      ...(input.subjects || []).map((s) => s.trim()).filter(Boolean),
      ...normalizedMappings.map((m) => m.subjectName.trim()),
    ])
  );
  const mergedSubjects = input.subjectsOrderLocked
    ? rawMergedSubjects
    : sortSandboxSubjectsCanonical(rawMergedSubjects);

  persistState({
    ...current,
    batches: current.batches.map((b) =>
      b.id === batchId
        ? {
            ...b,
            classId: input.classId,
            branchId: input.branchId,
            name: input.name.trim(),
            startDate: input.startDate || '',
            endDate: input.endDate || '',
            duration: input.duration || '',
            classTime: (input.classTime || '').trim(),
            order: input.order === '' || input.order === undefined ? '' : Number(input.order),
            monthlyFee: Math.max(0, Number(input.monthlyFee) || 0),
            courseFee: Math.max(0, Number(input.courseFee) || 0),
            subjects: mergedSubjects,
            subjectsOrderLocked: Boolean(input.subjectsOrderLocked),
            subjectTeachers: normalizedMappings,
          }
        : b
    ),
    admissions: current.admissions.map((adm) =>
      adm.batchId === batchId
        ? {
            ...adm,
            batchName: input.name.trim(),
            classTimeLabel: (input.classTime || adm.classTimeLabel).trim(),
            subjects: mergedSubjects,
            subjectTeachers: normalizedMappings,
          }
        : adm
    ),
  });
}

export function deleteSandboxBatch(batchId: string): void {
  const current = readStoredState();
  persistState({
    ...current,
    batches: current.batches.filter((b) => b.id !== batchId),
  });
}

export function addSandboxTeacher(input: {
  name: string;
  primarySubject: string;
  phone?: string;
  qualification?: string;
  experience?: string;
  branchId?: string;
}): SandboxTeacher {
  const current = readStoredState();
  const nextIndex = current.teachers.length + 1;
  const teacher: SandboxTeacher = {
    id: `TCH-${String(nextIndex).padStart(2, '0')}-${Date.now().toString().slice(-3)}`,
    name: input.name.trim(),
    phone: (input.phone || '').trim(),
    primarySubject: input.primarySubject.trim(),
    qualification: (input.qualification || '').trim(),
    experience: (input.experience || '').trim(),
    branchId: input.branchId || 'all',
    createdAt: new Date().toISOString(),
  };

  persistState({
    ...current,
    teachers: [...current.teachers, teacher],
  });
  return teacher;
}

export function updateSandboxTeacher(
  teacherId: string,
  input: {
    name: string;
    primarySubject: string;
    phone?: string;
    qualification?: string;
    experience?: string;
    branchId?: string;
  }
): SandboxTeacher | null {
  const current = readStoredState();
  const existing = current.teachers.find((t) => t.id === teacherId);
  if (!existing) return null;

  const updated: SandboxTeacher = {
    ...existing,
    name: input.name.trim(),
    primarySubject: input.primarySubject.trim(),
    phone: (input.phone || '').trim(),
    qualification: (input.qualification || '').trim(),
    experience: (input.experience ?? existing.experience ?? '').trim(),
    branchId: input.branchId || 'all',
  };

  persistState({
    ...current,
    teachers: current.teachers.map((t) => (t.id === teacherId ? updated : t)),
    batches: current.batches.map((b) => ({
      ...b,
      subjectTeachers: (b.subjectTeachers || []).map((st) =>
        st.teacherId === teacherId
          ? {
              ...st,
              teacherName: updated.name,
              teacherQualification: updated.qualification || 'Faculty',
            }
          : st
      ),
    })),
    admissions: current.admissions.map((adm) => ({
      ...adm,
      subjectTeachers: adm.subjectTeachers.map((st) =>
        st.teacherId === teacherId
          ? {
              ...st,
              teacherName: updated.name,
              teacherQualification: updated.qualification || 'Faculty',
            }
          : st
      ),
    })),
  });

  return updated;
}

export function deleteSandboxTeacher(teacherId: string): void {
  const current = readStoredState();
  persistState({
    ...current,
    teachers: current.teachers.filter((t) => t.id !== teacherId),
    batches: current.batches.map((b) => ({
      ...b,
      subjectTeachers: (b.subjectTeachers || []).filter((st) => st.teacherId !== teacherId),
    })),
    admissions: current.admissions.map((adm) => ({
      ...adm,
      subjectTeachers: adm.subjectTeachers.filter((st) => st.teacherId !== teacherId),
    })),
  });
}

export function getSandboxStudentStatusForMonth(
  student: SandboxAdmissionRecord,
  month: string
): SandboxStudentStatus {
  if (student.statusHistory && student.statusHistory.length > 0) {
    const sorted = [...student.statusHistory].sort((a, b) => {
      const mCmp = b.month.localeCompare(a.month);
      if (mCmp !== 0) return mCmp;
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
    const entry = sorted.find((e) => e.month <= month);
    if (entry) return entry.status;
    const oldest = sorted[sorted.length - 1];
    if (month < oldest.month) return 'active';
  }
  return student.status || 'active';
}

export function getActiveSandboxAdditionalSubjectsForMonth(
  student: SandboxAdmissionRecord,
  month: string
): SandboxAdditionalSubject[] {
  if (!student.additionalSubjects || student.additionalSubjects.length === 0) return [];
  return student.additionalSubjects.filter((sub) => {
    if (sub.addedMonth && sub.addedMonth > month) return false;
    if (sub.removedMonth && sub.removedMonth <= month) return false;
    if (!sub.removedMonth && sub.status === 'removed') return false;
    return true;
  });
}

export function computeSandboxMonthlyBreakdown(
  admission: Pick<
    SandboxAdmissionRecord,
    'monthlyFee' | 'discountPercent' | 'discountAmount' | 'additionalSubjects' | 'netMonthlyFee'
  >,
  month: string
): {
  baseFee: number;
  discountAmount: number;
  discountPercent: number;
  addlFee: number;
  netPayable: number;
} {
  const baseFee = Number(admission.monthlyFee || 0);
  const resolvedDiscount =
    admission.discountAmount !== undefined
      ? Math.min(baseFee, Math.max(0, Number(admission.discountAmount) || 0))
      : Math.min(baseFee, Math.round((baseFee * Number(admission.discountPercent || 0)) / 100));
  const resolvedPct =
    baseFee > 0 ? Number(((resolvedDiscount / baseFee) * 100).toFixed(1)) : Number(admission.discountPercent || 0);
  const activeAddl = (admission.additionalSubjects || []).filter((sub) => {
    if (sub.addedMonth && sub.addedMonth > month) return false;
    if (sub.removedMonth && sub.removedMonth <= month) return false;
    if (!sub.removedMonth && sub.status === 'removed') return false;
    return true;
  });
  const addlFee = activeAddl.reduce((sum, s) => sum + Math.max(0, Number(s.fee) || 0), 0);
  const netPayable = Math.max(0, baseFee - resolvedDiscount) + addlFee;
  return {
    baseFee,
    discountAmount: resolvedDiscount,
    discountPercent: resolvedPct,
    addlFee,
    netPayable,
  };
}

function generateSandboxIdCardRecord(
  admission: SandboxAdmissionRecord,
  cls: Pick<SandboxClass, 'name' | 'division'>,
  batchName: string
): SandboxIdCardRecord {
  return {
    studentUniqueId: admission.studentUniqueId,
    studentName: admission.studentName,
    fatherName: admission.fatherName,
    applyFor: cls.division ? `${cls.name} (${cls.division})` : cls.name,
    classCourse: `${cls.name} (${batchName})`,
    branch: admission.branchName,
    dob: formatDobForIdCard(admission.dob),
    joiningDate: formatDobForIdCard(admission.joiningDate),
    phone: admission.phone,
    bloodGroup: admission.bloodGroup,
    validTill: formatDateShort(admission.validTillDate),
    photoDataUrl: null,
    generatedAt: admission.createdAt,
  };
}

function buildSandboxLedgerEntryForMonth(
  admission: SandboxAdmissionRecord,
  month: string,
  existing?: SandboxFeeLedgerEntry
): SandboxFeeLedgerEntry {
  const dueDate = clampDueDate(month, admission.dueDayOfMonth || 10);
  const todayIso = getTodayIsoDate();
  const statusForMonth = getSandboxStudentStatusForMonth(admission, month);
  const breakdown = computeSandboxMonthlyBreakdown(admission, month);

  const effectiveNet = statusForMonth === 'disabled' ? 0 : breakdown.netPayable;
  const paidAmount = existing?.paidAmount || 0;
  const balanceAmount = Math.max(0, effectiveNet - paidAmount);
  const ledgerStatus: SandboxFeeStatus =
    balanceAmount === 0
      ? 'PAID'
      : paidAmount > 0
        ? 'PARTIAL'
        : dueDate < todayIso
          ? 'OVERDUE'
          : 'PENDING';

  return {
    id: existing?.id || `LED-${admission.studentUniqueId}-${month}`,
    studentUniqueId: admission.studentUniqueId,
    branchId: admission.branchId,
    className: admission.className,
    courseName: admission.batchName,
    month,
    monthLabel: formatMonthLabel(month),
    dueDate,
    feeKind: 'Monthly Tuition',
    baseAmount: breakdown.baseFee,
    discountAmount: breakdown.discountAmount,
    additionalSubjectFee: breakdown.addlFee,
    netPayable: effectiveNet,
    paidAmount,
    balanceAmount,
    status: ledgerStatus,
    lastReceiptNo: existing?.lastReceiptNo,
    lastPaymentDate: existing?.lastPaymentDate,
    lastPaymentMode: existing?.lastPaymentMode,
  };
}

export function projectSandboxLedgersForMonth(
  state: SandboxErpState,
  month: string,
  branchId = 'all'
): SandboxFeeLedgerEntry[] {
  const existingByStudent = new Map<string, SandboxFeeLedgerEntry>();
  state.feeLedgers
    .filter((l) => l.month === month)
    .forEach((l) => existingByStudent.set(l.studentUniqueId, l));

  const projected: SandboxFeeLedgerEntry[] = [];
  state.admissions.forEach((adm) => {
    if (branchId !== 'all' && adm.branchId !== branchId) return;
    const joinMonth = (adm.joiningDate || '').slice(0, 7) || getCurrentYYYYMM();
    if (month < joinMonth) return;
    const existing = existingByStudent.get(adm.studentUniqueId);
    projected.push(existing || buildSandboxLedgerEntryForMonth(adm, month));
  });

  return projected;
}

export function buildSandboxStudentFeeStatement(
  state: SandboxErpState,
  studentUniqueId: string,
  endMonthInput?: string
): SandboxStudentFeeStatement | null {
  const student = state.admissions.find((a) => a.studentUniqueId === studentUniqueId);
  if (!student) return null;

  const startMonth = (student.joiningDate || '').slice(0, 7) || getCurrentYYYYMM();
  const fallbackEnd = endMonthInput || getCurrentYYYYMM();
  const endMonth = fallbackEnd >= startMonth ? fallbackEnd : startMonth;

  const existingByMonth = new Map<string, SandboxFeeLedgerEntry>();
  state.feeLedgers
    .filter((l) => l.studentUniqueId === studentUniqueId)
    .forEach((l) => existingByMonth.set(l.month, l));

  const rows: SandboxFeeStatementRow[] = [];
  let cursor = startMonth;
  let guard = 0;
  while (cursor <= endMonth && guard < 36) {
    const existing = existingByMonth.get(cursor);
    const computed = buildSandboxLedgerEntryForMonth(student, cursor, existing);
    const monthStatus = getSandboxStudentStatusForMonth(student, cursor);

    rows.push({
      month: cursor,
      monthLabel: formatMonthLabel(cursor),
      dueDate: existing?.dueDate || computed.dueDate,
      baseAmount: existing ? existing.baseAmount : computed.baseAmount,
      discountAmount: existing ? existing.discountAmount : computed.discountAmount,
      additionalSubjectFee:
        existing?.additionalSubjectFee !== undefined
          ? existing.additionalSubjectFee
          : (computed.additionalSubjectFee || 0),
      netDueAmount: monthStatus === 'disabled' ? 0 : existing ? existing.netPayable : computed.netPayable,
      paidAmount: existing?.paidAmount || 0,
      balanceAmount: monthStatus === 'disabled' ? 0 : existing ? existing.balanceAmount : computed.balanceAmount,
      receiptNo: existing?.lastReceiptNo,
      lastPaymentDate: existing?.lastPaymentDate,
      status: monthStatus === 'disabled' ? 'PAUSED' : computed.status,
      ledgerId: existing?.id,
    });

    cursor = addMonthsYYYYMM(cursor, 1);
    guard++;
  }

  const activeRows = rows.filter((r) => r.status !== 'PAUSED');
  const totals = {
    totalBilled: activeRows.reduce((s, r) => s + r.netDueAmount, 0),
    totalDiscounts: activeRows.reduce((s, r) => s + r.discountAmount, 0),
    totalAdditional: activeRows.reduce((s, r) => s + r.additionalSubjectFee, 0),
    totalPaid: rows.reduce((s, r) => s + r.paidAmount, 0),
    totalBalance: activeRows.reduce((s, r) => s + r.balanceAmount, 0),
    activeMonthsCount: activeRows.length,
    pausedMonthsCount: rows.length - activeRows.length,
    paidMonthsCount: activeRows.filter((r) => r.balanceAmount === 0 && r.netDueAmount > 0).length,
    pendingMonthsCount: activeRows.filter((r) => r.balanceAmount > 0).length,
  };

  return {
    student,
    startMonthLabel: formatMonthLabel(startMonth),
    endMonthLabel: formatMonthLabel(endMonth),
    totalMonths: rows.length,
    rows,
    totals,
  };
}

export function admitStudentAndConnectAll(input: AdmitSandboxStudentInput): AdmitSandboxResult | null {
  const current = readStoredState();
  const batch = current.batches.find((b) => b.id === input.batchId);
  if (!batch) return null;
  const cls = current.classes.find((c) => c.id === batch.classId);
  if (!cls) return null;

  const branchMeta = SANDBOX_BRANCHES.find((b) => b.id === batch.branchId);
  const customId = (input.customUniqueId || '').trim().toUpperCase();
  const uniqueId = customId || `IDL-2026-${String(current.nextSerial).padStart(3, '0')}`;
  const joiningDate = input.joiningDate || getTodayIsoDate();
  const dueDayOfMonth = Math.min(28, Math.max(1, input.dueDayOfMonth ?? 10));

  const feeType: SandboxFeeType = input.feeType || 'monthly';
  const cMonths = input.yearlyCourseMonths || 12;
  const baseMonthly = Math.max(0, Number(batch.monthlyFee || 0));
  const resolvedDiscountAmount =
    input.discountAmount !== undefined
      ? Math.min(baseMonthly, Math.max(0, Math.round(input.discountAmount)))
      : Math.min(baseMonthly, Math.round((baseMonthly * Math.min(100, Math.max(0, input.discountPercent ?? 0))) / 100));
  const discountPercent =
    baseMonthly > 0
      ? Number(((resolvedDiscountAmount / baseMonthly) * 100).toFixed(1))
      : Math.min(100, Math.max(0, input.discountPercent ?? 0));

  const additionalSubjects = (input.additionalSubjects || []).map((s) => ({
    ...s,
    addedMonth: s.addedMonth || joiningDate.slice(0, 7) || getCurrentYYYYMM(),
    status: s.status || 'active',
  }));
  const initialMonth = joiningDate.slice(0, 7) || getCurrentYYYYMM();
  const activeAddlFee = additionalSubjects
    .filter((s) => s.status !== 'removed')
    .reduce((sum, s) => sum + Math.max(0, Number(s.fee) || 0), 0);
  const netMonthlyFee = Math.max(0, baseMonthly - resolvedDiscountAmount) + activeAddlFee;

  const durationMonths = 12;
  const validTillDate = addMonthsIsoDate(joiningDate, durationMonths);
  const yearlyStd = input.yearlyStandardFee || batch.courseFee || baseMonthly * cMonths;
  const yearlyNet =
    input.totalYearlyFee !== undefined
      ? input.totalYearlyFee
      : Math.max(0, yearlyStd - resolvedDiscountAmount * cMonths);

  const enrolledSubjects =
    input.subjects && input.subjects.length > 0
      ? input.subjects
      : getOrderedSandboxBatchSubjects(batch);

  const admission: SandboxAdmissionRecord = {
    studentUniqueId: uniqueId,
    studentName: input.studentName.trim(),
    fatherName: input.fatherName.trim(),
    motherName: (input.motherName || '').trim(),
    dob: input.dob,
    gender: input.gender || 'Male',
    bloodGroup: (input.bloodGroup || 'O+').trim(),
    phone: input.phone.trim(),
    fatherPhone: (input.fatherPhone || input.phone).trim(),
    address: input.address.trim(),
    photoDataUrl: input.photoDataUrl || null,
    branchId: cls.branchId,
    branchName: branchMeta?.adminLabel || cls.branchName,
    classId: cls.id,
    className: cls.name,
    classDivision: cls.division,
    batchId: batch.id,
    batchName: batch.name,
    session: cls.academicSession || '2026-27',
    durationMonths,
    durationLabel: batch.duration || `${durationMonths} Months`,
    classTimeLabel: batch.classTime || '4:00 - 6:00 PM',
    subjects: enrolledSubjects,
    subjectTeachers: batch.subjectTeachers || [],
    joiningDate,
    validTillDate,
    dueDayOfMonth,
    monthlyFee: baseMonthly,
    discountPercent,
    discountAmount: resolvedDiscountAmount,
    feeType,
    yearlyCourseMonths: cMonths,
    yearlyStandardFee: yearlyStd,
    totalYearlyFee: yearlyNet,
    netMonthlyFee,
    status: 'active',
    statusHistory: [],
    additionalSubjects,
    transferHistory: [],
    admissionSession: input.admissionSession || cls.academicSession || '2026-2027',
    mode: input.mode || 'Offline Classroom',
    fatherOccupation: (input.fatherOccupation || '').trim(),
    motherOccupation: (input.motherOccupation || '').trim(),
    motherPhone: (input.motherPhone || '').trim(),
    aadharNumber: (input.aadharNumber || '').trim(),
    apaarId: (input.apaarId || '').trim().toUpperCase(),
    board: (input.board || '').trim(),
    medium: (input.medium || '').trim(),
    email: (input.email || '').trim().toLowerCase(),
    stateName: (input.stateName || '').trim(),
    city: (input.city || '').trim(),
    pincode: (input.pincode || '').trim(),
    emergencyContact: (input.emergencyContact || '').trim(),
    previousSchool: (input.previousSchool || '').trim(),
    previousPercentage: (input.previousPercentage || '').trim(),
    scholarshipTest: (input.scholarshipTest || '').trim(),
    createdAt: new Date().toISOString(),
  };

  const idCard = generateSandboxIdCardRecord(admission, cls, batch.name);

  const joinMonth = initialMonth;
  const nextMonth = addMonthsYYYYMM(joinMonth, 1);
  const joinLedger = buildSandboxLedgerEntryForMonth(admission, joinMonth);
  const nextLedger = buildSandboxLedgerEntryForMonth(admission, nextMonth);

  const todayIso = getTodayIsoDate();
  const parsedTimes = parseStartEndFromClassTime(admission.classTimeLabel);
  const initialAttendance: SandboxAttendanceRecord = {
    id: `ATT-${uniqueId}-${todayIso}`,
    studentUniqueId: uniqueId,
    branchId: admission.branchId,
    className: admission.className,
    courseName: admission.batchName,
    date: todayIso,
    scheduledTime: admission.classTimeLabel,
    inTime: parsedTimes.inTime,
    outTime: parsedTimes.outTime,
    status: 'Present',
    remarks: 'Auto-enrolled from admission',
  };

  persistState({
    ...current,
    nextSerial: customId ? current.nextSerial : current.nextSerial + 1,
    admissions: [admission, ...current.admissions],
    idCards: [idCard, ...current.idCards],
    feeLedgers: [joinLedger, nextLedger, ...current.feeLedgers],
    attendanceLogs: [initialAttendance, ...current.attendanceLogs],
  });

  return {
    admission,
    idCard,
    feeEntriesCreated: 2,
    attendanceEntryCreated: true,
    assignedTeachers: admission.subjectTeachers,
  };
}

export function ensureSandboxLedgerEntry(
  studentUniqueId: string,
  month: string
): SandboxFeeLedgerEntry | null {
  const current = readStoredState();
  const existing = current.feeLedgers.find(
    (l) => l.studentUniqueId === studentUniqueId && l.month === month
  );
  if (existing) return existing;

  const student = current.admissions.find((a) => a.studentUniqueId === studentUniqueId);
  if (!student) return null;

  const entry = buildSandboxLedgerEntryForMonth(student, month);
  persistState({
    ...current,
    feeLedgers: [entry, ...current.feeLedgers],
  });
  return entry;
}

export function updateSandboxStudent(
  studentUniqueId: string,
  input: UpdateSandboxStudentInput
): SandboxAdmissionRecord | null {
  const current = readStoredState();
  const existingIdx = current.admissions.findIndex((a) => a.studentUniqueId === studentUniqueId);
  if (existingIdx === -1) return null;

  const prev = current.admissions[existingIdx];
  const batch = current.batches.find((b) => b.id === input.batchId);
  const cls = batch ? current.classes.find((c) => c.id === batch.classId) : undefined;
  const branchMeta = batch
    ? SANDBOX_BRANCHES.find((b) => b.id === batch.branchId)
    : SANDBOX_BRANCHES.find((b) => b.id === prev.branchId);

  const nextId = (input.newUniqueId || '').trim().toUpperCase() || prev.studentUniqueId;
  const baseMonthly = batch ? Math.max(0, Number(batch.monthlyFee || 0)) : prev.monthlyFee;
  const resolvedDiscount = Math.min(baseMonthly, Math.max(0, Math.round(input.discountAmount || 0)));
  const resolvedPct =
    baseMonthly > 0 ? Number(((resolvedDiscount / baseMonthly) * 100).toFixed(1)) : input.discountPercent;
  const currentMonth = getCurrentYYYYMM();
  const activeAddlFee = (input.additionalSubjects || [])
    .filter((s) => s.status !== 'removed')
    .reduce((sum, s) => sum + Math.max(0, Number(s.fee) || 0), 0);
  const netMonthlyFee = Math.max(0, baseMonthly - resolvedDiscount) + activeAddlFee;

  const cMonths = input.yearlyCourseMonths || prev.yearlyCourseMonths || 12;
  const yearlyStd = input.yearlyStandardFee || batch?.courseFee || baseMonthly * cMonths;
  const totalYearlyFee =
    input.totalYearlyFee !== undefined
      ? input.totalYearlyFee
      : Math.max(0, yearlyStd - resolvedDiscount * cMonths);
  const joiningDate = input.joiningDate || prev.joiningDate;
  const validTillDate = input.validTillDate || addMonthsIsoDate(joiningDate, prev.durationMonths || 12);
  const nextStatus = input.status || prev.status || 'active';
  const prevEffectiveStatus = prev.status || 'active';
  const nextStatusHistory =
    input.status && input.status !== prevEffectiveStatus
      ? [
          ...(prev.statusHistory || []).filter((h) => h.month !== currentMonth),
          {
            month: currentMonth,
            status: input.status,
            updatedAt: new Date().toISOString(),
          },
        ]
      : prev.statusHistory;

  const updated: SandboxAdmissionRecord = {
    ...prev,
    studentUniqueId: nextId,
    studentName: input.studentName.trim(),
    fatherName: input.fatherName.trim(),
    motherName: (input.motherName || '').trim(),
    dob: input.dob,
    gender: input.gender || prev.gender,
    bloodGroup: (input.bloodGroup || prev.bloodGroup || 'O+').trim(),
    phone: input.phone.trim(),
    fatherPhone: (input.fatherPhone || input.phone).trim(),
    address: input.address.trim(),
    photoDataUrl: input.photoDataUrl !== undefined ? input.photoDataUrl : prev.photoDataUrl,
    branchId: cls?.branchId || prev.branchId,
    branchName: branchMeta?.adminLabel || cls?.branchName || prev.branchName,
    classId: cls?.id || prev.classId,
    className: cls?.name || prev.className,
    classDivision: cls?.division ?? prev.classDivision,
    batchId: batch?.id || prev.batchId,
    batchName: batch?.name || prev.batchName,
    session: cls?.academicSession || prev.session,
    durationLabel: input.durationLabel?.trim() || batch?.duration || prev.durationLabel,
    classTimeLabel: input.classTimeLabel?.trim() || batch?.classTime || prev.classTimeLabel,
    subjects: input.subjects,
    subjectTeachers:
      input.subjectTeachers !== undefined
        ? input.subjectTeachers
        : batch?.subjectTeachers || prev.subjectTeachers,
    joiningDate,
    validTillDate,
    dueDayOfMonth: Math.min(28, Math.max(1, input.dueDayOfMonth || prev.dueDayOfMonth || 10)),
    monthlyFee: baseMonthly,
    discountPercent: resolvedPct,
    discountAmount: resolvedDiscount,
    feeType: input.feeType,
    yearlyCourseMonths: cMonths,
    yearlyStandardFee: yearlyStd,
    totalYearlyFee,
    netMonthlyFee,
    status: nextStatus,
    statusHistory: nextStatusHistory,
    additionalSubjects: input.additionalSubjects,
    admissionSession: input.admissionSession ?? prev.admissionSession,
    mode: input.mode ?? prev.mode,
    fatherOccupation: input.fatherOccupation !== undefined ? input.fatherOccupation.trim() : prev.fatherOccupation,
    motherOccupation: input.motherOccupation !== undefined ? input.motherOccupation.trim() : prev.motherOccupation,
    motherPhone: input.motherPhone !== undefined ? input.motherPhone.trim() : prev.motherPhone,
    aadharNumber: input.aadharNumber !== undefined ? input.aadharNumber.trim() : prev.aadharNumber,
    apaarId: input.apaarId !== undefined ? input.apaarId.trim().toUpperCase() : prev.apaarId,
    board: input.board !== undefined ? input.board.trim() : prev.board,
    medium: input.medium !== undefined ? input.medium.trim() : prev.medium,
    email: input.email !== undefined ? input.email.trim().toLowerCase() : prev.email,
    stateName: input.stateName !== undefined ? input.stateName.trim() : prev.stateName,
    city: input.city !== undefined ? input.city.trim() : prev.city,
    pincode: input.pincode !== undefined ? input.pincode.trim() : prev.pincode,
    emergencyContact: input.emergencyContact !== undefined ? input.emergencyContact.trim() : prev.emergencyContact,
    previousSchool: input.previousSchool !== undefined ? input.previousSchool.trim() : prev.previousSchool,
    previousPercentage: input.previousPercentage !== undefined ? input.previousPercentage.trim() : prev.previousPercentage,
    scholarshipTest: input.scholarshipTest !== undefined ? input.scholarshipTest.trim() : prev.scholarshipTest,
  };

  const nextIdCard = generateSandboxIdCardRecord(
    updated,
    { name: updated.className, division: updated.classDivision },
    updated.batchName
  );

  const nextAdmissions = [...current.admissions];
  nextAdmissions[existingIdx] = updated;

  const hasIdCard = current.idCards.some((c) => c.studentUniqueId === studentUniqueId);
  const nextIdCards = hasIdCard
    ? current.idCards.map((c) => (c.studentUniqueId === studentUniqueId ? nextIdCard : c))
    : [nextIdCard, ...current.idCards];

  const nextLedgers = current.feeLedgers.map((l) => {
    if (l.studentUniqueId !== studentUniqueId) return l;
    if (l.paidAmount > 0 && l.month < currentMonth) {
      return { ...l, studentUniqueId: nextId };
    }
    return buildSandboxLedgerEntryForMonth(updated, l.month, {
      ...l,
      studentUniqueId: nextId,
    });
  });

  const nextPayments = current.feePayments.map((p) =>
    p.studentUniqueId === studentUniqueId
      ? {
          ...p,
          studentUniqueId: nextId,
          studentName: updated.studentName,
          className: updated.className,
          courseName: updated.batchName,
          branchName: updated.branchName,
        }
      : p
  );

  const nextAttendance = current.attendanceLogs.map((a) =>
    a.studentUniqueId === studentUniqueId
      ? {
          ...a,
          studentUniqueId: nextId,
          branchId: updated.branchId,
          className: updated.className,
          courseName: updated.batchName,
        }
      : a
  );

  persistState({
    ...current,
    admissions: nextAdmissions,
    idCards: nextIdCards,
    feeLedgers: nextLedgers,
    feePayments: nextPayments,
    attendanceLogs: nextAttendance,
  });

  return updated;
}

export function toggleSandboxStudentStatus(
  studentUniqueId: string,
  targetStatus: SandboxStudentStatus,
  effectiveMonth: string
): SandboxAdmissionRecord | null {
  const current = readStoredState();
  const idx = current.admissions.findIndex((a) => a.studentUniqueId === studentUniqueId);
  if (idx === -1) return null;

  const prev = current.admissions[idx];
  const nextTransition: SandboxStatusTransition = {
    month: effectiveMonth,
    status: targetStatus,
    updatedAt: new Date().toISOString(),
  };

  const filteredHistory = (prev.statusHistory || []).filter((h) => h.month !== effectiveMonth);
  const updated: SandboxAdmissionRecord = {
    ...prev,
    status: targetStatus,
    statusHistory: [...filteredHistory, nextTransition],
  };

  const nextAdmissions = [...current.admissions];
  nextAdmissions[idx] = updated;

  const nextLedgers = current.feeLedgers.map((l) => {
    if (l.studentUniqueId !== studentUniqueId || l.month < effectiveMonth) return l;
    if (l.paidAmount > 0 && targetStatus === 'disabled') return l;
    return buildSandboxLedgerEntryForMonth(updated, l.month, l);
  });

  persistState({
    ...current,
    admissions: nextAdmissions,
    feeLedgers: nextLedgers,
  });

  return updated;
}

export function transferSandboxStudent(
  studentUniqueId: string,
  params: {
    targetBranchId: string;
    targetClassId: string;
    targetBatchId: string;
    effectiveMonth: string;
    feeAdjustmentMode: 'standard' | 'retain_scholarship' | 'custom';
    customMonthlyFee?: number;
    reason?: string;
  }
): SandboxAdmissionRecord | null {
  const current = readStoredState();
  const idx = current.admissions.findIndex((a) => a.studentUniqueId === studentUniqueId);
  if (idx === -1) return null;

  const prev = current.admissions[idx];
  const targetBatch = current.batches.find((b) => b.id === params.targetBatchId);
  const targetClass = current.classes.find((c) => c.id === params.targetClassId);
  if (!targetBatch || !targetClass) return null;

  const branchMeta = SANDBOX_BRANCHES.find((b) => b.id === params.targetBranchId);
  const newMonthlyBase = Math.max(0, Number(targetBatch.monthlyFee || 0));

  let nextDiscountAmount = 0;
  let nextDiscountPercent = 0;
  if (params.feeAdjustmentMode === 'retain_scholarship') {
    nextDiscountPercent = prev.discountPercent || 0;
    nextDiscountAmount = Math.min(newMonthlyBase, Math.round((newMonthlyBase * nextDiscountPercent) / 100));
  } else if (params.feeAdjustmentMode === 'custom' && params.customMonthlyFee !== undefined) {
    const customFee = Math.max(0, params.customMonthlyFee);
    nextDiscountAmount = Math.max(0, newMonthlyBase - customFee);
    nextDiscountPercent =
      newMonthlyBase > 0 ? Number(((nextDiscountAmount / newMonthlyBase) * 100).toFixed(1)) : 0;
  }

  const addlFee = getActiveSandboxAdditionalSubjectsForMonth(prev, params.effectiveMonth).reduce(
    (sum, s) => sum + (Number(s.fee) || 0),
    0
  );
  const nextNetMonthlyFee = Math.max(0, newMonthlyBase - nextDiscountAmount) + addlFee;

  const transferRecord: SandboxTransferRecord = {
    id: `TRF-${Date.now()}`,
    fromBranchId: prev.branchId,
    toBranchId: params.targetBranchId,
    fromClassId: prev.classId,
    toClassId: targetClass.id,
    fromBatchId: prev.batchId,
    toBatchId: targetBatch.id,
    transferDate: getTodayIsoDate(),
    effectiveMonth: params.effectiveMonth,
    reason: (params.reason || '').trim(),
    previousNetFee: prev.netMonthlyFee,
    newNetFee: nextNetMonthlyFee,
  };

  const updated: SandboxAdmissionRecord = {
    ...prev,
    branchId: params.targetBranchId,
    branchName: branchMeta?.adminLabel || targetClass.branchName,
    classId: targetClass.id,
    className: targetClass.name,
    classDivision: targetClass.division,
    batchId: targetBatch.id,
    batchName: targetBatch.name,
    session: targetClass.academicSession || prev.session,
    classTimeLabel: targetBatch.classTime || prev.classTimeLabel,
    durationLabel: targetBatch.duration || prev.durationLabel,
    subjects: targetBatch.subjects || prev.subjects,
    subjectTeachers: targetBatch.subjectTeachers || [],
    monthlyFee: newMonthlyBase,
    discountAmount: nextDiscountAmount,
    discountPercent: nextDiscountPercent,
    netMonthlyFee: nextNetMonthlyFee,
    transferHistory: [...(prev.transferHistory || []), transferRecord],
  };

  const nextIdCard = generateSandboxIdCardRecord(
    updated,
    { name: updated.className, division: updated.classDivision },
    updated.batchName
  );

  const nextAdmissions = [...current.admissions];
  nextAdmissions[idx] = updated;

  const nextIdCards = current.idCards.map((c) =>
    c.studentUniqueId === studentUniqueId ? nextIdCard : c
  );

  const nextLedgers = current.feeLedgers.map((l) => {
    if (l.studentUniqueId !== studentUniqueId || l.month < params.effectiveMonth) return l;
    if (l.paidAmount > 0) return l;
    return buildSandboxLedgerEntryForMonth(updated, l.month, l);
  });

  persistState({
    ...current,
    admissions: nextAdmissions,
    idCards: nextIdCards,
    feeLedgers: nextLedgers,
  });

  return updated;
}

export function deleteSandboxStudent(studentUniqueId: string): void {
  const current = readStoredState();
  persistState({
    ...current,
    admissions: current.admissions.filter((a) => a.studentUniqueId !== studentUniqueId),
    idCards: current.idCards.filter((c) => c.studentUniqueId !== studentUniqueId),
    feeLedgers: current.feeLedgers.filter((l) => l.studentUniqueId !== studentUniqueId),
    attendanceLogs: current.attendanceLogs.filter((a) => a.studentUniqueId !== studentUniqueId),
  });
}

export function collectSandboxFeePayment(params: {
  ledgerId: string;
  amount: number;
  mode: SandboxPaymentMode;
  paymentDate: string;
  notes?: string;
}): SandboxFeePayment | null {
  const current = readStoredState();
  const targetIdx = current.feeLedgers.findIndex((l) => l.id === params.ledgerId);
  if (targetIdx === -1) return null;

  const target = current.feeLedgers[targetIdx];
  const adm = current.admissions.find((a) => a.studentUniqueId === target.studentUniqueId);
  const clampedAmount = Math.max(1, Math.min(params.amount, target.balanceAmount));
  const nextPaid = target.paidAmount + clampedAmount;
  const nextBalance = Math.max(0, target.netPayable - nextPaid);
  const receiptNo = `REC-SB-${String(current.feePayments.length + 101)}`;

  const updatedLedger: SandboxFeeLedgerEntry = {
    ...target,
    paidAmount: nextPaid,
    balanceAmount: nextBalance,
    status: nextBalance === 0 ? 'PAID' : 'PARTIAL',
    lastReceiptNo: receiptNo,
    lastPaymentDate: params.paymentDate,
    lastPaymentMode: params.mode,
  };

  const payment: SandboxFeePayment = {
    id: `PAY-${Date.now()}`,
    receiptNo,
    ledgerId: target.id,
    studentUniqueId: target.studentUniqueId,
    studentName: adm?.studentName || target.studentUniqueId,
    className: target.className,
    courseName: target.courseName,
    branchId: adm?.branchId || target.branchId,
    branchName: adm?.branchName || target.branchId,
    month: target.month,
    monthLabel: target.monthLabel,
    amount: clampedAmount,
    mode: params.mode,
    paymentDate: params.paymentDate,
    notes: params.notes || '',
    createdAt: new Date().toISOString(),
  };

  const nextLedgers = [...current.feeLedgers];
  nextLedgers[targetIdx] = updatedLedger;

  persistState({
    ...current,
    feeLedgers: nextLedgers,
    feePayments: [payment, ...current.feePayments],
  });

  return payment;
}

export function revertSandboxLedgerToUnpaid(ledgerId: string): boolean {
  const current = readStoredState();
  const targetIdx = current.feeLedgers.findIndex((l) => l.id === ledgerId);
  if (targetIdx === -1) return false;

  const target = current.feeLedgers[targetIdx];
  const adm = current.admissions.find((a) => a.studentUniqueId === target.studentUniqueId);
  const resetEntry: SandboxFeeLedgerEntry = adm
    ? buildSandboxLedgerEntryForMonth(adm, target.month, {
        ...target,
        paidAmount: 0,
        lastReceiptNo: undefined,
        lastPaymentDate: undefined,
        lastPaymentMode: undefined,
      })
    : {
        ...target,
        paidAmount: 0,
        balanceAmount: target.netPayable,
        status: target.dueDate < getTodayIsoDate() ? 'OVERDUE' : 'PENDING',
        lastReceiptNo: undefined,
        lastPaymentDate: undefined,
        lastPaymentMode: undefined,
      };

  const nextLedgers = [...current.feeLedgers];
  nextLedgers[targetIdx] = resetEntry;

  persistState({
    ...current,
    feeLedgers: nextLedgers,
    feePayments: current.feePayments.filter((p) => p.ledgerId !== ledgerId),
  });
  return true;
}

export function upsertSandboxAttendance(params: {
  studentUniqueId: string;
  date: string;
  status: SandboxAttendanceStatus;
  inTime?: string;
  outTime?: string;
  remarks?: string;
}): void {
  const current = readStoredState();
  const adm = current.admissions.find((a) => a.studentUniqueId === params.studentUniqueId);
  if (!adm) return;

  const existingIdx = current.attendanceLogs.findIndex(
    (log) => log.studentUniqueId === params.studentUniqueId && log.date === params.date
  );

  const parsedTimes = parseStartEndFromClassTime(adm.classTimeLabel);
  const resolvedIn =
    params.status === 'Absent' || params.status === 'Leave'
      ? '-'
      : params.inTime && params.inTime !== '-'
        ? params.inTime
        : existingIdx >= 0 && current.attendanceLogs[existingIdx].inTime !== '-'
          ? current.attendanceLogs[existingIdx].inTime
          : parsedTimes.inTime;
  const resolvedOut =
    params.status === 'Absent' || params.status === 'Leave'
      ? '-'
      : params.outTime && params.outTime !== '-'
        ? params.outTime
        : existingIdx >= 0 && current.attendanceLogs[existingIdx].outTime !== '-'
          ? current.attendanceLogs[existingIdx].outTime
          : parsedTimes.outTime;

  const record: SandboxAttendanceRecord = {
    id: `ATT-${adm.studentUniqueId}-${params.date}`,
    studentUniqueId: adm.studentUniqueId,
    branchId: adm.branchId,
    className: adm.className,
    courseName: adm.batchName,
    date: params.date,
    scheduledTime: adm.classTimeLabel,
    inTime: resolvedIn,
    outTime: resolvedOut,
    status: params.status,
    remarks: params.remarks ?? (existingIdx >= 0 ? current.attendanceLogs[existingIdx].remarks : ''),
  };

  const nextLogs = [...current.attendanceLogs];
  if (existingIdx >= 0) {
    nextLogs[existingIdx] = record;
  } else {
    nextLogs.unshift(record);
  }

  persistState({
    ...current,
    attendanceLogs: nextLogs,
  });
}

export function resetSandboxData(): SandboxErpState {
  const empty = buildEmptyState();
  persistState(empty);
  return empty;
}

export function useSandboxErp() {
  const [state, setState] = useState<SandboxErpState>(() => buildEmptyState());
  const [hydrated, setHydrated] = useState(false);

  const refresh = useCallback(() => {
    setState(readStoredState());
  }, []);

  useEffect(() => {
    refresh();
    setHydrated(true);

    let cancelled = false;
    // Proactively compact any legacy multi-megabyte photo strings or duplicate ID card blobs in localStorage
    const snapshot = readStoredState();
    const hasOversizedPhoto =
      snapshot.admissions.some((a) => (a.photoDataUrl?.length || 0) > 90_000) ||
      snapshot.idCards.some((c) => Boolean(c.photoDataUrl));
    if (hasOversizedPhoto) {
      (async () => {
        const shrunkById = new Map<string, string>();
        await Promise.all(
          snapshot.admissions.map(async (adm) => {
            if (!adm.photoDataUrl || adm.photoDataUrl.length <= 90_000) return;
            try {
              const shrunk = await compressImageSourceToDataUrl(adm.photoDataUrl, 360, 0.8);
              shrunkById.set(adm.studentUniqueId, shrunk);
            } catch {
              // Keep existing photo if decode fails
            }
          })
        );
        if (cancelled) return;
        const latest = readStoredState();
        persistState({
          ...latest,
          admissions: latest.admissions.map((adm) => {
            const shrunk = shrunkById.get(adm.studentUniqueId);
            return shrunk ? { ...adm, photoDataUrl: shrunk } : adm;
          }),
        });
      })();
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) refresh();
    };
    const onSameTab = () => refresh();

    window.addEventListener('storage', onStorage);
    window.addEventListener(SAME_TAB_EVENT, onSameTab);

    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(BROADCAST_NAME);
      channel.onmessage = () => refresh();
    }

    return () => {
      cancelled = true;
      window.removeEventListener('storage', onStorage);
      window.removeEventListener(SAME_TAB_EVENT, onSameTab);
      channel?.close();
    };
  }, [refresh]);

  return {
    state,
    hydrated,
    refresh,
  };
}
