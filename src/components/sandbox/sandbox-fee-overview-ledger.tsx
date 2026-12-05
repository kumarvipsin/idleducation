'use client';

import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  ChevronDown,
  GraduationCap,
  IndianRupee,
  Printer,
  Receipt,
  Search,
  Share2,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  SANDBOX_FEE_BRANCHES,
  formatDisplayDdMmYyyy,
  getSandboxOverdueDays,
  getSandboxStudentStatusForMonth,
  type SandboxAdmissionRecord,
  type SandboxErpState,
  type SandboxFeeLedgerEntry,
  type SandboxFeePayment,
} from '@/lib/sandbox-erp-store';

const FILTER_TRIGGER_CLS =
  'h-7 !border-0 !border-b-0 !shadow-none !ring-0 !outline-none px-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white focus:!outline-none focus:!ring-0 focus:!ring-offset-0 focus:!shadow-none data-[state=open]:!shadow-none data-[state=open]:!border-b-0 gap-1 cursor-pointer w-auto [&>span]:line-clamp-none [&>svg]:w-3 [&>svg]:h-3 [&>svg]:opacity-60 tracking-wider uppercase';

function getClassSortKey(name: string) {
  const m = (name || '').match(/(\d+)(?:\s*[-–]\s*(\d+))?/);
  if (!m) return { start: 9999, end: 9999, text: (name || '').toLowerCase() };
  const start = parseInt(m[1], 10);
  const end = m[2] ? parseInt(m[2], 10) : start;
  return { start, end, text: (name || '').toLowerCase() };
}

function getBranchOrderIndex(branchId: string): number {
  const idx = SANDBOX_FEE_BRANCHES.findIndex((b) => b.id === branchId);
  return idx === -1 ? 999 : idx;
}

function getBranchShortLabel(branchId: string): string {
  const found = SANDBOX_FEE_BRANCHES.find((b) => b.id === branchId);
  if (found) return found.displayName;
  return branchId === 'unassigned' ? 'Other Branch' : branchId;
}

function OverdueDaysLabel({ days }: { days: number }) {
  if (days <= 0) return null;
  return (
    <span className="inline-flex flex-col items-start justify-center leading-none text-rose-600 dark:text-rose-400 shrink-0 ml-2 whitespace-nowrap">
      <span className="flex items-baseline gap-0.5 leading-none">
        <strong className="font-bold text-[10.5px] tabular-nums leading-none">{days}</strong>
        <span className="text-[8px] font-medium leading-none">{days === 1 ? 'day' : 'days'}</span>
      </span>
      <span className="text-[8px] font-semibold leading-none mt-0.5">Overdue</span>
    </span>
  );
}

export function SandboxOverviewTab({
  state,
  selectedBranch,
  selectedMonth,
  monthLedgers,
  admissionsById,
  onOpenCollectModal,
  onOpenReceiptModal,
  onShareReceipt,
  onViewAllOverdue,
}: {
  state: SandboxErpState;
  selectedBranch: string;
  selectedMonth: string;
  monthLedgers: SandboxFeeLedgerEntry[];
  admissionsById: Map<string, SandboxAdmissionRecord>;
  onOpenCollectModal: (entry: SandboxFeeLedgerEntry) => void;
  onOpenReceiptModal: (payment: SandboxFeePayment) => void;
  onShareReceipt: (payment: SandboxFeePayment) => void;
  onViewAllOverdue: () => void;
}) {
  const [expandedClassBranchId, setExpandedClassBranchId] = useState<string | null>(null);
  const [expandedOverdueBranchId, setExpandedOverdueBranchId] = useState<string | null>(null);
  const [expandedReceiptBranchId, setExpandedReceiptBranchId] = useState<string | null>(null);

  // Build Class-wise overview grouped cleanly by branch (exact match with Manage Fees)
  const filteredClasses = useMemo(() => {
    return state.classes.filter((c) => selectedBranch === 'all' || c.branchId === selectedBranch);
  }, [state.classes, selectedBranch]);

  const classBranchGroups = useMemo(() => {
    const groupedMap = new Map<
      string,
      Array<{
        classId: string;
        className: string;
        branchId: string;
        studentCount: number;
        expectedFee: number;
        receivedFee: number;
        pendingFee: number;
      }>
    >();

    filteredClasses.forEach((cls) => {
      const classAdmissions = state.admissions.filter((a) => a.classId === cls.id);
      const classLedgers = monthLedgers.filter((l) => {
        const adm = admissionsById.get(l.studentUniqueId);
        return adm?.classId === cls.id || (l.className === cls.name && l.branchId === cls.branchId);
      });

      const list = groupedMap.get(cls.branchId) || [];
      list.push({
        classId: cls.id,
        className: cls.name,
        branchId: cls.branchId,
        studentCount: classAdmissions.length,
        expectedFee: classLedgers.reduce((s, l) => s + Number(l.netPayable || 0), 0),
        receivedFee: classLedgers.reduce((s, l) => s + Number(l.paidAmount || 0), 0),
        pendingFee: classLedgers.reduce((s, l) => s + Number(l.balanceAmount || 0), 0),
      });
      groupedMap.set(cls.branchId, list);
    });

    return Array.from(groupedMap.entries())
      .sort(([aId], [bId]) => {
        const diff = getBranchOrderIndex(aId) - getBranchOrderIndex(bId);
        return diff !== 0 ? diff : aId.localeCompare(bId);
      })
      .map(([branchId, items]) => {
        const sortedItems = [...items].sort((a, b) => {
          const ka = getClassSortKey(a.className);
          const kb = getClassSortKey(b.className);
          if (ka.start !== kb.start) return ka.start - kb.start;
          if (ka.end !== kb.end) return ka.end - kb.end;
          return ka.text.localeCompare(kb.text);
        });
        return {
          branchId,
          branchLabel: getBranchShortLabel(branchId),
          items: sortedItems,
          totalStudents: sortedItems.reduce((s, x) => s + x.studentCount, 0),
          totalExpected: sortedItems.reduce((s, x) => s + x.expectedFee, 0),
          totalReceived: sortedItems.reduce((s, x) => s + x.receivedFee, 0),
          totalPending: sortedItems.reduce((s, x) => s + x.pendingFee, 0),
        };
      });
  }, [filteredClasses, state.admissions, monthLedgers, admissionsById]);

  const activeClassBranchId =
    expandedClassBranchId === '__none__'
      ? null
      : expandedClassBranchId && classBranchGroups.some((g) => g.branchId === expandedClassBranchId)
        ? expandedClassBranchId
        : classBranchGroups[0]?.branchId || null;

  // Overdue items grouped by branch
  const overdueGroups = useMemo(() => {
    const overdueList = monthLedgers.filter((l) => l.status === 'OVERDUE' && l.balanceAmount > 0);
    const groupedMap = new Map<string, SandboxFeeLedgerEntry[]>();
    overdueList.forEach((item) => {
      const adm = admissionsById.get(item.studentUniqueId);
      const bId = adm?.branchId || item.branchId || 'unassigned';
      const arr = groupedMap.get(bId) || [];
      arr.push(item);
      groupedMap.set(bId, arr);
    });

    return Array.from(groupedMap.entries())
      .sort(([aId], [bId]) => {
        const diff = getBranchOrderIndex(aId) - getBranchOrderIndex(bId);
        return diff !== 0 ? diff : aId.localeCompare(bId);
      })
      .map(([branchId, allItems]) => ({
        branchId,
        branchLabel: getBranchShortLabel(branchId),
        items: allItems.slice(0, 5),
        totalCount: allItems.length,
        totalOverdueAmount: allItems.reduce((s, x) => s + Number(x.balanceAmount || 0), 0),
      }));
  }, [monthLedgers, admissionsById]);

  const totalOverdueStudents = useMemo(
    () => overdueGroups.reduce((s, g) => s + g.totalCount, 0),
    [overdueGroups]
  );

  const activeOverdueBranchId =
    expandedOverdueBranchId === '__none__'
      ? null
      : expandedOverdueBranchId && overdueGroups.some((g) => g.branchId === expandedOverdueBranchId)
        ? expandedOverdueBranchId
        : overdueGroups[0]?.branchId || null;

  // Receipts filtered by branch & selected month (fallback to all branch receipts if none this month)
  const receiptGroups = useMemo(() => {
    const branchPayments = state.feePayments.filter((p) => {
      const adm = admissionsById.get(p.studentUniqueId);
      const bId = p.branchId || adm?.branchId;
      if (selectedBranch !== 'all' && bId && bId !== selectedBranch) return false;
      return true;
    });

    const thisMonthPayments = branchPayments.filter(
      (p) => !p.month || p.month === selectedMonth
    );
    const source = thisMonthPayments.length > 0 ? thisMonthPayments : branchPayments;

    const groupedMap = new Map<string, SandboxFeePayment[]>();
    source.forEach((pay) => {
      const adm = admissionsById.get(pay.studentUniqueId);
      const bId = pay.branchId || adm?.branchId || 'unassigned';
      const arr = groupedMap.get(bId) || [];
      arr.push(pay);
      groupedMap.set(bId, arr);
    });

    return Array.from(groupedMap.entries())
      .sort(([aId], [bId]) => {
        const diff = getBranchOrderIndex(aId) - getBranchOrderIndex(bId);
        return diff !== 0 ? diff : aId.localeCompare(bId);
      })
      .map(([branchId, allItems]) => {
        const sortedItems = [...allItems].sort((a, b) => {
          const dCmp = String(b.paymentDate || '').localeCompare(String(a.paymentDate || ''));
          if (dCmp !== 0) return dCmp;
          return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
        });
        return {
          branchId,
          branchLabel: getBranchShortLabel(branchId),
          items: sortedItems.slice(0, 3),
          totalCount: allItems.length,
          totalAmount: allItems.reduce((s, p) => s + Number(p.amount || 0), 0),
        };
      });
  }, [state.feePayments, selectedBranch, selectedMonth, admissionsById]);

  const activeReceiptBranchId =
    expandedReceiptBranchId === '__none__'
      ? null
      : expandedReceiptBranchId && receiptGroups.some((g) => g.branchId === expandedReceiptBranchId)
        ? expandedReceiptBranchId
        : receiptGroups[0]?.branchId || null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-sans">
      {/* Left 2 Cols: Class-Wise Fee Overview + Overdue Fee Alerts */}
      <div className="lg:col-span-2 space-y-4">
        {/* 1. CLASS-WISE FEE OVERVIEW */}
        <Card className="rounded-2xl border border-[#E6ECF4] dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
          <CardHeader className="py-3.5 sm:py-4 px-5 sm:px-6 border-b border-slate-100/90 dark:border-slate-800/80">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <CardTitle className="text-[15.5px] sm:text-[16.5px] font-bold text-slate-950 dark:text-white tracking-[-0.015em] uppercase leading-snug">
                  CLASS-WISE FEE OVERVIEW
                </CardTitle>
              </div>
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums uppercase tracking-[0.06em] whitespace-nowrap shrink-0">
                TOTAL CLASSES {filteredClasses.length}
              </span>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            <div className="overflow-x-auto [scrollbar-width:thin]">
              <div className="min-w-[620px] w-full text-left text-xs sm:text-sm">
                <div className="grid grid-cols-[minmax(140px,1.45fr)_minmax(100px,1fr)_78px_minmax(92px,1fr)_minmax(92px,1fr)_minmax(92px,1fr)_34px] items-center bg-slate-50/70 dark:bg-slate-900/60 text-slate-500/90 dark:text-slate-400 font-semibold uppercase tracking-[0.06em] text-[10.5px] border-b border-slate-100 dark:border-slate-800">
                  <div className="py-2.5 sm:py-3 px-3.5 sm:px-4 pl-5 sm:pl-6 whitespace-nowrap">
                    CLASS / COURSE
                  </div>
                  <div className="py-2.5 sm:py-3 px-3.5 sm:px-4 whitespace-nowrap">BRANCH</div>
                  <div className="py-2.5 sm:py-3 px-3.5 sm:px-4 text-center whitespace-nowrap">
                    STUDENTS
                  </div>
                  <div className="py-2.5 sm:py-3 px-3.5 sm:px-4 text-right whitespace-nowrap">
                    EXPECTED
                  </div>
                  <div className="py-2.5 sm:py-3 px-3.5 sm:px-4 text-right whitespace-nowrap">
                    RECEIVED
                  </div>
                  <div className="py-2.5 sm:py-3 px-3.5 sm:px-4 text-right whitespace-nowrap">
                    PENDING
                  </div>
                  <div className="py-2.5 sm:py-3 pr-4 sm:pr-5" />
                </div>

                {classBranchGroups.length === 0 ? (
                  <div className="py-10 text-center text-slate-400">
                    <GraduationCap className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-700 mb-2" />
                    <p className="font-semibold text-xs text-slate-600 dark:text-slate-300">
                      No classes added yet
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Setup classes &amp; batches in Admission Portals → Class &amp; Batch.
                    </p>
                  </div>
                ) : (
                  <div>
                    {classBranchGroups.map((group, gIdx) => {
                      const isOpen = activeClassBranchId === group.branchId;
                      return (
                        <div key={group.branchId}>
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedClassBranchId(isOpen ? '__none__' : group.branchId)
                            }
                            aria-expanded={isOpen}
                            className={`w-full min-h-[42px] grid grid-cols-[minmax(140px,1.45fr)_minmax(100px,1fr)_78px_minmax(92px,1fr)_minmax(92px,1fr)_minmax(92px,1fr)_34px] items-center bg-[#F6F9FF] hover:bg-blue-50/80 dark:bg-blue-950/25 dark:hover:bg-blue-950/40 border-b border-[#E4ECFA] dark:border-blue-900/50 transition-colors cursor-pointer text-left ${
                              gIdx > 0 ? 'border-t' : ''
                            }`}
                          >
                            <div className="col-span-2 py-2.5 px-3.5 sm:px-4 pl-5 sm:pl-6 whitespace-nowrap">
                              <div className="inline-flex items-center gap-2">
                                <span className="w-5 h-5 rounded-md bg-blue-100/75 dark:bg-blue-900/40 inline-flex items-center justify-center shrink-0">
                                  <Building2 className="w-3 h-3 text-[#2864E8] dark:text-blue-400" />
                                </span>
                                <span className="text-[11.5px] font-bold uppercase tracking-[0.055em] text-slate-900 dark:text-white leading-none">
                                  {group.branchLabel}
                                </span>
                                <span className="text-[9.5px] font-semibold uppercase tracking-[0.045em] px-2 py-[3px] rounded-full bg-white/95 dark:bg-slate-900 border border-blue-200/75 dark:border-blue-800/60 text-[#2864E8] dark:text-blue-400 tabular-nums leading-none shrink-0">
                                  {group.items.length} {group.items.length === 1 ? 'CLASS' : 'CLASSES'}
                                </span>
                              </div>
                            </div>
                            <div className="py-2.5 px-3.5 sm:px-4 text-center whitespace-nowrap">
                              <span className="text-[13.5px] font-bold text-slate-900 dark:text-white tabular-nums">
                                {group.totalStudents}
                              </span>
                            </div>
                            <div className="py-2.5 px-3.5 sm:px-4 text-right text-[13.5px] font-bold text-slate-900 dark:text-white tabular-nums whitespace-nowrap tracking-[-0.01em]">
                              ₹{group.totalExpected.toLocaleString('en-IN')}
                            </div>
                            <div className="py-2.5 px-3.5 sm:px-4 text-right text-[13.5px] font-bold text-emerald-600 dark:text-emerald-400 tabular-nums whitespace-nowrap tracking-[-0.01em]">
                              ₹{group.totalReceived.toLocaleString('en-IN')}
                            </div>
                            <div className="py-2.5 px-3.5 sm:px-4 text-right text-[13.5px] font-bold text-amber-600 dark:text-amber-400 tabular-nums whitespace-nowrap tracking-[-0.01em]">
                              ₹{group.totalPending.toLocaleString('en-IN')}
                            </div>
                            <div className="py-2.5 pr-4 sm:pr-5 flex items-center justify-end">
                              <ChevronDown
                                className={`w-3.5 h-3.5 transition-transform duration-200 shrink-0 ${
                                  isOpen
                                    ? 'rotate-180 text-[#2864E8] dark:text-blue-400'
                                    : 'text-slate-400 dark:text-slate-500'
                                }`}
                              />
                            </div>
                          </button>

                          <div
                            className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                              isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                            }`}
                          >
                            <div className="overflow-hidden">
                              <div className="divide-y divide-slate-100/90 dark:divide-slate-800/70">
                                {group.items.map((item) => (
                                  <div
                                    key={item.classId}
                                    className="grid grid-cols-[minmax(140px,1.45fr)_minmax(100px,1fr)_78px_minmax(92px,1fr)_minmax(92px,1fr)_minmax(92px,1fr)_34px] items-center bg-white hover:bg-slate-50/70 dark:bg-slate-900 dark:hover:bg-slate-800/40 transition-colors duration-150"
                                  >
                                    <div className="py-3 px-3.5 sm:px-4 pl-7 sm:pl-8 font-semibold text-slate-800 dark:text-slate-100 text-[13px] whitespace-nowrap tracking-[-0.01em] truncate">
                                      {item.className}
                                    </div>
                                    <div className="py-3 px-3.5 sm:px-4 text-slate-400 dark:text-slate-500 text-[11.5px] font-normal whitespace-nowrap truncate">
                                      {group.branchLabel}
                                    </div>
                                    <div className="py-3 px-3.5 sm:px-4 text-center whitespace-nowrap">
                                      <span className="text-[12.5px] font-medium text-slate-600 dark:text-slate-300 tabular-nums">
                                        {item.studentCount}
                                      </span>
                                    </div>
                                    <div className="py-3 px-3.5 sm:px-4 text-right font-semibold text-slate-800 dark:text-slate-100 text-[13px] tabular-nums whitespace-nowrap tracking-[-0.01em]">
                                      ₹{item.expectedFee.toLocaleString('en-IN')}
                                    </div>
                                    <div className="py-3 px-3.5 sm:px-4 text-right font-semibold text-emerald-600 dark:text-emerald-400 text-[13px] tabular-nums whitespace-nowrap tracking-[-0.01em]">
                                      ₹{item.receivedFee.toLocaleString('en-IN')}
                                    </div>
                                    <div className="py-3 px-3.5 sm:px-4 text-right font-semibold text-amber-600 dark:text-amber-400 text-[13px] tabular-nums whitespace-nowrap tracking-[-0.01em]">
                                      ₹{item.pendingFee.toLocaleString('en-IN')}
                                    </div>
                                    <div className="py-3 pr-4 sm:pr-5" />
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 2. OVERDUE FEE ALERTS */}
        {totalOverdueStudents > 0 && (
          <Card className="rounded-2xl border border-[#E6ECF4] dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
            <CardHeader className="py-3.5 sm:py-4 px-5 sm:px-6 border-b border-slate-100/90 dark:border-slate-800/80">
              <div className="flex items-center justify-between gap-3">
                <CardTitle className="text-[14.5px] sm:text-[15.5px] font-bold tracking-[-0.015em] text-slate-950 dark:text-white inline-flex items-center gap-1.5 truncate leading-snug">
                  <span>Overdue Fee Alerts</span>
                  <AlertTriangle className="w-4 h-4 shrink-0 text-amber-500" />
                </CardTitle>
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums uppercase tracking-[0.06em] whitespace-nowrap shrink-0">
                  TOTAL STUDENT {totalOverdueStudents}
                </span>
              </div>
            </CardHeader>

            <CardContent className="p-0">
              {overdueGroups.map((group, gIdx) => {
                const isOpen = activeOverdueBranchId === group.branchId;
                return (
                  <div key={group.branchId}>
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedOverdueBranchId(isOpen ? '__none__' : group.branchId)
                      }
                      aria-expanded={isOpen}
                      className={`w-full min-h-[42px] px-5 sm:px-6 py-2.5 bg-[#F6F9FF] hover:bg-blue-50/80 dark:bg-blue-950/25 dark:hover:bg-blue-950/40 border-b border-[#E4ECFA] dark:border-blue-900/50 flex items-center justify-between gap-2 transition-colors cursor-pointer text-left ${
                        gIdx > 0 ? 'border-t' : ''
                      }`}
                    >
                      <div className="inline-flex items-center gap-2 min-w-0">
                        <span className="w-5 h-5 rounded-md bg-blue-100/75 dark:bg-blue-900/40 inline-flex items-center justify-center shrink-0">
                          <Building2 className="w-3 h-3 text-[#2864E8] dark:text-blue-400" />
                        </span>
                        <span className="text-[11.5px] font-bold uppercase tracking-[0.055em] text-slate-900 dark:text-white truncate leading-none">
                          {group.branchLabel}
                        </span>
                        <span className="text-[9.5px] font-semibold uppercase tracking-[0.045em] px-2 py-[3px] rounded-full bg-white/95 dark:bg-slate-900 border border-blue-200/75 dark:border-blue-800/60 text-[#2864E8] dark:text-blue-400 tabular-nums shrink-0 leading-none">
                          {group.totalCount} {group.totalCount === 1 ? 'STUDENT' : 'STUDENTS'}
                        </span>
                      </div>
                      <div className="inline-flex items-center gap-2 shrink-0">
                        <span className="text-[13.5px] font-bold text-rose-600 dark:text-rose-400 tabular-nums tracking-[-0.01em] leading-none">
                          ₹{group.totalOverdueAmount.toLocaleString('en-IN')}
                        </span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform duration-200 shrink-0 ${
                            isOpen
                              ? 'rotate-180 text-[#2864E8] dark:text-blue-400'
                              : 'text-slate-400 dark:text-slate-500'
                          }`}
                        />
                      </div>
                    </button>

                    <div
                      className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                        isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="divide-y divide-slate-100/90 dark:divide-slate-800/70">
                          {group.items.map((item) => {
                            const adm = admissionsById.get(item.studentUniqueId);
                            const oDays = getSandboxOverdueDays(item.dueDate);
                            return (
                              <div
                                key={item.id}
                                onClick={() => onOpenCollectModal(item)}
                                className="group px-5 sm:px-6 py-3 bg-white dark:bg-slate-900 hover:bg-rose-50/25 dark:hover:bg-rose-950/20 transition-colors duration-150 cursor-pointer"
                                title="Click to collect overdue fee"
                              >
                                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 sm:gap-4 items-center">
                                  <div className="sm:col-span-3 min-w-0">
                                    <div className="font-semibold text-slate-900 dark:text-white text-[13px] flex items-center gap-1.5 tracking-[-0.01em] truncate leading-snug group-hover:text-[#2864E8] transition-colors">
                                      <span className="truncate">
                                        {adm?.studentName || item.studentUniqueId}
                                      </span>
                                    </div>
                                    <div className="text-[11px] text-slate-400 dark:text-slate-500 font-normal truncate mt-0.5 leading-snug">
                                      Father :{' '}
                                      <span className="text-slate-600 dark:text-slate-300 font-medium capitalize">
                                        {adm?.fatherName || '—'}
                                      </span>
                                    </div>
                                  </div>

                                  <div className="sm:col-span-2 min-w-0">
                                    <div className="text-[12.5px] font-semibold text-slate-800 dark:text-slate-100 tracking-[-0.01em] truncate leading-snug">
                                      {item.className}
                                    </div>
                                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tracking-tight truncate mt-0.5 leading-snug">
                                      {item.courseName}
                                    </div>
                                  </div>

                                  <div className="sm:col-span-5 min-w-0 flex flex-col justify-center gap-1.5">
                                    <div className="text-[11.5px] font-normal text-slate-400 dark:text-slate-500 tracking-tight flex items-center leading-none">
                                      <span className="inline-block w-[66px] shrink-0">Join Date :</span>
                                      <span className="font-mono text-[11.5px] font-medium text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">
                                        {formatDisplayDdMmYyyy(adm?.joiningDate)}
                                      </span>
                                    </div>
                                    <div className="text-[11.5px] font-normal tracking-tight flex items-center flex-wrap sm:flex-nowrap gap-y-1 leading-none">
                                      <span className="inline-block w-[66px] shrink-0 text-rose-600 font-medium">
                                        Due Date :
                                      </span>
                                      <span className="font-mono text-[11.5px] font-medium text-rose-600 tabular-nums whitespace-nowrap">
                                        {formatDisplayDdMmYyyy(item.dueDate)}
                                      </span>
                                      <OverdueDaysLabel days={oDays} />
                                    </div>
                                  </div>

                                  <div className="sm:col-span-2 min-w-0 sm:text-right flex sm:flex-col items-center sm:items-end justify-between sm:justify-center pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100/90">
                                    <div className="font-bold text-rose-600 text-[14.5px] sm:text-[15px] tabular-nums tracking-[-0.015em] leading-snug whitespace-nowrap">
                                      ₹{item.balanceAmount.toLocaleString('en-IN')}
                                    </div>
                                    <div className="text-[10px] text-slate-400 font-medium tracking-tight leading-none mt-1 whitespace-nowrap">
                                      Overdue Amount
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          })}

                          {group.totalCount > 5 && (
                            <div className="px-5 sm:px-6 py-2.5 bg-slate-50/60 border-t border-slate-100/90 flex items-center justify-center">
                              <button
                                type="button"
                                onClick={onViewAllOverdue}
                                className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#2864E8] hover:text-blue-700 transition-colors cursor-pointer"
                              >
                                View All Overdue →
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Right 1 Col: Recent Receipts */}
      <div className="space-y-4">
        <Card className="rounded-2xl border border-[#E6ECF4] dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
          <CardHeader className="py-3.5 sm:py-4 px-4 sm:px-5 border-b border-slate-100/90 dark:border-slate-800/80">
            <div className="flex items-center justify-between gap-2.5">
              <CardTitle className="text-[15px] font-bold text-slate-950 dark:text-white tracking-[-0.015em] leading-none">
                Recent Receipts
              </CardTitle>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-50/90 dark:bg-emerald-950/40 border border-emerald-200/60 dark:border-emerald-800/50 text-emerald-700 dark:text-emerald-400 text-[9.5px] font-semibold uppercase tracking-[0.06em] leading-none shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live
              </span>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            {receiptGroups.length === 0 ? (
              <div className="py-8 text-center text-slate-400 px-4">
                <Receipt className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-700 mb-2" />
                <p className="font-semibold text-xs text-slate-600 dark:text-slate-300">
                  No recent receipts
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Recent fee payments will appear here.
                </p>
              </div>
            ) : (
              <div>
                {receiptGroups.map((group, gIdx) => {
                  const isOpen = activeReceiptBranchId === group.branchId;
                  return (
                    <div key={group.branchId}>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedReceiptBranchId(isOpen ? '__none__' : group.branchId)
                        }
                        aria-expanded={isOpen}
                        className={`w-full min-h-[42px] px-4 sm:px-5 py-2.5 bg-[#F6F9FF] hover:bg-blue-50/80 dark:bg-blue-950/25 dark:hover:bg-blue-950/40 border-b border-[#E4ECFA] dark:border-blue-900/50 flex items-center justify-between gap-2 transition-colors cursor-pointer text-left ${
                          gIdx > 0 ? 'border-t' : ''
                        }`}
                      >
                        <div className="inline-flex items-center gap-2 min-w-0">
                          <span className="w-5 h-5 rounded-md bg-blue-100/75 dark:bg-blue-900/40 inline-flex items-center justify-center shrink-0">
                            <Building2 className="w-3 h-3 text-[#2864E8] dark:text-blue-400" />
                          </span>
                          <span className="text-[11.5px] font-bold uppercase tracking-[0.055em] text-slate-900 dark:text-white truncate leading-none">
                            {group.branchLabel}
                          </span>
                          <span className="text-[9.5px] font-semibold uppercase tracking-[0.045em] px-2 py-[3px] rounded-full bg-white/95 dark:bg-slate-900 border border-blue-200/75 dark:border-blue-800/60 text-[#2864E8] dark:text-blue-400 tabular-nums shrink-0 leading-none">
                            {group.totalCount} {group.totalCount === 1 ? 'RECEIPT' : 'RECEIPTS'}
                          </span>
                        </div>
                        <div className="inline-flex items-center gap-2 shrink-0">
                          <span className="text-[13px] font-bold text-emerald-600 dark:text-emerald-400 tabular-nums tracking-[-0.01em] leading-none">
                            +₹{group.totalAmount.toLocaleString('en-IN')}
                          </span>
                          <ChevronDown
                            className={`w-3.5 h-3.5 transition-transform duration-200 shrink-0 ${
                              isOpen
                                ? 'rotate-180 text-[#2864E8] dark:text-blue-400'
                                : 'text-slate-400 dark:text-slate-500'
                            }`}
                          />
                        </div>
                      </button>

                      <div
                        className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                          isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                        }`}
                      >
                        <div className="overflow-hidden">
                          <div className="divide-y divide-slate-100/90 dark:divide-slate-800/70">
                            {group.items.map((pay) => (
                              <div
                                key={pay.id}
                                className="px-4 sm:px-5 py-3 bg-white hover:bg-slate-50/75 dark:bg-slate-900 dark:hover:bg-slate-800/40 transition-colors duration-150 space-y-1.5"
                              >
                                <div className="flex items-center justify-between gap-3">
                                  <span className="text-[13px] font-semibold text-slate-900 dark:text-white tracking-[-0.01em] truncate leading-snug">
                                    {pay.studentName}
                                  </span>
                                  <span className="text-[13px] font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums shrink-0 tracking-[-0.01em] leading-snug">
                                    +₹{pay.amount.toLocaleString('en-IN')}
                                  </span>
                                </div>
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-mono text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums tracking-tight leading-none truncate">
                                    {pay.receiptNo}
                                  </span>
                                  <span className="text-[9.5px] uppercase font-semibold tracking-[0.04em] px-1.5 py-[3px] rounded-md bg-slate-50/90 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300 leading-none shrink-0">
                                    {pay.mode}
                                  </span>
                                </div>
                                <div className="flex items-center justify-between gap-2 pt-0.5">
                                  <span className="text-[11px] font-normal text-slate-500 dark:text-slate-400 tabular-nums leading-none">
                                    Date: {formatDisplayDdMmYyyy(pay.paymentDate)}
                                  </span>
                                  <div className="flex items-center gap-1 -mr-1.5 -my-1 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => onOpenReceiptModal(pay)}
                                      title="Print / View Fee Receipt"
                                      className="w-7 h-7 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-[#2864E8] hover:bg-blue-50/90 transition-colors cursor-pointer"
                                    >
                                      <Printer className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => onShareReceipt(pay)}
                                      title="Share Receipt"
                                      className="w-7 h-7 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-emerald-600 hover:bg-emerald-50/90 transition-colors cursor-pointer"
                                    >
                                      <Share2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function SandboxFeeCollectionTab({
  state,
  selectedBranch,
  selectedMonth,
  selectedMonthLabel,
  monthLedgers,
  admissionsById,
  statusFilter,
  onStatusFilterChange,
  searchTerm,
  onSearchTermChange,
  onOpenCollectModal,
  onOpenRevertOrReceiptModal,
}: {
  state: SandboxErpState;
  selectedBranch: string;
  selectedMonth: string;
  selectedMonthLabel: string;
  monthLedgers: SandboxFeeLedgerEntry[];
  admissionsById: Map<string, SandboxAdmissionRecord>;
  statusFilter: string;
  onStatusFilterChange: (val: string) => void;
  searchTerm: string;
  onSearchTermChange: (val: string) => void;
  onOpenCollectModal: (entry: SandboxFeeLedgerEntry) => void;
  onOpenRevertOrReceiptModal: (entry: SandboxFeeLedgerEntry) => void;
}) {
  const [sessionFilter, setSessionFilter] = useState('all');
  const [classFilter, setClassFilter] = useState('all');
  const [batchFilter, setBatchFilter] = useState('all');
  const [isLedgerSearchOpen, setIsLedgerSearchOpen] = useState(false);
  const ledgerSearchInputRef = useRef<HTMLInputElement | null>(null);

  const availableSessions = useMemo(() => {
    const set = new Set<string>(['2026-27']);
    state.classes.forEach((c) => {
      if (c.academicSession) set.add(c.academicSession);
    });
    return Array.from(set).sort();
  }, [state.classes]);

  const availableClasses = useMemo(() => {
    return state.classes.filter((c) => {
      if (selectedBranch !== 'all' && c.branchId !== selectedBranch) return false;
      if (sessionFilter !== 'all' && (c.academicSession || '2026-27') !== sessionFilter) return false;
      return true;
    });
  }, [state.classes, selectedBranch, sessionFilter]);

  const availableBatches = useMemo(() => {
    return state.batches.filter((b) => {
      if (selectedBranch !== 'all' && b.branchId !== selectedBranch) return false;
      if (classFilter !== 'all' && b.classId !== classFilter) return false;
      return true;
    });
  }, [state.batches, selectedBranch, classFilter]);

  const filteredLedger = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return monthLedgers
      .filter((entry) => {
        const adm = admissionsById.get(entry.studentUniqueId);
        if (sessionFilter !== 'all' && (adm?.session || '2026-27') !== sessionFilter) return false;
        if (classFilter !== 'all' && adm?.classId !== classFilter) return false;
        if (batchFilter !== 'all' && adm?.batchId !== batchFilter) return false;
        if (statusFilter !== 'all' && statusFilter !== 'ALL' && entry.status !== statusFilter) {
          return false;
        }
        if (q) {
          return (
            (adm?.studentName || '').toLowerCase().includes(q) ||
            entry.studentUniqueId.toLowerCase().includes(q) ||
            (adm?.phone || '').includes(q) ||
            (adm?.fatherPhone || '').includes(q) ||
            entry.courseName.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        const nameA = admissionsById.get(a.studentUniqueId)?.studentName || a.studentUniqueId;
        const nameB = admissionsById.get(b.studentUniqueId)?.studentName || b.studentUniqueId;
        return nameA.localeCompare(nameB, undefined, { sensitivity: 'base' });
      });
  }, [
    monthLedgers,
    admissionsById,
    sessionFilter,
    classFilter,
    batchFilter,
    statusFilter,
    searchTerm,
  ]);

  return (
    <Card className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_1px_3px_rgba(15,23,42,0.03)] font-sans overflow-hidden">
      <CardHeader className="py-2.5 sm:py-3 px-4 sm:px-6 border-b border-slate-100 dark:border-slate-800/80">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <CardTitle className="text-base sm:text-[17px] font-bold text-slate-900 dark:text-white tracking-tight uppercase">
              MONTHLY FEE COLLECTION
            </CardTitle>
            <CardDescription className="text-xs text-slate-400 font-normal mt-0.5">
              Track student payments and pending dues.
            </CardDescription>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap justify-end">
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

            <Select value={statusFilter} onValueChange={onStatusFilterChange}>
              <SelectTrigger className={FILTER_TRIGGER_CLS}>
                <SelectValue placeholder="STATUS">
                  {statusFilter === 'all' || statusFilter === 'ALL'
                    ? 'STATUS'
                    : statusFilter === 'PAID'
                      ? 'RECEIVED'
                      : statusFilter}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all" className="text-xs font-semibold">All Status</SelectItem>
                <SelectItem value="PAID" className="text-xs">RECEIVED</SelectItem>
                <SelectItem value="PARTIAL" className="text-xs">PARTIAL</SelectItem>
                <SelectItem value="PENDING" className="text-xs">PENDING</SelectItem>
                <SelectItem value="OVERDUE" className="text-xs">OVERDUE</SelectItem>
              </SelectContent>
            </Select>

            <div className="relative flex items-center justify-end">
              <div
                onClick={() => {
                  if (!isLedgerSearchOpen && !searchTerm) {
                    setIsLedgerSearchOpen(true);
                    setTimeout(() => ledgerSearchInputRef.current?.focus(), 150);
                  }
                }}
                className={`flex items-center rounded-full transition-all duration-300 ease-in-out border ${
                  isLedgerSearchOpen || searchTerm
                    ? 'w-48 sm:w-60 h-7 bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 shadow-xs px-2.5'
                    : 'w-7 h-7 bg-slate-100/90 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 border-transparent justify-center cursor-pointer'
                }`}
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!isLedgerSearchOpen && !searchTerm) {
                      setIsLedgerSearchOpen(true);
                      setTimeout(() => ledgerSearchInputRef.current?.focus(), 150);
                    } else if (isLedgerSearchOpen && !searchTerm) {
                      setIsLedgerSearchOpen(false);
                    }
                  }}
                  className={`shrink-0 flex items-center justify-center text-slate-500 hover:text-slate-800 transition-colors cursor-pointer ${
                    isLedgerSearchOpen || searchTerm ? 'w-4 h-4' : 'w-7 h-7 rounded-full'
                  }`}
                  title="Search students"
                >
                  <Search className="w-3.5 h-3.5" />
                </button>
                <input
                  ref={ledgerSearchInputRef}
                  type="text"
                  placeholder="Search student..."
                  value={searchTerm}
                  onChange={(e) => onSearchTermChange(e.target.value)}
                  onFocus={() => setIsLedgerSearchOpen(true)}
                  onBlur={() => {
                    if (!searchTerm.trim()) setIsLedgerSearchOpen(false);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      onSearchTermChange('');
                      setIsLedgerSearchOpen(false);
                    }
                  }}
                  className={`bg-transparent text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none transition-all duration-300 ${
                    isLedgerSearchOpen || searchTerm ? 'w-full ml-1.5 opacity-100 block' : 'w-0 ml-0 opacity-0 hidden'
                  }`}
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSearchTermChange('');
                      setIsLedgerSearchOpen(false);
                    }}
                    className="w-3.5 h-3.5 text-slate-400 hover:text-slate-600 shrink-0 ml-1 flex items-center justify-center cursor-pointer"
                    title="Clear search"
                  >
                    <X className="w-3 h-3" />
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
                <th className="py-2.5 sm:py-3 px-3.5 text-right whitespace-nowrap min-w-[85px]">
                  Total Fee
                </th>
                <th className="py-2.5 sm:py-3 px-3.5 text-right whitespace-nowrap min-w-[80px]">
                  Pending
                </th>
                <th className="py-2.5 sm:py-3 px-3.5 text-right whitespace-nowrap min-w-[80px]">
                  Received
                </th>
                <th className="py-2.5 sm:py-3 px-3.5 text-center whitespace-nowrap w-[110px] min-w-[100px]">
                  Status
                </th>
                <th className="py-2.5 sm:py-3 px-3.5 text-right pr-5 whitespace-nowrap min-w-[120px]">
                  Action
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {filteredLedger.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <IndianRupee className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-700 mb-2" />
                    <p className="font-semibold text-xs text-slate-600 dark:text-slate-300">
                      {classFilter !== 'all' ||
                      batchFilter !== 'all' ||
                      (statusFilter !== 'all' && statusFilter !== 'ALL') ||
                      searchTerm.trim()
                        ? 'No matching records'
                        : 'No fee records found'}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {classFilter !== 'all' ||
                      batchFilter !== 'all' ||
                      (statusFilter !== 'all' && statusFilter !== 'ALL') ||
                      searchTerm.trim()
                        ? 'Try adjusting your filters or search query.'
                        : `Enrolled students and fee records for ${selectedMonthLabel} will appear here.`}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredLedger.map((entry) => {
                  const adm = admissionsById.get(entry.studentUniqueId);
                  const stuStatus = adm
                    ? getSandboxStudentStatusForMonth(adm, selectedMonth)
                    : 'active';
                  const isPaused = stuStatus === 'disabled';
                  const isOver = !isPaused && entry.status === 'OVERDUE' && entry.balanceAmount > 0;
                  const oDays = isOver ? getSandboxOverdueDays(entry.dueDate) : 0;
                  const isYearlyFee = adm?.feeType === 'yearly_package';

                  return (
                    <tr
                      key={entry.id}
                      className={`transition-colors duration-150 ${
                        isOver
                          ? 'bg-rose-50/15 hover:bg-rose-50/30 dark:bg-rose-950/10'
                          : isYearlyFee
                            ? 'bg-[#FFFBEB] hover:bg-[#FEF3C7]/45'
                            : 'bg-white hover:bg-slate-50/60 dark:bg-slate-900 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <td className="py-3 px-3.5 pl-5 whitespace-nowrap align-middle">
                        <div className="font-semibold text-slate-900 dark:text-white text-[13.5px] sm:text-[14px] flex items-center gap-1.5 whitespace-nowrap tracking-tight leading-none h-[18px]">
                          <span>{adm?.studentName || entry.studentUniqueId}</span>
                        </div>
                        <div className="text-[11.5px] text-slate-500 dark:text-slate-400 font-normal whitespace-nowrap mt-1 leading-none h-[16px] flex items-center">
                          Father :{' '}
                          <span className="font-medium text-slate-700 dark:text-slate-300 capitalize ml-1">
                            {adm?.fatherName || '—'}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 dark:text-slate-500 font-normal whitespace-nowrap mt-1 leading-none h-[16px] flex items-center">
                          Admission No. :{' '}
                          <span className="font-mono font-medium text-slate-600 dark:text-slate-400 ml-1">
                            {entry.studentUniqueId}
                          </span>
                        </div>
                      </td>

                      <td className="py-3 px-3.5 whitespace-nowrap align-middle">
                        <div className="flex items-center gap-1 font-medium text-slate-700 dark:text-slate-200 text-[13px] whitespace-nowrap tracking-tight leading-none h-[18px]">
                          <span>{entry.className}</span>
                          {entry.courseName && (
                            <>
                              <span className="inline-block w-px h-3 bg-slate-200 dark:bg-slate-700 mx-1.5 shrink-0" />
                              <span>{entry.courseName}</span>
                            </>
                          )}
                        </div>
                        <div className="text-[11.5px] text-slate-400 dark:text-slate-500 font-normal whitespace-nowrap mt-1 leading-none h-[16px] flex items-center">
                          <span className="inline-block w-[64px] shrink-0">Join Date :</span>
                          <span className="font-mono font-medium text-slate-600 dark:text-slate-400 tabular-nums w-[74px] shrink-0">
                            {formatDisplayDdMmYyyy(adm?.joiningDate)}
                          </span>
                        </div>
                        {isPaused ? (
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
                              {formatDisplayDdMmYyyy(entry.dueDate)}
                            </span>
                            <OverdueDaysLabel days={oDays} />
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-3.5 whitespace-nowrap align-middle">
                        <div className="font-medium text-slate-700 dark:text-slate-300 text-[13px] font-mono tabular-nums whitespace-nowrap tracking-tight leading-none h-[18px] flex items-center">
                          {adm?.fatherPhone || adm?.phone || '—'}
                        </div>
                        {adm?.phone && adm.phone !== adm.fatherPhone && (
                          <div className="text-[11px] text-slate-400 dark:text-slate-500 font-mono tabular-nums whitespace-nowrap mt-1 leading-none h-[16px] flex items-center">
                            {adm.phone}
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-3.5 text-right whitespace-nowrap align-middle">
                        <div className="font-medium text-slate-900 dark:text-white text-[13.5px] font-mono tabular-nums tracking-tight whitespace-nowrap leading-none h-[18px] flex items-center justify-end">
                          ₹{Number(entry.netPayable || 0).toLocaleString('en-IN')}
                        </div>
                        {(entry.additionalSubjectFee || 0) > 0 && (
                          <div className="text-[10px] text-violet-600 font-medium mt-1 tabular-nums whitespace-nowrap leading-none">
                            Incl. +₹{entry.additionalSubjectFee?.toLocaleString('en-IN')} Addl
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-3.5 text-right whitespace-nowrap align-middle">
                        <div className="font-medium text-[13.5px] font-mono tabular-nums tracking-tight whitespace-nowrap leading-none h-[18px] flex items-center justify-end">
                          <span
                            className={
                              Number(entry.balanceAmount || 0) <= 0
                                ? 'text-slate-400 dark:text-slate-500'
                                : isOver
                                  ? 'text-rose-600 dark:text-rose-400'
                                  : 'text-amber-600 dark:text-amber-400'
                            }
                          >
                            ₹{Number(entry.balanceAmount || 0).toLocaleString('en-IN')}
                          </span>
                        </div>
                      </td>

                      <td className="py-3 px-3.5 text-right whitespace-nowrap align-middle">
                        <div className="font-medium text-emerald-600 dark:text-emerald-400 text-[13.5px] font-mono tabular-nums tracking-tight whitespace-nowrap leading-none h-[18px] flex items-center justify-end">
                          ₹{Number(entry.paidAmount || 0).toLocaleString('en-IN')}
                        </div>
                        {entry.lastPaymentDate && entry.paidAmount > 0 && (
                          <div className="text-[10px] text-slate-400 font-mono font-normal mt-1 tabular-nums whitespace-nowrap text-right leading-none h-[16px] flex items-center justify-end">
                            {formatDisplayDdMmYyyy(entry.lastPaymentDate)}
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-3.5 text-center whitespace-nowrap align-middle">
                        <span
                          className={`h-[28px] min-w-[78px] px-2.5 inline-flex items-center justify-center text-[11px] font-semibold tracking-wider rounded-md whitespace-nowrap uppercase ${
                            isPaused
                              ? 'bg-amber-50/80 text-amber-700 border border-amber-200/70'
                              : entry.status === 'PAID'
                                ? 'bg-emerald-50/80 text-emerald-700 border border-emerald-200/70'
                                : entry.status === 'PARTIAL'
                                  ? 'bg-amber-50/80 text-amber-700 border border-amber-200/70'
                                  : entry.status === 'OVERDUE'
                                    ? 'bg-rose-50/80 text-rose-600 border border-rose-200/70'
                                    : 'bg-slate-50 text-slate-700 border border-slate-200/80'
                          }`}
                        >
                          {isPaused ? 'PAUSED' : entry.status === 'PAID' ? 'RECEIVED' : entry.status}
                        </span>
                      </td>

                      <td className="py-3 px-3.5 text-right pr-5 whitespace-nowrap align-middle">
                        <div className="flex items-center justify-end gap-1.5 flex-nowrap whitespace-nowrap">
                          {entry.status === 'PAID' ? (
                            <button
                              type="button"
                              onClick={() => onOpenRevertOrReceiptModal(entry)}
                              className="h-[34px] min-w-[88px] px-2.5 rounded-[5px] border border-rose-200/80 dark:border-rose-900/40 bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 hover:bg-rose-50/80 hover:border-rose-300 text-[11px] font-semibold tracking-wider uppercase shadow-none whitespace-nowrap flex items-center justify-center cursor-pointer transition-colors"
                              title="Fee Receipt / Revert"
                            >
                              FEE RECEIPT
                            </button>
                          ) : (
                            <Button
                              size="sm"
                              disabled={isPaused}
                              onClick={() => onOpenCollectModal(entry)}
                              className="h-[34px] min-w-[88px] px-2.5 rounded-[5px] text-[11px] font-semibold tracking-wider uppercase bg-[#2864E8] hover:bg-[#1E4ED8] text-white shadow-none whitespace-nowrap flex items-center justify-center cursor-pointer transition-colors disabled:opacity-40"
                            >
                              COLLECT FEE
                            </Button>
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
  );
}
