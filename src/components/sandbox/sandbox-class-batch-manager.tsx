'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Edit,
  Layers,
  Plus,
  Trash2,
  X,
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  SANDBOX_BRANCHES,
  SANDBOX_FEE_BRANCHES,
  addSandboxBatch,
  addSandboxClass,
  deleteSandboxBatch,
  deleteSandboxClass,
  getOrderedSandboxBatchSubjects,
  sortSandboxSubjectsCanonical,
  updateSandboxBatch,
  updateSandboxClass,
  type SandboxBatch,
  type SandboxClass,
  type SandboxErpState,
  type SandboxSubjectTeacherMap,
  type SandboxTeacher,
} from '@/lib/sandbox-erp-store';
import { useToast } from '@/hooks/use-toast';

// Exact Shared Form Card Tokens from Manage Fees (fees-client.tsx)
const FORM_CARD_SURFACE_CLS =
  'w-[94vw] rounded-2xl p-5 bg-white dark:bg-slate-950 border border-[#E2E8F0] dark:border-slate-800 shadow-[0_24px_56px_-12px_rgba(11,31,75,0.16),0_6px_18px_-4px_rgba(15,23,42,0.07),0_0_0_1px_rgba(15,23,42,0.03)] font-sans antialiased [&>button:last-child]:border-slate-200/90 [&>button:last-child]:text-slate-400 [&>button:last-child]:hover:text-[#0B1F4B] [&>button:last-child]:hover:border-slate-300 [&>button:last-child]:hover:bg-slate-50 [&>button:last-child]:shadow-[0_1px_2px_rgba(15,23,42,0.04)] [&>button:last-child]:transition-colors';
const FORM_CARD_DIALOG_CLS = `max-w-[440px] ${FORM_CARD_SURFACE_CLS}`;
const FORM_CARD_HEADER_CLS = 'pb-3 border-b border-[#EEF2F7] dark:border-slate-800/80 shrink-0 text-left pr-9';
const FORM_CARD_TITLE_CLS = 'text-[16px] sm:text-[17px] font-bold text-[#0B1F4B] dark:text-white tracking-[-0.015em] leading-snug';
const FORM_CARD_DESC_CLS = 'text-[11.5px] text-slate-500 dark:text-slate-400 font-normal leading-relaxed mt-0.5';
const FORM_CARD_LABEL_CLS = 'text-xs font-medium text-slate-400 dark:text-slate-500 tracking-[0.005em]';
const FORM_CARD_FIELD_CLS =
  'h-9 text-xs sm:text-[13px] md:text-[13px] font-semibold !rounded-none !border-0 !border-b border-slate-200/85 dark:border-slate-800 !bg-transparent px-0 hover:!border-b-slate-300 dark:hover:!border-b-slate-700 focus:!bg-transparent focus:!border-b-[#2864E8] focus-visible:ring-0 focus-visible:!border-b-[#2864E8] placeholder:font-normal placeholder:text-slate-400/65 dark:placeholder:text-slate-600 text-[#0B1F4B] dark:text-slate-100 transition-colors duration-150 !shadow-none';
const FORM_CARD_SELECT_TRIGGER_CLS = `${FORM_CARD_FIELD_CLS} focus:outline-none focus:ring-0 focus-visible:outline-none data-[state=open]:!border-b-[#2864E8] data-[state=open]:!bg-transparent data-[placeholder]:font-normal data-[placeholder]:text-slate-400/65 dark:data-[placeholder]:text-slate-600 [&>svg]:text-slate-400 data-[state=open]:[&>svg]:text-[#2864E8] [&>svg]:transition-[transform,color] [&>svg]:duration-150 data-[state=open]:[&>svg]:rotate-180`;
const FORM_CARD_SELECT_CONTENT_CLS =
  'rounded-xl border border-slate-200/95 dark:border-slate-800 bg-white dark:bg-slate-950 p-1 shadow-[0_14px_34px_-8px_rgba(11,31,75,0.14),0_2px_8px_rgba(15,23,42,0.05)]';
const FORM_CARD_SELECT_ITEM_CLS =
  'text-xs sm:text-[13px] font-medium text-slate-700 dark:text-slate-200 rounded-lg py-1.5 sm:py-2 focus:bg-blue-50/90 focus:text-[#2864E8] data-[state=checked]:text-[#2864E8] data-[state=checked]:font-semibold dark:focus:bg-blue-950/40 dark:focus:text-blue-400 cursor-pointer';
const CIRCLE_PLUS_BTN_BASE_CLS =
  'rounded-full border inline-flex items-center justify-center shrink-0 transition-colors duration-150 cursor-pointer';
const FORM_CARD_SUBMIT_BTN_CLS =
  'group w-full h-9 !rounded-[5px] text-xs font-semibold uppercase tracking-[0.06em] bg-[#2864E8] hover:bg-[#1E4ED8] active:bg-[#1842BE] text-white shadow-[0_2px_8px_-1px_rgba(40,100,232,0.26),0_1px_2px_rgba(23,32,51,0.08)] hover:shadow-[0_4px_12px_rgba(40,100,232,0.3),0_1px_3px_rgba(23,32,51,0.1)] flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer active:scale-[0.995]';

function capitalizeFirstLetter(str: string): string {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function toTitleCase(str: string): string {
  return str.replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatBatchDateString(dateStr?: string): string {
  if (!dateStr) return '';
  const parts = dateStr.trim().replace(/\//g, '-').split('-');
  if (parts.length !== 3) return dateStr;
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  if (parts[0].length === 4) {
    const [y, m, d] = parts;
    const monthIdx = parseInt(m, 10) - 1;
    return `${d} ${monthNames[monthIdx] || m} ${y}`;
  }
  const [d, m, y] = parts;
  const monthIdx = parseInt(m, 10) - 1;
  return `${d} ${monthNames[monthIdx] || m} ${y}`;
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

interface BatchFormState {
  classId: string;
  branchId: string;
  name: string;
  duration: string;
  classTime: string;
  subjects: string[];
  subjectsOrderLocked: boolean;
  subjectTeachers: SandboxSubjectTeacherMap[];
  monthlyFee: number;
  courseFee: number;
  startDate: string;
  endDate: string;
  order: number | '';
}

const EMPTY_BATCH_FORM: BatchFormState = {
  classId: '',
  branchId: '',
  name: '',
  duration: '',
  classTime: '',
  subjects: [],
  subjectsOrderLocked: false,
  subjectTeachers: [],
  monthlyFee: 0,
  courseFee: 0,
  startDate: '',
  endDate: '',
  order: '',
};

function reorderList<T>(list: T[], fromIdx: number, toIdx: number): T[] {
  if (toIdx < 0 || toIdx >= list.length || fromIdx === toIdx) return list;
  const next = [...list];
  const [moved] = next.splice(fromIdx, 1);
  next.splice(toIdx, 0, moved);
  return next;
}

function BatchSubjectsField({
  subjects,
  orderLocked = false,
  onChange,
  modalOpen,
}: {
  subjects: string[];
  orderLocked?: boolean;
  onChange: (next: string[], nextOrderLocked?: boolean) => void;
  modalOpen: boolean;
}) {
  const [isInputOpen, setIsInputOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!modalOpen) {
      setIsInputOpen(false);
      setDraft('');
    }
  }, [modalOpen]);

  const handleAdd = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    const parts = trimmed
      .split(',')
      .map((s) => toTitleCase(s.trim()))
      .filter(Boolean);
    const merged = Array.from(new Set([...subjects, ...parts]));
    onChange(orderLocked ? merged : sortSandboxSubjectsCanonical(merged), orderLocked);
    setDraft('');
  };

  return (
    <div className="space-y-1">
      <div className="flex items-center gap-1.5">
        <Label className={FORM_CARD_LABEL_CLS}>
          Subjects <span className="text-slate-400 font-normal">(Optional)</span>
        </Label>
        <button
          type="button"
          onClick={() => {
            if (!isInputOpen) {
              setIsInputOpen(true);
              requestAnimationFrame(() => inputRef.current?.focus());
            } else if (draft.trim()) {
              handleAdd();
              requestAnimationFrame(() => inputRef.current?.focus());
            } else {
              setIsInputOpen(false);
            }
          }}
          className={`${CIRCLE_PLUS_BTN_BASE_CLS} w-4 h-4 ${
            isInputOpen
              ? 'border-[#2864E8]/70 text-[#2864E8] bg-[#2864E8]/[0.06]'
              : 'border-slate-300 text-slate-400 hover:border-[#2864E8] hover:text-[#2864E8] hover:bg-[#2864E8]/[0.06]'
          }`}
          title={isInputOpen && !draft.trim() ? 'Hide subject field' : 'Add Subject'}
          aria-label="Add Subject"
        >
          <Plus className="w-2.5 h-2.5 stroke-[2.2]" />
        </button>
      </div>

      {isInputOpen && (
        <Input
          ref={inputRef}
          placeholder="e.g. Physics, Maths"
          value={draft}
          onChange={(e) => setDraft(toTitleCase(e.target.value))}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAdd();
            }
          }}
          className={FORM_CARD_FIELD_CLS}
        />
      )}

      {subjects.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          {subjects.map((sub, idx) => (
            <span
              key={`${sub}-${idx}`}
              className="inline-flex items-center gap-1 pl-2 pr-1.5 py-1 rounded-[5px] bg-slate-50 text-xs font-medium text-[#0B1F4B] border border-slate-200"
            >
              <span className="text-[10px] font-bold text-slate-400 tabular-nums">{idx + 1}.</span>
              <span>{sub}</span>
              <span className="inline-flex items-center gap-0.5 ml-0.5 border-l border-slate-200 pl-1">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => onChange(reorderList(subjects, idx, idx - 1), true)}
                  className="text-slate-400 hover:text-[#2864E8] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                  title="Move Left"
                  aria-label={`Move ${sub} left`}
                >
                  <ChevronLeft className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  disabled={idx === subjects.length - 1}
                  onClick={() => onChange(reorderList(subjects, idx, idx + 1), true)}
                  className="text-slate-400 hover:text-[#2864E8] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                  title="Move Right"
                  aria-label={`Move ${sub} right`}
                >
                  <ChevronRight className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChange(
                      subjects.filter((_, i) => i !== idx),
                      orderLocked
                    )
                  }
                  className="text-slate-400 hover:text-rose-600 transition-colors cursor-pointer ml-0.5"
                  title="Remove Subject"
                  aria-label={`Remove ${sub}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function collectSubjectTokens(rawList: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  rawList.forEach((raw) => {
    (raw || '')
      .split(',')
      .map((part) => toTitleCase(part.trim()))
      .filter(Boolean)
      .forEach((clean) => {
        const key = clean.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          result.push(clean);
        }
      });
  });
  return result;
}

function BatchTeacherAssignmentsField({
  teachers,
  subjects,
  extraSubjects = [],
  assignments,
  onChange,
  onRequestAddTeacher,
}: {
  teachers: SandboxTeacher[];
  subjects: string[];
  extraSubjects?: string[];
  assignments: SandboxSubjectTeacherMap[];
  onChange: (next: SandboxSubjectTeacherMap[]) => void;
  onRequestAddTeacher?: () => void;
}) {
  const subjectOptions = useMemo(() => {
    return collectSubjectTokens([
      ...subjects,
      ...teachers.map((t) => t.primarySubject || ''),
      ...extraSubjects,
      ...assignments.map((a) => a.subjectName || ''),
    ]);
  }, [subjects, teachers, extraSubjects, assignments]);

  const handleAddRow = () => {
    const preferredTeacher =
      teachers.find((t) => !assignments.some((a) => a.teacherId === t.id)) || teachers[0];
    if (!preferredTeacher) return;
    const unusedSubject = subjectOptions.find(
      (sub) => !assignments.some((a) => a.subjectName.toLowerCase() === sub.toLowerCase())
    );
    const teacherDefaultSub = collectSubjectTokens([preferredTeacher.primarySubject || ''])[0] || '';
    onChange([
      ...assignments,
      {
        teacherId: preferredTeacher.id,
        teacherName: preferredTeacher.name,
        teacherQualification: preferredTeacher.qualification || 'Faculty',
        subjectName: unusedSubject || teacherDefaultSub,
        slotTime: '',
        scheduleDays: '',
      },
    ]);
  };

  return (
    <div className="space-y-1.5 pt-1">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Label className={FORM_CARD_LABEL_CLS}>
            Assign Teachers &amp; Timing <span className="text-slate-400 font-normal">(Multi-Teacher)</span>
          </Label>
          {teachers.length > 0 && (
            <button
              type="button"
              onClick={handleAddRow}
              className={`${CIRCLE_PLUS_BTN_BASE_CLS} w-4 h-4 border-slate-300 text-slate-400 hover:border-[#2864E8] hover:text-[#2864E8] hover:bg-[#2864E8]/[0.06]`}
              title="Add Teacher to Batch"
              aria-label="Add Teacher to Batch"
            >
              <Plus className="w-2.5 h-2.5 stroke-[2.2]" />
            </button>
          )}
        </div>
        {teachers.length === 0 && onRequestAddTeacher && (
          <button
            type="button"
            onClick={onRequestAddTeacher}
            className="text-[11px] font-semibold text-[#2864E8] hover:underline cursor-pointer"
          >
            + Add Teacher First →
          </button>
        )}
      </div>

      {teachers.length === 0 ? (
        <p className="text-[11px] text-slate-400">
          Add faculty teachers in the Teachers section to assign them with separate timings here.
        </p>
      ) : assignments.length === 0 ? (
        <button
          type="button"
          onClick={handleAddRow}
          className="w-full py-2 px-3 rounded-lg border border-dashed border-slate-200 hover:border-[#2864E8]/60 hover:bg-blue-50/30 text-[11.5px] font-medium text-slate-500 hover:text-[#2864E8] transition-colors cursor-pointer text-left"
        >
          + Click to assign teachers, subject &amp; individual time slot
        </button>
      ) : (
        <div className="space-y-2">
          {assignments.map((row, idx) => {
            const hasCurrentTeacher = teachers.some((t) => t.id === row.teacherId);
            const selectedSubjectValue =
              subjectOptions.find(
                (sub) => sub.toLowerCase() === (row.subjectName || '').trim().toLowerCase()
              ) || row.subjectName;
            return (
              <div
                key={idx}
                className="rounded-lg border border-slate-200/80 bg-slate-50/60 px-2.5 py-2 space-y-1.5"
              >
                <div className="grid grid-cols-[auto_minmax(0,1.15fr)_minmax(0,1fr)_auto] gap-1.5 items-center">
                  <div className="inline-flex items-center gap-0.5 shrink-0">
                    <span className="text-[10px] font-bold text-slate-400 tabular-nums w-3.5 text-center">
                      {idx + 1}
                    </span>
                    <div className="flex flex-col -space-y-0.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => onChange(reorderList(assignments, idx, idx - 1))}
                        className="text-slate-400 hover:text-[#2864E8] disabled:opacity-30 disabled:pointer-events-none cursor-pointer p-0.5 leading-none"
                        title="Move Up"
                        aria-label={`Move row ${idx + 1} up`}
                      >
                        <ChevronUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === assignments.length - 1}
                        onClick={() => onChange(reorderList(assignments, idx, idx + 1))}
                        className="text-slate-400 hover:text-[#2864E8] disabled:opacity-30 disabled:pointer-events-none cursor-pointer p-0.5 leading-none"
                        title="Move Down"
                        aria-label={`Move row ${idx + 1} down`}
                      >
                        <ChevronDown className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <div className="min-w-0">
                    <select
                      value={row.teacherId}
                      onChange={(e) => {
                        const matched = teachers.find((t) => t.id === e.target.value);
                        if (!matched) return;
                        const fallbackSub = collectSubjectTokens([matched.primarySubject || ''])[0] || '';
                        onChange(
                          assignments.map((item, i) =>
                            i === idx
                              ? {
                                  ...item,
                                  teacherId: matched.id,
                                  teacherName: matched.name,
                                  teacherQualification: matched.qualification || 'Faculty',
                                  subjectName: item.subjectName || fallbackSub,
                                }
                              : item
                          )
                        );
                      }}
                      className="w-full h-7 px-1.5 rounded border border-slate-200 bg-white text-[11.5px] font-semibold text-[#0B1F4B]"
                    >
                      <option value="" disabled>
                        Select Teacher
                      </option>
                      {!hasCurrentTeacher && row.teacherId && row.teacherName && (
                        <option value={row.teacherId}>{row.teacherName}</option>
                      )}
                      {teachers.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="min-w-0">
                    <select
                      value={selectedSubjectValue}
                      onChange={(e) =>
                        onChange(
                          assignments.map((item, i) =>
                            i === idx ? { ...item, subjectName: e.target.value } : item
                          )
                        )
                      }
                      className="w-full h-7 px-1.5 rounded border border-slate-200 bg-white text-[11.5px] font-medium text-[#0B1F4B]"
                    >
                      <option value="">Select Subject</option>
                      {subjectOptions.map((sub) => (
                        <option key={sub} value={sub}>
                          {sub}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={() => onChange(assignments.filter((_, i) => i !== idx))}
                    className="text-slate-400 hover:text-rose-600 cursor-pointer p-1 shrink-0"
                    title="Remove Teacher Assignment"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5 pl-[36px] pr-[24px]">
                  <Input
                    placeholder="4:00 - 4:45 PM"
                    value={row.slotTime}
                    onChange={(e) =>
                      onChange(
                        assignments.map((item, i) =>
                          i === idx ? { ...item, slotTime: e.target.value } : item
                        )
                      )
                    }
                    className="flex-1 h-7 px-2 text-[11.5px] bg-white border-slate-200"
                  />
                  <div className="inline-flex items-center gap-1 shrink-0">
                    {(['MWF', 'TTS'] as const).map((dayTag) => {
                      const isMarked = row.scheduleDays === dayTag;
                      return (
                        <button
                          key={dayTag}
                          type="button"
                          onClick={() =>
                            onChange(
                              assignments.map((item, i) =>
                                i === idx
                                  ? { ...item, scheduleDays: isMarked ? '' : dayTag }
                                  : item
                              )
                            )
                          }
                          className={`h-7 px-2 rounded border text-[10.5px] font-bold tracking-wide transition-colors cursor-pointer ${
                            isMarked
                              ? 'bg-[#2864E8] border-[#2864E8] text-white shadow-xs'
                              : 'bg-white border-slate-200 text-slate-600 hover:border-[#2864E8]/60 hover:text-[#2864E8]'
                          }`}
                          title={dayTag === 'MWF' ? 'Mark Mon / Wed / Fri' : 'Mark Tue / Thu / Sat'}
                        >
                          {dayTag}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function SandboxClassBatchManager({
  state,
  selectedBranchFilter = 'all',
  selectedClassFilter = 'all',
  branches = SANDBOX_FEE_BRANCHES,
  showCreationBar = true,
  openClassTrigger = 0,
  openBatchTrigger = 0,
  onOpenTeachersSection,
}: {
  state: SandboxErpState;
  selectedBranchFilter?: string;
  selectedClassFilter?: string;
  branches?: typeof SANDBOX_BRANCHES;
  showCreationBar?: boolean;
  openClassTrigger?: number;
  openBatchTrigger?: number;
  onOpenTeachersSection?: () => void;
}) {
  const { toast } = useToast();

  // Class Modal State
  const [isClassModalOpen, setIsClassModalOpen] = useState(false);
  const [classForm, setClassForm] = useState<{
    name: string;
    division: string;
    branchId: string;
    academicSession: string;
    order: number | '';
  }>({
    name: '',
    division: '',
    branchId: '',
    academicSession: '2026-27',
    order: '',
  });

  // Edit Class Modal State
  const [isEditClassOpen, setIsEditClassOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<SandboxClass | null>(null);
  const [editClassForm, setEditClassForm] = useState({
    name: '',
    division: '',
    branchId: '',
    academicSession: '2026-27',
    order: '' as number | '',
  });

  // Create Batch Modal State
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
  const [batchForm, setBatchForm] = useState<BatchFormState>({ ...EMPTY_BATCH_FORM });

  // Edit Batch Modal State
  const [isEditBatchOpen, setIsEditBatchOpen] = useState(false);
  const [editingBatch, setEditingBatch] = useState<SandboxBatch | null>(null);
  const [editBatchForm, setEditBatchForm] = useState<BatchFormState>({ ...EMPTY_BATCH_FORM });

  const [selectedBatchPerClass, setSelectedBatchPerClass] = useState<Record<string, string>>({});

  const allBatchSubjects = useMemo(
    () => state.batches.flatMap((b) => getOrderedSandboxBatchSubjects(b)),
    [state.batches]
  );

  const filteredClasses = useMemo(() => {
    return state.classes.filter((cls) => {
      if (selectedBranchFilter !== 'all' && cls.branchId !== selectedBranchFilter) return false;
      if (selectedClassFilter !== 'all' && cls.name !== selectedClassFilter) return false;
      return true;
    });
  }, [state.classes, selectedBranchFilter, selectedClassFilter]);

  const openCreateClassModal = () => {
    setClassForm({
      name: '',
      division: '',
      branchId: selectedBranchFilter !== 'all' ? selectedBranchFilter : '',
      academicSession: '2026-27',
      order: '',
    });
    setIsClassModalOpen(true);
  };

  useEffect(() => {
    if (openClassTrigger > 0) {
      openCreateClassModal();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openClassTrigger]);

  const handleCreateClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!classForm.name.trim() || !classForm.branchId) {
      toast({
        variant: 'destructive',
        title: 'Required',
        description: 'Enter Class Name and select Branch.',
      });
      return;
    }

    const created = addSandboxClass(classForm);
    setIsClassModalOpen(false);
    toast({
      title: 'Class Created',
      description: `${created.name} added to ${created.branchName}.`,
    });
  };

  const openEditClassModal = (cls: SandboxClass) => {
    setEditingClass(cls);
    setEditClassForm({
      name: cls.name,
      division: cls.division || '',
      branchId: cls.branchId,
      academicSession: cls.academicSession || '2026-27',
      order: cls.order ?? '',
    });
    setIsEditClassOpen(true);
  };

  const handleUpdateClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingClass || !editClassForm.name.trim() || !editClassForm.branchId) return;
    updateSandboxClass(editingClass.id, editClassForm);
    setIsEditClassOpen(false);
    setEditingClass(null);
    toast({ title: 'Class Updated', description: `${editClassForm.name} updated.` });
  };

  const openCreateBatchModal = (initialClassId?: string) => {
    const matchedClass = initialClassId
      ? state.classes.find((c) => c.id === initialClassId)
      : state.classes[0];
    setBatchForm({
      ...EMPTY_BATCH_FORM,
      classId: matchedClass?.id || '',
      branchId:
        matchedClass?.branchId ||
        (selectedBranchFilter !== 'all' ? selectedBranchFilter : ''),
    });
    setIsBatchModalOpen(true);
  };

  useEffect(() => {
    if (openBatchTrigger > 0) {
      openCreateBatchModal();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openBatchTrigger]);

  const handleCreateBatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!batchForm.name.trim() || !batchForm.classId || !batchForm.branchId) {
      toast({
        variant: 'destructive',
        title: 'Required',
        description: 'Select Branch, Class, and enter Batch Name.',
      });
      return;
    }

    const durationStr =
      batchForm.startDate && batchForm.endDate
        ? `${formatBatchDateString(batchForm.startDate)} – ${formatBatchDateString(batchForm.endDate)}`
        : batchForm.startDate
          ? `From ${formatBatchDateString(batchForm.startDate)}`
          : batchForm.endDate
            ? `Till ${formatBatchDateString(batchForm.endDate)}`
            : '';

    const created = addSandboxBatch({
      classId: batchForm.classId,
      branchId: batchForm.branchId,
      name: batchForm.name,
      startDate: batchForm.startDate,
      endDate: batchForm.endDate,
      duration: durationStr || batchForm.duration,
      classTime: batchForm.classTime,
      order: batchForm.order,
      monthlyFee: batchForm.monthlyFee,
      courseFee: batchForm.courseFee,
      subjects: batchForm.subjects,
      subjectsOrderLocked: batchForm.subjectsOrderLocked,
      subjectTeachers: batchForm.subjectTeachers,
    });

    setSelectedBatchPerClass((prev) => ({ ...prev, [created.classId]: created.id }));
    setIsBatchModalOpen(false);
    toast({
      title: 'Batch Created',
      description: `${created.name} added successfully.`,
    });
  };

  const openEditBatchModal = (batch: SandboxBatch) => {
    setEditingBatch(batch);
    setEditBatchForm({
      classId: batch.classId,
      branchId: batch.branchId,
      name: batch.name,
      startDate: batch.startDate || '',
      endDate: batch.endDate || '',
      duration: batch.duration || '',
      classTime: batch.classTime || '',
      order: batch.order ?? '',
      monthlyFee: batch.monthlyFee || 0,
      courseFee: batch.courseFee || 0,
      subjects: getOrderedSandboxBatchSubjects(batch),
      subjectsOrderLocked: Boolean(batch.subjectsOrderLocked),
      subjectTeachers: batch.subjectTeachers || [],
    });
    setIsEditBatchOpen(true);
  };

  const handleUpdateBatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBatch || !editBatchForm.name.trim()) return;
    const durationStr =
      editBatchForm.startDate && editBatchForm.endDate
        ? `${formatBatchDateString(editBatchForm.startDate)} – ${formatBatchDateString(editBatchForm.endDate)}`
        : editBatchForm.startDate
          ? `From ${formatBatchDateString(editBatchForm.startDate)}`
          : editBatchForm.endDate
            ? `Till ${formatBatchDateString(editBatchForm.endDate)}`
            : editBatchForm.duration;

    updateSandboxBatch(editingBatch.id, {
      ...editBatchForm,
      duration: durationStr,
    });
    setIsEditBatchOpen(false);
    setEditingBatch(null);
    toast({ title: 'Batch Updated', description: `${editBatchForm.name} updated.` });
  };

  const branchLabelForId = (id: string) =>
    SANDBOX_BRANCHES.find((b) => b.id === id)?.displayName || id;

  return (
    <>
      <Card className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_1px_3px_rgba(15,23,42,0.03)] font-sans overflow-hidden">
        {showCreationBar && (
          <CardHeader className="py-2.5 sm:py-3 px-4 sm:px-6 border-b border-slate-100 dark:border-slate-800/80">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <CardTitle className="text-base sm:text-[17px] font-bold text-slate-900 dark:text-white tracking-tight uppercase">
                  ACADEMIC CLASSES &amp; BATCHES ({filteredClasses.length})
                </CardTitle>
                <CardDescription className="text-xs text-slate-400 font-normal mt-0.5">
                  First create an Academic Class, then add one or more Batches inside that class.
                </CardDescription>
              </div>

              <div className="flex items-center gap-4 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={openCreateClassModal}
                  className="group flex items-center gap-1.5 text-[12px] sm:text-[12.5px] font-semibold text-slate-600 hover:text-[#2864E8] uppercase tracking-[0.3px] transition-colors cursor-pointer"
                >
                  <span className="w-[18px] h-[18px] rounded-full border border-slate-300 group-hover:border-[#2864E8] flex items-center justify-center shrink-0 transition-colors">
                    <Plus className="w-2.5 h-2.5 text-slate-500 group-hover:text-[#2864E8]" strokeWidth={2.5} />
                  </span>
                  <span>CLASS</span>
                </button>

                <button
                  type="button"
                  onClick={() => openCreateBatchModal()}
                  className="group flex items-center gap-1.5 text-[12px] sm:text-[12.5px] font-semibold text-slate-600 hover:text-[#2864E8] uppercase tracking-[0.3px] transition-colors cursor-pointer"
                >
                  <span className="w-[18px] h-[18px] rounded-full border border-slate-300 group-hover:border-[#2864E8] flex items-center justify-center shrink-0 transition-colors">
                    <Plus className="w-2.5 h-2.5 text-slate-500 group-hover:text-[#2864E8]" strokeWidth={2.5} />
                  </span>
                  <span>BATCH</span>
                </button>
              </div>
            </div>
          </CardHeader>
        )}

        <CardContent className="p-4 sm:p-6">
          {/* Empty State or Class/Batch Cards Grid */}
          {filteredClasses.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-10 text-center space-y-3">
              <Layers className="w-8 h-8 mx-auto text-slate-300" />
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-[#0B1F4B]">No Academic Classes Created Yet</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  {showCreationBar
                    ? 'Start by creating an Academic Class, then add your Batches with start/end dates, timings, monthly/yearly fees, and subjects.'
                    : 'Classes & batches are created in Admission Portals and automatically appear here.'}
                </p>
              </div>
              <div className="flex items-center justify-center gap-2 pt-1">
                {showCreationBar ? (
                  <Button
                    type="button"
                    size="sm"
                    onClick={openCreateClassModal}
                    className="h-9 px-4 bg-[#2864E8] hover:bg-[#1E4ED8] text-white text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 mr-1.5" />
                    Create Academic Class
                  </Button>
                ) : (
                  <Link href="/test-admission">
                    <Button
                      type="button"
                      size="sm"
                      className="h-9 px-4 bg-[#2864E8] hover:bg-[#1E4ED8] text-white text-xs font-semibold cursor-pointer"
                    >
                      Open Class &amp; Batch Setup
                      <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredClasses.map((cls) => {
            const clsBatches = state.batches
              .filter((b) => b.classId === cls.id)
              .sort((a, b) => {
                const ordA = a.order !== undefined && a.order !== '' ? Number(a.order) : 999999;
                const ordB = b.order !== undefined && b.order !== '' ? Number(b.order) : 999999;
                if (ordA !== ordB) return ordA - ordB;
                return a.name.localeCompare(b.name, undefined, { numeric: true });
              });
            const activeBatchId = selectedBatchPerClass[cls.id] || clsBatches[0]?.id;
            const activeBatch = clsBatches.find((b) => b.id === activeBatchId) || clsBatches[0];
            const classStudentCount = state.admissions.filter((a) => a.classId === cls.id).length;

            return (
              <Card
                key={cls.id}
                className="rounded-2xl border border-[#E6ECF4] dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:shadow-[0_4px_14px_-4px_rgba(15,23,42,0.08)] transition-all duration-200 overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {/* 1. Card Header */}
                  <div className="px-4 sm:px-5 py-3.5 border-b border-slate-100/90 dark:border-slate-800/80 bg-slate-50/55 dark:bg-slate-800/40 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <h3 className="text-[15.5px] font-bold text-slate-950 dark:text-white tracking-[-0.015em] truncate">
                          {branchLabelForId(cls.branchId)}
                        </h3>
                      </div>

                      <div className="flex items-center gap-0.5 -mr-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditClassModal(cls)}
                          className="h-7 w-7 rounded-lg text-slate-400 hover:text-[#2864E8] hover:bg-blue-50 flex items-center justify-center transition-colors cursor-pointer"
                          title="Edit Class Details"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            deleteSandboxClass(cls.id);
                            toast({ title: 'Class Deleted', description: `${cls.name} removed.` });
                          }}
                          className="h-7 w-7 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center transition-colors cursor-pointer"
                          title="Delete Class"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-[12px] text-slate-500 font-medium flex-wrap">
                      <span className="text-[12.5px] font-semibold text-slate-800 dark:text-slate-100">
                        {cls.name}
                      </span>
                      {cls.division && !cls.name.toLowerCase().includes(cls.division.toLowerCase()) && (
                        <>
                          <span className="text-slate-300">•</span>
                          <span className="uppercase text-[11px] tracking-[0.03em] text-slate-600 font-semibold">
                            {cls.division}
                          </span>
                        </>
                      )}
                      <span className="text-slate-300">•</span>
                      <span className="tabular-nums font-semibold text-[#2864E8] bg-blue-50/90 border border-blue-200/60 px-2 py-0.5 rounded-full text-[10.5px] leading-none">
                        Session {cls.academicSession || '2026-27'}
                      </span>
                    </div>

                    <div className="flex items-center gap-3.5 pt-1 text-[11.5px] text-slate-500">
                      <div className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#2864E8] shrink-0" />
                        <span>Batches:</span>
                        <span className="font-semibold tabular-nums text-slate-900">{clsBatches.length}</span>
                      </div>
                      <span className="text-slate-300">•</span>
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                            classStudentCount > 0 ? 'bg-emerald-500' : 'bg-slate-300'
                          }`}
                        />
                        <span>Enrolled Students:</span>
                        <span className="font-semibold tabular-nums text-slate-900">{classStudentCount}</span>
                      </div>
                    </div>
                  </div>

                  {/* 2. Batches Content Area */}
                  <div className="px-4 sm:px-5 py-3.5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10.5px] font-bold uppercase tracking-[0.06em] text-slate-400">
                        Batches
                      </span>

                      {clsBatches.length > 0 && (
                        <div className="flex-1 flex items-center overflow-x-auto no-scrollbar mx-2 py-0.5">
                          <div className="inline-flex items-center gap-1.5">
                            {clsBatches.map((b) => {
                              const isActive = b.id === activeBatch?.id;
                              return (
                                <button
                                  key={b.id}
                                  type="button"
                                  onClick={() => setSelectedBatchPerClass((prev) => ({ ...prev, [cls.id]: b.id }))}
                                  className={`text-[11.5px] px-2 py-0.5 rounded-md transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
                                    isActive
                                      ? 'font-semibold bg-blue-50/90 text-[#2864E8]'
                                      : 'font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-100/70'
                                  }`}
                                >
                                  {b.name}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => openCreateBatchModal(cls.id)}
                        className="h-7 w-7 rounded-lg border border-blue-200/70 bg-blue-50/50 text-[#2864E8] hover:text-[#1E4ED8] hover:bg-blue-100/80 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                        title="Add Batch"
                        aria-label="Add Batch"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {clsBatches.length === 0 ? (
                      <div
                        onClick={() => openCreateBatchModal(cls.id)}
                        className="py-5 px-4 rounded-xl text-center cursor-pointer transition-colors bg-slate-50/50 hover:bg-slate-50 border border-dashed border-slate-200/90"
                      >
                        <Layers className="w-6 h-6 mx-auto text-slate-300 mb-1.5" />
                        <p className="font-semibold text-xs text-slate-600">No batches added yet</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Click + above to create a batch for this class.
                        </p>
                      </div>
                    ) : activeBatch ? (
                      <div className="border-t border-slate-100/90 pt-3 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-[13.5px] font-bold text-slate-900 truncate">
                              {activeBatch.name}
                            </span>
                            <span className="text-slate-300">•</span>
                            <span className="text-[11.5px] font-medium tabular-nums whitespace-nowrap text-slate-500">
                              {state.admissions.filter((a) => a.batchId === activeBatch.id).length} students
                            </span>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className="font-bold text-emerald-600 text-[13.5px] tabular-nums">
                              ₹{Number(activeBatch.monthlyFee || 0).toLocaleString('en-IN')}
                              <span className="text-[10.5px] text-slate-400 font-medium ml-0.5">/mo</span>
                            </span>
                            <div className="flex items-center gap-0.5 border-l border-slate-200/80 pl-1.5 -mr-1">
                              <button
                                type="button"
                                onClick={() => openEditBatchModal(activeBatch)}
                                className="h-7 w-7 rounded-lg text-slate-400 hover:text-[#2864E8] hover:bg-blue-50 flex items-center justify-center transition-colors cursor-pointer"
                                title="Edit Batch"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  deleteSandboxBatch(activeBatch.id);
                                  toast({ title: 'Batch Deleted', description: `${activeBatch.name} removed.` });
                                }}
                                className="h-7 w-7 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center transition-colors cursor-pointer"
                                title="Delete Batch"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="pt-2.5 border-t border-slate-100/80 space-y-1.5 text-[11.5px] text-slate-500">
                          {(activeBatch.classTime || activeBatch.duration) && (
                            <div className="flex items-center gap-1.5 text-slate-700 font-medium">
                              <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span className="tabular-nums">{activeBatch.classTime || ''}</span>
                              {activeBatch.duration && (
                                <span className="text-slate-400 font-normal">• {activeBatch.duration}</span>
                              )}
                            </div>
                          )}

                          {(() => {
                            const orderedSubjects = getOrderedSandboxBatchSubjects(activeBatch);
                            if (orderedSubjects.length === 0) return null;
                            return (
                              <div className="pt-1.5 space-y-1.5">
                                <span className="text-[10.5px] font-bold uppercase tracking-[0.06em] text-slate-400 block">
                                  Subjects
                                </span>
                                <div className="grid grid-cols-[repeat(auto-fill,minmax(96px,1fr))] gap-1.5">
                                  {orderedSubjects.map((sub, idx) => (
                                    <span
                                      key={`${sub}-${idx}`}
                                      title={sub}
                                      className="h-[26px] px-2 rounded-[4px] border border-slate-200/90 bg-transparent text-[11px] font-medium text-[#0B1F4B] flex items-center justify-center text-center truncate"
                                    >
                                      {sub}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            );
                          })()}

                          {activeBatch.subjectTeachers && activeBatch.subjectTeachers.length > 0 && (
                            <div className="pt-2 border-t border-slate-100/80 space-y-1.5">
                              <span className="text-[10.5px] font-bold uppercase tracking-[0.06em] text-slate-400 block">
                                Teachers &amp; Timings
                              </span>
                              <div className="rounded-lg border border-slate-200/80 bg-white overflow-x-auto">
                                <table className="w-full border-collapse text-left">
                                  <thead>
                                    <tr className="bg-slate-50/90 border-b border-slate-200/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                      <th className="py-1.5 pl-3 pr-2 font-bold whitespace-nowrap">
                                        Teacher
                                      </th>
                                      <th className="py-1.5 px-2 font-bold whitespace-nowrap">
                                        Subject
                                      </th>
                                      <th className="py-1.5 px-2 font-bold whitespace-nowrap">
                                        Time
                                      </th>
                                      <th className="py-1.5 pl-1.5 pr-3 text-center font-bold whitespace-nowrap w-[54px]">
                                        Days
                                      </th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-100 text-[11.5px]">
                                    {activeBatch.subjectTeachers.map((st, idx) => {
                                      const cleanTime = (st.slotTime || '').trim();
                                      const cleanDays = (st.scheduleDays || '').trim().toUpperCase();
                                      return (
                                        <tr
                                          key={`${st.teacherId}-${st.subjectName}-${idx}`}
                                          className="hover:bg-slate-50/70 transition-colors"
                                        >
                                          <td className="py-1.5 pl-3 pr-2 font-semibold text-[#0B1F4B] whitespace-nowrap">
                                            {st.teacherName}
                                          </td>
                                          <td className="py-1.5 px-2 font-medium text-slate-600 whitespace-nowrap">
                                            {st.subjectName}
                                          </td>
                                          <td className="py-1.5 px-2 font-mono text-[11px] font-medium text-slate-600 tabular-nums whitespace-nowrap">
                                            {cleanTime || '—'}
                                          </td>
                                          <td className="py-1.5 pl-1.5 pr-3 text-center whitespace-nowrap w-[54px]">
                                            {cleanDays ? (
                                              <span
                                                className={`inline-flex items-center justify-center w-[38px] h-[20px] rounded-[4px] text-[9.5px] font-bold tracking-wider uppercase ${
                                                  cleanDays === 'MWF'
                                                    ? 'bg-blue-50 text-[#2864E8] border border-blue-200/70'
                                                    : 'bg-indigo-50 text-indigo-600 border border-indigo-200/70'
                                                }`}
                                              >
                                                {cleanDays}
                                              </span>
                                            ) : (
                                              <span className="text-[11px] text-slate-300">—</span>
                                            )}
                                          </td>
                                        </tr>
                                      );
                                    })}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
              </Card>
            );
          })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* MODAL 1: CREATE ACADEMIC CLASS */}
      <Dialog open={isClassModalOpen} onOpenChange={setIsClassModalOpen}>
        <DialogContent className={`${FORM_CARD_DIALOG_CLS} !pt-3.5 !pb-3.5 !px-4 sm:!px-5`}>
          <DialogHeader className={`${FORM_CARD_HEADER_CLS} !pb-2`}>
            <DialogTitle className={FORM_CARD_TITLE_CLS}>Create Academic Class</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleCreateClass} className="space-y-2 pt-0.5" autoComplete="off">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-2">
              <div className="space-y-0.5">
                <Label className={FORM_CARD_LABEL_CLS}>
                  Class Name <span className="text-slate-400 font-normal">*</span>
                </Label>
                <Input
                  placeholder="e.g. Class 9, Class 10"
                  value={classForm.name}
                  onChange={(e) => setClassForm({ ...classForm, name: capitalizeFirstLetter(e.target.value) })}
                  required
                  className={FORM_CARD_FIELD_CLS}
                />
              </div>

              <div className="space-y-0.5">
                <Label className={FORM_CARD_LABEL_CLS}>
                  Class Title <span className="text-slate-400 font-normal">*</span>
                </Label>
                <Input
                  placeholder="e.g. CBSE, FOUNDATION"
                  value={classForm.division}
                  onChange={(e) => setClassForm({ ...classForm, division: e.target.value.toUpperCase() })}
                  className={FORM_CARD_FIELD_CLS}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-2">
              <div className="space-y-0.5">
                <Label className={FORM_CARD_LABEL_CLS}>
                  Branch <span className="text-slate-400 font-normal">*</span>
                </Label>
                <Select
                  value={classForm.branchId || undefined}
                  onValueChange={(val) => setClassForm({ ...classForm, branchId: val })}
                >
                  <SelectTrigger className={FORM_CARD_SELECT_TRIGGER_CLS}>
                    <SelectValue placeholder="Select branch" />
                  </SelectTrigger>
                  <SelectContent className={FORM_CARD_SELECT_CONTENT_CLS}>
                    {branches.map((b) => (
                      <SelectItem key={b.id} value={b.id} className={FORM_CARD_SELECT_ITEM_CLS}>
                        {b.displayName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-0.5">
                <Label className={FORM_CARD_LABEL_CLS}>Academic Session</Label>
                <Input
                  placeholder="e.g. 2026-27"
                  value={classForm.academicSession}
                  onChange={(e) => setClassForm({ ...classForm, academicSession: e.target.value })}
                  className={FORM_CARD_FIELD_CLS}
                />
              </div>
            </div>

            <div className="space-y-0.5">
              <Label className={FORM_CARD_LABEL_CLS}>
                Card Order Number <span className="text-slate-400 font-normal">(Optional)</span>
              </Label>
              <Input
                type="number"
                min="1"
                placeholder="e.g. 1, 2"
                value={classForm.order}
                onChange={(e) => setClassForm({ ...classForm, order: e.target.value === '' ? '' : Number(e.target.value) })}
                className={FORM_CARD_FIELD_CLS}
              />
            </div>

            <DialogFooter className="pt-1.5">
              <Button type="submit" className={FORM_CARD_SUBMIT_BTN_CLS}>
                <span>CREATE CLASS</span>
                <ArrowRight className="w-3.5 h-3.5 text-white/90 group-hover:translate-x-0.5 transition-transform duration-150 shrink-0" />
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* MODAL 1B: EDIT ACADEMIC CLASS */}
      <Dialog open={isEditClassOpen} onOpenChange={setIsEditClassOpen}>
        <DialogContent className={`${FORM_CARD_DIALOG_CLS} !pt-3.5 !pb-3.5 !px-4 sm:!px-5`}>
          <DialogHeader className={`${FORM_CARD_HEADER_CLS} !pb-2`}>
            <DialogTitle className={FORM_CARD_TITLE_CLS}>Edit Academic Class</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleUpdateClass} className="space-y-2 pt-0.5" autoComplete="off">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-2">
              <div className="space-y-0.5">
                <Label className={FORM_CARD_LABEL_CLS}>Class Name *</Label>
                <Input
                  value={editClassForm.name}
                  onChange={(e) => setEditClassForm({ ...editClassForm, name: capitalizeFirstLetter(e.target.value) })}
                  required
                  className={FORM_CARD_FIELD_CLS}
                />
              </div>
              <div className="space-y-0.5">
                <Label className={FORM_CARD_LABEL_CLS}>Class Title *</Label>
                <Input
                  value={editClassForm.division}
                  onChange={(e) => setEditClassForm({ ...editClassForm, division: e.target.value.toUpperCase() })}
                  className={FORM_CARD_FIELD_CLS}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-2">
              <div className="space-y-0.5">
                <Label className={FORM_CARD_LABEL_CLS}>Branch *</Label>
                <Select
                  value={editClassForm.branchId || undefined}
                  onValueChange={(val) => setEditClassForm({ ...editClassForm, branchId: val })}
                >
                  <SelectTrigger className={FORM_CARD_SELECT_TRIGGER_CLS}>
                    <SelectValue placeholder="Select branch" />
                  </SelectTrigger>
                  <SelectContent className={FORM_CARD_SELECT_CONTENT_CLS}>
                    {branches.map((b) => (
                      <SelectItem key={b.id} value={b.id} className={FORM_CARD_SELECT_ITEM_CLS}>
                        {b.displayName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-0.5">
                <Label className={FORM_CARD_LABEL_CLS}>Academic Session</Label>
                <Input
                  value={editClassForm.academicSession}
                  onChange={(e) => setEditClassForm({ ...editClassForm, academicSession: e.target.value })}
                  className={FORM_CARD_FIELD_CLS}
                />
              </div>
            </div>

            <div className="space-y-0.5">
              <Label className={FORM_CARD_LABEL_CLS}>Card Order Number (Optional)</Label>
              <Input
                type="number"
                min="1"
                value={editClassForm.order}
                onChange={(e) => setEditClassForm({ ...editClassForm, order: e.target.value === '' ? '' : Number(e.target.value) })}
                className={FORM_CARD_FIELD_CLS}
              />
            </div>

            <DialogFooter className="pt-1.5">
              <Button type="submit" className={FORM_CARD_SUBMIT_BTN_CLS}>
                <span>UPDATE CLASS</span>
                <ArrowRight className="w-3.5 h-3.5 text-white/90 group-hover:translate-x-0.5 transition-transform duration-150 shrink-0" />
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* MODAL 2: CREATE ACADEMIC BATCH (Exact Manage Fees Feature Parity) */}
      <Dialog open={isBatchModalOpen} onOpenChange={setIsBatchModalOpen}>
        <DialogContent className={`${FORM_CARD_DIALOG_CLS} !pt-3.5 !pb-3.5 !px-4 sm:!px-5 max-h-[90dvh] overflow-y-auto`}>
          <DialogHeader className={`${FORM_CARD_HEADER_CLS} !pb-2`}>
            <DialogTitle className={FORM_CARD_TITLE_CLS}>Create Academic Batch</DialogTitle>
            <DialogDescription className={FORM_CARD_DESC_CLS}>
              Define a new academic batch, schedule, and fee structure.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateBatch} className="space-y-2 pt-0.5" autoComplete="off">
            {/* Row 1: Branch & Class */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-2">
              <div className="space-y-0.5">
                <Label className={FORM_CARD_LABEL_CLS}>
                  Branch <span className="text-slate-400 font-normal">*</span>
                </Label>
                <Select
                  value={batchForm.branchId || undefined}
                  onValueChange={(val) => {
                    const branchClasses = state.classes.filter((c) => c.branchId === val);
                    const nextClass =
                      branchClasses.length === 1
                        ? branchClasses[0]
                        : branchClasses.find((c) => c.id === batchForm.classId);
                    setBatchForm((prev) => ({
                      ...prev,
                      branchId: val,
                      classId: nextClass ? nextClass.id : '',
                    }));
                  }}
                >
                  <SelectTrigger className={FORM_CARD_SELECT_TRIGGER_CLS}>
                    <SelectValue placeholder="Select branch" />
                  </SelectTrigger>
                  <SelectContent className={FORM_CARD_SELECT_CONTENT_CLS}>
                    {branches.map((b) => (
                      <SelectItem key={b.id} value={b.id} className={FORM_CARD_SELECT_ITEM_CLS}>
                        {b.displayName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-0.5">
                <Label className={FORM_CARD_LABEL_CLS}>
                  Class <span className="text-slate-400 font-normal">*</span>
                </Label>
                <Select
                  value={batchForm.classId || undefined}
                  onValueChange={(val) => {
                    const matched = state.classes.find((c) => c.id === val);
                    setBatchForm((prev) => ({
                      ...prev,
                      classId: val,
                      branchId: matched?.branchId || prev.branchId,
                    }));
                  }}
                >
                  <SelectTrigger className={FORM_CARD_SELECT_TRIGGER_CLS}>
                    <SelectValue placeholder="Select class" />
                  </SelectTrigger>
                  <SelectContent className={FORM_CARD_SELECT_CONTENT_CLS}>
                    {(() => {
                      const branchScoped = batchForm.branchId
                        ? state.classes.filter((c) => c.branchId === batchForm.branchId)
                        : state.classes;
                      const list = branchScoped.length > 0 ? branchScoped : state.classes;
                      return list.map((c) => (
                        <SelectItem key={c.id} value={c.id} className={FORM_CARD_SELECT_ITEM_CLS}>
                          {!batchForm.branchId || branchScoped.length === 0
                            ? `${c.name} (${branchLabelForId(c.branchId)}) • ${c.academicSession}`
                            : `${c.name} • ${c.academicSession}`}
                        </SelectItem>
                      ));
                    })()}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Row 1B: Batch Name */}
            <div className="space-y-0.5">
              <Label className={FORM_CARD_LABEL_CLS}>
                Batch Name <span className="text-slate-400 font-normal">*</span>
              </Label>
              <Input
                placeholder="e.g. Alpha, Batch A1"
                value={batchForm.name}
                onChange={(e) => setBatchForm({ ...batchForm, name: capitalizeFirstLetter(e.target.value) })}
                required
                className={FORM_CARD_FIELD_CLS}
              />
            </div>

            {/* Row 2: Batch Start Date & Batch End Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-2">
              <div className="space-y-0.5">
                <Label className={FORM_CARD_LABEL_CLS}>Batch Start Date</Label>
                <Input
                  type="text"
                  inputMode="numeric"
                  placeholder="DD-MM-YYYY"
                  value={batchForm.startDate}
                  onChange={(e) => {
                    const formatted = handleDateTyping(e.target.value, batchForm.startDate);
                    const durationStr =
                      formatted && batchForm.endDate
                        ? `${formatBatchDateString(formatted)} – ${formatBatchDateString(batchForm.endDate)}`
                        : formatted
                          ? `From ${formatBatchDateString(formatted)}`
                          : '';
                    setBatchForm((prev) => ({ ...prev, startDate: formatted, duration: durationStr }));
                  }}
                  onBlur={(e) => {
                    const normalized = normalizeDateBlur(e.target.value);
                    const durationStr =
                      normalized && batchForm.endDate
                        ? `${formatBatchDateString(normalized)} – ${formatBatchDateString(batchForm.endDate)}`
                        : normalized
                          ? `From ${formatBatchDateString(normalized)}`
                          : '';
                    setBatchForm((prev) => ({ ...prev, startDate: normalized, duration: durationStr }));
                  }}
                  className={FORM_CARD_FIELD_CLS}
                />
              </div>

              <div className="space-y-0.5">
                <Label className={FORM_CARD_LABEL_CLS}>Batch End Date</Label>
                <Input
                  type="text"
                  inputMode="numeric"
                  placeholder="DD-MM-YYYY"
                  value={batchForm.endDate}
                  onChange={(e) => {
                    const formatted = handleDateTyping(e.target.value, batchForm.endDate);
                    const durationStr =
                      batchForm.startDate && formatted
                        ? `${formatBatchDateString(batchForm.startDate)} – ${formatBatchDateString(formatted)}`
                        : formatted
                          ? `Till ${formatBatchDateString(formatted)}`
                          : '';
                    setBatchForm((prev) => ({ ...prev, endDate: formatted, duration: durationStr }));
                  }}
                  onBlur={(e) => {
                    const normalized = normalizeDateBlur(e.target.value);
                    const durationStr =
                      batchForm.startDate && normalized
                        ? `${formatBatchDateString(batchForm.startDate)} – ${formatBatchDateString(normalized)}`
                        : normalized
                          ? `Till ${formatBatchDateString(normalized)}`
                          : '';
                    setBatchForm((prev) => ({ ...prev, endDate: normalized, duration: durationStr }));
                  }}
                  className={FORM_CARD_FIELD_CLS}
                />
              </div>
            </div>

            {/* Row 3: Class Timings & Batch Order */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-2">
              <div className="space-y-0.5">
                <Label className={FORM_CARD_LABEL_CLS}>Class Timings</Label>
                <Input
                  placeholder="e.g. 4:00 - 6:00 PM"
                  value={batchForm.classTime}
                  onChange={(e) => setBatchForm({ ...batchForm, classTime: e.target.value })}
                  className={FORM_CARD_FIELD_CLS}
                />
              </div>

              <div className="space-y-0.5">
                <Label className={FORM_CARD_LABEL_CLS}>
                  Batch Order <span className="text-slate-400 font-normal">(Optional)</span>
                </Label>
                <Input
                  type="number"
                  min="1"
                  placeholder="e.g. 1, 2"
                  value={batchForm.order}
                  onChange={(e) => setBatchForm({ ...batchForm, order: e.target.value === '' ? '' : Number(e.target.value) })}
                  className={FORM_CARD_FIELD_CLS}
                />
              </div>
            </div>

            {/* Row 4: Batch Monthly Fee & Batch Yearly Fee */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-2">
              <div className="space-y-0.5">
                <Label className={FORM_CARD_LABEL_CLS}>Batch Monthly Fee (₹)</Label>
                <Input
                  type="number"
                  min="0"
                  placeholder="e.g. 1500"
                  value={batchForm.monthlyFee > 0 ? batchForm.monthlyFee : ''}
                  onChange={(e) => {
                    const m = e.target.value === '' ? 0 : Number(e.target.value);
                    setBatchForm((prev) => ({
                      ...prev,
                      monthlyFee: m,
                      courseFee: m > 0 ? m * 12 : 0,
                    }));
                  }}
                  className={FORM_CARD_FIELD_CLS}
                />
              </div>

              <div className="space-y-0.5">
                <Label className={FORM_CARD_LABEL_CLS}>Batch Yearly Fee (₹)</Label>
                <Input
                  type="number"
                  min="0"
                  placeholder="e.g. 18000"
                  value={batchForm.courseFee > 0 ? batchForm.courseFee : ''}
                  onChange={(e) => {
                    const y = e.target.value === '' ? 0 : Number(e.target.value);
                    setBatchForm((prev) => ({
                      ...prev,
                      courseFee: y,
                      monthlyFee: y > 0 ? Math.round(y / 12) : 0,
                    }));
                  }}
                  className={FORM_CARD_FIELD_CLS}
                />
              </div>
            </div>

            {/* Row 5: Subjects */}
            <BatchSubjectsField
              subjects={batchForm.subjects}
              orderLocked={batchForm.subjectsOrderLocked}
              onChange={(next, locked) =>
                setBatchForm((prev) => ({
                  ...prev,
                  subjects: next,
                  subjectsOrderLocked: locked ?? prev.subjectsOrderLocked,
                }))
              }
              modalOpen={isBatchModalOpen}
            />

            {/* Row 6: Assign Teachers & Timing */}
            <BatchTeacherAssignmentsField
              teachers={state.teachers}
              subjects={batchForm.subjects}
              extraSubjects={allBatchSubjects}
              assignments={batchForm.subjectTeachers}
              onChange={(next) => setBatchForm((prev) => ({ ...prev, subjectTeachers: next }))}
              onRequestAddTeacher={
                onOpenTeachersSection
                  ? () => {
                      setIsBatchModalOpen(false);
                      onOpenTeachersSection();
                    }
                  : undefined
              }
            />

            <DialogFooter className="pt-1.5">
              <Button type="submit" className={FORM_CARD_SUBMIT_BTN_CLS}>
                <span>CREATE BATCH</span>
                <ArrowRight className="w-3.5 h-3.5 text-white/90 group-hover:translate-x-0.5 transition-transform duration-150 shrink-0" />
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* MODAL 2B: EDIT ACADEMIC BATCH */}
      <Dialog open={isEditBatchOpen} onOpenChange={setIsEditBatchOpen}>
        <DialogContent className={`${FORM_CARD_DIALOG_CLS} !pt-3.5 !pb-3.5 !px-4 sm:!px-5 max-h-[90dvh] overflow-y-auto`}>
          <DialogHeader className={`${FORM_CARD_HEADER_CLS} !pb-2`}>
            <DialogTitle className={FORM_CARD_TITLE_CLS}>Edit Academic Batch</DialogTitle>
            <DialogDescription className={FORM_CARD_DESC_CLS}>
              Update academic batch schedule, timings, and fee structure.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleUpdateBatch} className="space-y-2 pt-0.5" autoComplete="off">
            <div className="space-y-0.5">
              <Label className={FORM_CARD_LABEL_CLS}>Batch Name *</Label>
              <Input
                value={editBatchForm.name}
                onChange={(e) => setEditBatchForm({ ...editBatchForm, name: capitalizeFirstLetter(e.target.value) })}
                required
                className={FORM_CARD_FIELD_CLS}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-2">
              <div className="space-y-0.5">
                <Label className={FORM_CARD_LABEL_CLS}>Batch Start Date</Label>
                <Input
                  type="text"
                  inputMode="numeric"
                  placeholder="DD-MM-YYYY"
                  value={editBatchForm.startDate}
                  onChange={(e) =>
                    setEditBatchForm((prev) => ({
                      ...prev,
                      startDate: handleDateTyping(e.target.value, prev.startDate),
                    }))
                  }
                  onBlur={(e) =>
                    setEditBatchForm((prev) => ({
                      ...prev,
                      startDate: normalizeDateBlur(e.target.value),
                    }))
                  }
                  className={FORM_CARD_FIELD_CLS}
                />
              </div>

              <div className="space-y-0.5">
                <Label className={FORM_CARD_LABEL_CLS}>Batch End Date</Label>
                <Input
                  type="text"
                  inputMode="numeric"
                  placeholder="DD-MM-YYYY"
                  value={editBatchForm.endDate}
                  onChange={(e) =>
                    setEditBatchForm((prev) => ({
                      ...prev,
                      endDate: handleDateTyping(e.target.value, prev.endDate),
                    }))
                  }
                  onBlur={(e) =>
                    setEditBatchForm((prev) => ({
                      ...prev,
                      endDate: normalizeDateBlur(e.target.value),
                    }))
                  }
                  className={FORM_CARD_FIELD_CLS}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-2">
              <div className="space-y-0.5">
                <Label className={FORM_CARD_LABEL_CLS}>Class Timings</Label>
                <Input
                  value={editBatchForm.classTime}
                  onChange={(e) => setEditBatchForm({ ...editBatchForm, classTime: e.target.value })}
                  className={FORM_CARD_FIELD_CLS}
                />
              </div>
              <div className="space-y-0.5">
                <Label className={FORM_CARD_LABEL_CLS}>Batch Order (Optional)</Label>
                <Input
                  type="number"
                  min="1"
                  value={editBatchForm.order}
                  onChange={(e) => setEditBatchForm({ ...editBatchForm, order: e.target.value === '' ? '' : Number(e.target.value) })}
                  className={FORM_CARD_FIELD_CLS}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-2">
              <div className="space-y-0.5">
                <Label className={FORM_CARD_LABEL_CLS}>Batch Monthly Fee (₹)</Label>
                <Input
                  type="number"
                  min="0"
                  value={editBatchForm.monthlyFee > 0 ? editBatchForm.monthlyFee : ''}
                  onChange={(e) => {
                    const m = e.target.value === '' ? 0 : Number(e.target.value);
                    setEditBatchForm((prev) => ({
                      ...prev,
                      monthlyFee: m,
                      courseFee: m > 0 ? m * 12 : 0,
                    }));
                  }}
                  className={FORM_CARD_FIELD_CLS}
                />
              </div>
              <div className="space-y-0.5">
                <Label className={FORM_CARD_LABEL_CLS}>Batch Yearly Fee (₹)</Label>
                <Input
                  type="number"
                  min="0"
                  value={editBatchForm.courseFee > 0 ? editBatchForm.courseFee : ''}
                  onChange={(e) => {
                    const y = e.target.value === '' ? 0 : Number(e.target.value);
                    setEditBatchForm((prev) => ({
                      ...prev,
                      courseFee: y,
                      monthlyFee: y > 0 ? Math.round(y / 12) : 0,
                    }));
                  }}
                  className={FORM_CARD_FIELD_CLS}
                />
              </div>
            </div>

            {/* Row 5: Subjects */}
            <BatchSubjectsField
              subjects={editBatchForm.subjects}
              orderLocked={editBatchForm.subjectsOrderLocked}
              onChange={(next, locked) =>
                setEditBatchForm((prev) => ({
                  ...prev,
                  subjects: next,
                  subjectsOrderLocked: locked ?? prev.subjectsOrderLocked,
                }))
              }
              modalOpen={isEditBatchOpen}
            />

            {/* Row 6: Assign Teachers & Timing */}
            <BatchTeacherAssignmentsField
              teachers={state.teachers}
              subjects={editBatchForm.subjects}
              extraSubjects={allBatchSubjects}
              assignments={editBatchForm.subjectTeachers}
              onChange={(next) => setEditBatchForm((prev) => ({ ...prev, subjectTeachers: next }))}
              onRequestAddTeacher={
                onOpenTeachersSection
                  ? () => {
                      setIsEditBatchOpen(false);
                      onOpenTeachersSection();
                    }
                  : undefined
              }
            />

            <DialogFooter className="pt-1.5">
              <Button type="submit" className={FORM_CARD_SUBMIT_BTN_CLS}>
                <span>UPDATE BATCH</span>
                <ArrowRight className="w-3.5 h-3.5 text-white/90 group-hover:translate-x-0.5 transition-transform duration-150 shrink-0" />
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
