'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Globe,
  IndianRupee,
  Printer,
  Receipt,
  RotateCcw,
  Share2,
  TrendingUp,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { SandboxErpShell } from '@/components/sandbox/sandbox-erp-shell';
import { SandboxStudentDirectory } from '@/components/sandbox/sandbox-student-directory';
import {
  SandboxFeeCollectionTab,
  SandboxOverviewTab,
} from '@/components/sandbox/sandbox-fee-overview-ledger';
import {
  SANDBOX_FEE_BRANCHES,
  collectSandboxFeePayment,
  computeSandboxMonthlyBreakdown,
  ensureSandboxLedgerEntry,
  formatDateShort,
  formatDisplayDdMmYyyy,
  getActiveSandboxAdditionalSubjectsForMonth,
  getCurrentYYYYMM,
  getSandboxOverdueDays,
  getSandboxStudentStatusForMonth,
  getTodayIsoDate,
  projectSandboxLedgersForMonth,
  revertSandboxLedgerToUnpaid,
  useSandboxErp,
  type SandboxFeeLedgerEntry,
  type SandboxFeePayment,
  type SandboxPaymentMode,
} from '@/lib/sandbox-erp-store';
import { IDL_RECEIPT_LOGO_DATA_URL } from '@/lib/receipt-logo';
import { useToast } from '@/hooks/use-toast';

const FULL_MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const SHORT_MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatMonthFullLabel(yyyyMm: string): string {
  const [y, m] = (yyyyMm || '').split('-');
  const idx = Number(m) - 1;
  if (!y || Number.isNaN(idx) || idx < 0 || idx > 11) return 'Select Month';
  return `${FULL_MONTH_NAMES[idx]} ${y}`;
}

export default function TestFeesPage() {
  const { state, hydrated } = useSandboxErp();
  const { toast } = useToast();

  const minPickerYear = 2026;
  const maxPickerYear = Math.max(minPickerYear + 1, new Date().getFullYear() + 1);

  const [activeTab, setActiveTab] = useState('overview');
  const [selectedBranch, setSelectedBranch] = useState('all');
  const [selectedMonth, setSelectedMonth] = useState(getCurrentYYYYMM());
  const [isBranchPickerOpen, setIsBranchPickerOpen] = useState(false);
  const [isMonthPickerOpen, setIsMonthPickerOpen] = useState(false);
  const [monthPickerYear, setMonthPickerYear] = useState(() => {
    const parsed = parseInt(getCurrentYYYYMM().split('-')[0], 10);
    const fallback = Number.isNaN(parsed) ? minPickerYear : parsed;
    return Math.min(maxPickerYear, Math.max(minPickerYear, fallback));
  });
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Collect Fee, Receipt & Revert Dialog States
  const [collectTarget, setCollectTarget] = useState<SandboxFeeLedgerEntry | null>(null);
  const [collectAmount, setCollectAmount] = useState('');
  const [collectMode, setCollectMode] = useState<SandboxPaymentMode | ''>('');
  const [collectDate, setCollectDate] = useState(getTodayIsoDate());
  const [collectNotes, setCollectNotes] = useState('');
  const [activeReceipt, setActiveReceipt] = useState<SandboxFeePayment | null>(null);
  const [revertTarget, setRevertTarget] = useState<SandboxFeeLedgerEntry | null>(null);

  useEffect(() => {
    if (!hydrated || typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const sid = params.get('studentId');
    const requestedTab = params.get('tab');
    if (sid) {
      setSearchTerm(sid);
      setActiveTab('ledger');
      return;
    }
    if (requestedTab && ['overview', 'ledger', 'students', 'receipts'].includes(requestedTab)) {
      setActiveTab(requestedTab);
    }
  }, [hydrated]);

  const branchOptions = useMemo(() => {
    return SANDBOX_FEE_BRANCHES.map((b) => ({ id: b.id, name: b.displayName })).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }, []);

  const admissionsById = useMemo(() => {
    const map = new Map<string, (typeof state.admissions)[0]>();
    state.admissions.forEach((a) => map.set(a.studentUniqueId, a));
    return map;
  }, [state.admissions]);

  const branchAdmissions = useMemo(() => {
    return state.admissions.filter((a) => {
      if (selectedBranch !== 'all' && a.branchId !== selectedBranch) return false;
      return true;
    });
  }, [state.admissions, selectedBranch]);

  const monthLedgers = useMemo(() => {
    return projectSandboxLedgersForMonth(state, selectedMonth, selectedBranch);
  }, [state, selectedMonth, selectedBranch]);

  const stats = useMemo(() => {
    const totalExpectedFee = monthLedgers.reduce((sum, l) => sum + l.netPayable, 0);
    const totalReceivedFee = monthLedgers.reduce((sum, l) => sum + l.paidAmount, 0);
    const totalPendingFee = monthLedgers.reduce((sum, l) => sum + l.balanceAmount, 0);
    const overdueCount = monthLedgers.filter((l) => l.status === 'OVERDUE' && l.balanceAmount > 0).length;
    const collectionRate =
      totalExpectedFee > 0 ? Math.round((totalReceivedFee / totalExpectedFee) * 100) : 0;
    const activeStudents = branchAdmissions.filter(
      (a) => getSandboxStudentStatusForMonth(a, selectedMonth) === 'active'
    ).length;
    const disabledStudents = branchAdmissions.length - activeStudents;

    return {
      totalExpectedFee,
      totalReceivedFee,
      totalPendingFee,
      overdueCount,
      collectionRate,
      totalStudents: branchAdmissions.length,
      activeStudents,
      disabledStudents,
    };
  }, [monthLedgers, branchAdmissions, selectedMonth]);

  const openCollectModal = (entry: SandboxFeeLedgerEntry) => {
    const persisted = ensureSandboxLedgerEntry(entry.studentUniqueId, entry.month) || entry;
    setCollectTarget(persisted);
    setCollectAmount(String(persisted.balanceAmount));
    setCollectMode('');
    setCollectDate(getTodayIsoDate());
    setCollectNotes('');
  };

  const handleCollectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!collectTarget || !collectMode) return;
    const amt = Number(collectAmount);
    if (!amt || amt <= 0) {
      toast({
        variant: 'destructive',
        title: 'Invalid Amount',
        description: 'Enter a valid payment amount greater than zero.',
      });
      return;
    }

    const receipt = collectSandboxFeePayment({
      ledgerId: collectTarget.id,
      amount: amt,
      mode: collectMode,
      paymentDate: collectDate,
      notes: collectNotes,
    });

    setCollectTarget(null);
    if (receipt) {
      setActiveReceipt(receipt);
      toast({
        title: `Receipt Generated • ${receipt.receiptNo}`,
        description: `Collected ₹${receipt.amount.toLocaleString('en-IN')} from ${receipt.studentName}.`,
      });
    }
  };

  const handleShareReceipt = async (pay: SandboxFeePayment) => {
    const shareText = [
      `IDL EDUCATION — FEE RECEIPT`,
      `Receipt No: ${pay.receiptNo}`,
      `Student: ${pay.studentName} (${pay.studentUniqueId})`,
      `Course: ${pay.className} — ${pay.courseName}`,
      `Month: ${pay.monthLabel}`,
      `Amount Received: ₹${pay.amount.toLocaleString('en-IN')} (${pay.mode})`,
      `Payment Date: ${formatDisplayDdMmYyyy(pay.paymentDate)}`,
    ].join('\n');

    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title: `Fee Receipt • ${pay.receiptNo}`, text: shareText });
        return;
      } catch {
        // Fallback to clipboard below
      }
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(shareText);
      toast({
        title: 'Receipt Copied',
        description: `Receipt ${pay.receiptNo} details copied to clipboard for sharing.`,
      });
    }
  };

  const openRevertOrReceiptModal = (entry: SandboxFeeLedgerEntry) => {
    setRevertTarget(entry);
  };

  const toolbarControlClass =
    'h-7 px-0.5 py-0.5 bg-transparent hover:bg-transparent border-0 rounded-none shadow-none ring-0 outline-none focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0 text-xs sm:text-[12.5px] font-semibold text-[#172033] dark:text-slate-100 hover:text-[#2864E8] dark:hover:text-blue-400 inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0';

  const feeToolbarControls = (
    <div className="flex items-center flex-wrap gap-3 sm:gap-5">
          {/* 1. Branch Selector Popover */}
          <Popover open={isBranchPickerOpen} onOpenChange={setIsBranchPickerOpen}>
            <PopoverTrigger asChild>
              <button
                type="button"
                aria-label="Select branch"
                className={`${toolbarControlClass} ${
                  isBranchPickerOpen ? 'text-[#2864E8] dark:text-blue-400' : ''
                }`}
              >
                <Building2 className="w-3.5 h-3.5 text-[#2864E8] dark:text-blue-400 shrink-0" />
                <span className="whitespace-nowrap">
                  {selectedBranch === 'all'
                    ? 'All Branches'
                    : branchOptions.find((b) => b.id === selectedBranch)?.name || 'All Branches'}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 shrink-0 ${
                    isBranchPickerOpen ? 'rotate-180 text-[#2864E8] dark:text-blue-400' : ''
                  }`}
                />
              </button>
            </PopoverTrigger>
            <PopoverContent
              align="start"
              sideOffset={8}
              className="w-[212px] p-2 rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            >
              <button
                type="button"
                onClick={() => {
                  setSelectedBranch('all');
                  setIsBranchPickerOpen(false);
                }}
                className={`h-8 w-full px-2.5 rounded-lg text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer select-none ${
                  selectedBranch === 'all'
                    ? 'bg-blue-100/80 dark:bg-blue-950/60 text-[#2864E8] dark:text-blue-400 font-semibold'
                    : 'bg-blue-50/75 hover:bg-blue-100/70 dark:bg-blue-950/35 dark:hover:bg-blue-950/55 text-[#2864E8] dark:text-blue-400 font-semibold'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <Globe className="w-3.5 h-3.5 text-[#2864E8] dark:text-blue-400 shrink-0" />
                  <span className="truncate">All Branches</span>
                </span>
                {selectedBranch === 'all' && (
                  <Check className="w-3.5 h-3.5 text-[#2864E8] dark:text-blue-400 shrink-0" />
                )}
              </button>

              <div className="my-1.5 border-t border-slate-100 dark:border-slate-800/80" />

              <div className="space-y-0.5">
                {branchOptions.map((b) => {
                  const isSelected = selectedBranch === b.id;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => {
                        setSelectedBranch(b.id);
                        setIsBranchPickerOpen(false);
                      }}
                      className={`h-8 w-full px-2.5 rounded-lg text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer select-none ${
                        isSelected
                          ? 'bg-blue-50/90 dark:bg-blue-950/40 text-[#2864E8] dark:text-blue-400 font-semibold'
                          : 'text-slate-700 dark:text-slate-200 font-medium hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <Building2
                          className={`w-3.5 h-3.5 shrink-0 ${
                            isSelected ? 'text-[#2864E8] dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'
                          }`}
                        />
                        <span className="truncate">{b.name}</span>
                      </span>
                      {isSelected && (
                        <Check className="w-3.5 h-3.5 text-[#2864E8] dark:text-blue-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </PopoverContent>
          </Popover>

          {/* 2. Date / Month Selector Popover */}
          <Popover
            open={isMonthPickerOpen}
            onOpenChange={(open) => {
              setIsMonthPickerOpen(open);
              if (open) {
                const parsedYear = parseInt((selectedMonth || `${minPickerYear}-01`).split('-')[0], 10);
                if (!Number.isNaN(parsedYear)) {
                  setMonthPickerYear(Math.min(maxPickerYear, Math.max(minPickerYear, parsedYear)));
                }
              }
            }}
          >
            <PopoverTrigger asChild>
              <button
                type="button"
                aria-label="Select month and year"
                className={`${toolbarControlClass} ${
                  isMonthPickerOpen ? 'text-[#2864E8] dark:text-blue-400' : ''
                }`}
              >
                <Calendar className="w-3.5 h-3.5 text-[#2864E8] dark:text-blue-400 shrink-0" />
                <span className="whitespace-nowrap">{formatMonthFullLabel(selectedMonth)}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 shrink-0 ${
                    isMonthPickerOpen ? 'rotate-180 text-[#2864E8] dark:text-blue-400' : ''
                  }`}
                />
              </button>
            </PopoverTrigger>
            <PopoverContent
              align="start"
              sideOffset={8}
              className="w-[236px] p-2.5 rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            >
              <div className="flex items-center justify-between px-1 pb-2 mb-2 border-b border-slate-100 dark:border-slate-800/80">
                <button
                  type="button"
                  disabled={monthPickerYear <= minPickerYear}
                  onClick={() => setMonthPickerYear((y) => Math.max(minPickerYear, y - 1))}
                  aria-label="Previous year"
                  className="h-6 w-6 rounded-md flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="text-xs font-bold text-slate-900 dark:text-white tracking-tight tabular-nums select-none">
                  {monthPickerYear}
                </span>
                <button
                  type="button"
                  disabled={monthPickerYear >= maxPickerYear}
                  onClick={() => setMonthPickerYear((y) => Math.min(maxPickerYear, y + 1))}
                  aria-label="Next year"
                  className="h-6 w-6 rounded-md flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-1">
                {SHORT_MONTH_NAMES.map((monthName, idx) => {
                  const monthValue = `${monthPickerYear}-${String(idx + 1).padStart(2, '0')}`;
                  const isSelected = selectedMonth === monthValue;
                  return (
                    <button
                      key={monthValue}
                      type="button"
                      onClick={() => {
                        setSelectedMonth(monthValue);
                        setIsMonthPickerOpen(false);
                      }}
                      className={`h-8 rounded-lg text-xs transition-all flex items-center justify-center select-none cursor-pointer ${
                        isSelected
                          ? 'bg-[#2864E8] text-white font-semibold shadow-xs hover:bg-[#1E4ED8]'
                          : 'text-slate-700 dark:text-slate-200 font-medium hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[#2864E8] dark:hover:text-blue-400'
                      }`}
                    >
                      {monthName}
                    </button>
                  );
                })}
              </div>
            </PopoverContent>
          </Popover>
    </div>
  );

  return (
    <SandboxErpShell
      state={state}
      activeTab={activeTab}
      onTabSelect={setActiveTab}
      toolbarControls={feeToolbarControls}
    >
      <div className="space-y-6">

        {/* TOP 5 FINANCIAL METRIC CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-4">
          <Card className="rounded-2xl border border-[#E9EEF5] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
            <CardContent className="p-4 flex flex-col justify-between h-full">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0" />
                <span className="text-[11.5px] font-semibold text-slate-500 uppercase tracking-[0.4px]">
                  Expected ({FULL_MONTH_NAMES[Math.max(0, (Number((selectedMonth || '').split('-')[1]) || 1) - 1)]})
                </span>
              </div>
              <div className="text-[24px] font-bold text-slate-900 tracking-tight mt-1.5 tabular-nums leading-tight">
                ₹{stats.totalExpectedFee.toLocaleString('en-IN')}
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                Active billable students: {stats.activeStudents}
              </p>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border border-[#E9EEF5] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
            <CardContent className="p-4 flex flex-col justify-between h-full">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                <span className="text-[11.5px] font-semibold text-emerald-700 uppercase tracking-[0.4px]">
                  Total Received
                </span>
              </div>
              <div className="text-[24px] font-bold text-emerald-600 tracking-tight mt-1.5 tabular-nums leading-tight">
                ₹{stats.totalReceivedFee.toLocaleString('en-IN')}
              </div>
              <p className="text-[11px] text-emerald-700/80 mt-0.5 truncate">
                {stats.collectionRate}% collected this month
              </p>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border border-[#E9EEF5] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
            <CardContent className="p-4 flex flex-col justify-between h-full">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                <span className="text-[11.5px] font-semibold text-amber-700 uppercase tracking-[0.4px]">
                  Pending Balance
                </span>
              </div>
              <div className="text-[24px] font-bold text-amber-600 tracking-tight mt-1.5 tabular-nums leading-tight">
                ₹{stats.totalPendingFee.toLocaleString('en-IN')}
              </div>
              <p className="text-[11px] text-amber-700/80 mt-0.5 truncate">
                Due to be collected
              </p>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border border-[#E9EEF5] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
            <CardContent className="p-4 flex flex-col justify-between h-full">
              <div className="flex items-center gap-1.5">
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    stats.overdueCount > 0 ? 'bg-rose-500 animate-pulse' : 'bg-slate-400'
                  }`}
                />
                <span
                  className={`text-[11.5px] font-semibold uppercase tracking-[0.4px] ${
                    stats.overdueCount > 0 ? 'text-rose-700' : 'text-slate-500'
                  }`}
                >
                  Overdue Alerts
                </span>
              </div>
              <div
                className={`text-[24px] font-bold mt-1.5 tracking-tight tabular-nums leading-tight ${
                  stats.overdueCount > 0 ? 'text-rose-600' : 'text-slate-800'
                }`}
              >
                {stats.overdueCount} {stats.overdueCount === 1 ? 'Student' : 'Students'}
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                Due date crossed
              </p>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border border-[#E9EEF5] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
            <CardContent className="p-4 flex flex-col justify-between h-full">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2864E8] shrink-0" />
                <span className="text-[11.5px] font-semibold text-blue-700 uppercase tracking-[0.4px]">
                  Total Enrolled
                </span>
              </div>
              <div className="text-[24px] font-bold text-[#2864E8] tracking-tight mt-1.5 tabular-nums leading-tight">
                {stats.totalStudents}
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                {stats.activeStudents} Active | {stats.disabledStudents} Paused
              </p>
            </CardContent>
          </Card>
        </div>

        {/* ORGANIZED NAVIGATION TABS (Matching Main Fee System) */}
        <Tabs
          value={activeTab}
          onValueChange={(val) => {
            setActiveTab(val);
            if (typeof window !== 'undefined') {
              window.history.replaceState(null, '', `/test-fees?tab=${encodeURIComponent(val)}`);
            }
          }}
          className="space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-[#2864E8] pb-2 sm:pb-2.5">
            <div className="overflow-x-auto no-scrollbar -mx-1 px-1">
              <TabsList className="bg-transparent dark:bg-transparent p-0 rounded-none h-auto flex items-center gap-1 sm:gap-6 min-w-max border-0 shadow-none">
                <TabsTrigger
                  value="overview"
                  className="flex items-center gap-1.5 py-1 px-2 text-[12px] sm:text-[12.5px] font-semibold tracking-[0.3px] transition-colors bg-transparent rounded-lg border-0 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 data-[state=active]:text-[#2864E8] data-[state=active]:font-semibold data-[state=active]:bg-transparent data-[state=active]:shadow-none shadow-none ring-0 outline-none focus:outline-none focus-visible:ring-0 uppercase cursor-pointer"
                >
                  <TrendingUp className="w-[15px] h-[15px] shrink-0" />
                  <span>OVERVIEW</span>
                </TabsTrigger>
                <TabsTrigger
                  value="ledger"
                  className="flex items-center gap-1.5 py-1 px-2 text-[12px] sm:text-[12.5px] font-semibold tracking-[0.3px] transition-colors bg-transparent rounded-lg border-0 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 data-[state=active]:text-[#2864E8] data-[state=active]:font-semibold data-[state=active]:bg-transparent data-[state=active]:shadow-none shadow-none ring-0 outline-none focus:outline-none focus-visible:ring-0 uppercase cursor-pointer"
                >
                  <IndianRupee className="w-[15px] h-[15px] shrink-0" />
                  <span>FEE COLLECTION</span>
                  {stats.overdueCount > 0 && (
                    <span className="ml-1 min-w-[15px] h-[15px] px-1 rounded-full bg-rose-500 text-white text-[9px] font-bold inline-flex items-center justify-center leading-none shadow-2xs">
                      {stats.overdueCount}
                    </span>
                  )}
                </TabsTrigger>
                <TabsTrigger
                  value="students"
                  className="flex items-center gap-1.5 py-1 px-2 text-[12px] sm:text-[12.5px] font-semibold tracking-[0.3px] transition-colors bg-transparent rounded-lg border-0 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 data-[state=active]:text-[#2864E8] data-[state=active]:font-semibold data-[state=active]:bg-transparent data-[state=active]:shadow-none shadow-none ring-0 outline-none focus:outline-none focus-visible:ring-0 uppercase cursor-pointer"
                >
                  <span
                    className="text-[13px] leading-none inline-flex items-center justify-center select-none shrink-0"
                    style={{ filter: 'grayscale(100%)', opacity: 0.75 }}
                    aria-hidden="true"
                  >
                    🧑‍🎓
                  </span>
                  <span>STUDENTS</span>
                </TabsTrigger>
                <TabsTrigger
                  value="receipts"
                  className="flex items-center gap-1.5 py-1 px-2 text-[12px] sm:text-[12.5px] font-semibold tracking-[0.3px] transition-colors bg-transparent rounded-lg border-0 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 data-[state=active]:text-[#2864E8] data-[state=active]:font-semibold data-[state=active]:bg-transparent data-[state=active]:shadow-none shadow-none ring-0 outline-none focus:outline-none focus-visible:ring-0 uppercase cursor-pointer"
                >
                  <Receipt className="w-[15px] h-[15px] shrink-0" />
                  <span>RECEIPTS</span>
                  {state.feePayments.length > 0 && (
                    <span className="ml-0.5 text-[10.5px] font-bold text-slate-400 tabular-nums">
                      ({state.feePayments.length})
                    </span>
                  )}
                </TabsTrigger>
              </TabsList>
            </div>
          </div>

          <TabsContent value="overview" className="space-y-6 mt-0">
            <SandboxOverviewTab
              state={state}
              selectedBranch={selectedBranch}
              selectedMonth={selectedMonth}
              monthLedgers={monthLedgers}
              admissionsById={admissionsById}
              onOpenCollectModal={openCollectModal}
              onOpenReceiptModal={setActiveReceipt}
              onShareReceipt={handleShareReceipt}
              onViewAllOverdue={() => {
                setStatusFilter('OVERDUE');
                setActiveTab('ledger');
                if (typeof window !== 'undefined') {
                  window.history.replaceState(null, '', '/test-fees?tab=ledger');
                }
              }}
            />
          </TabsContent>

          <TabsContent value="ledger" className="space-y-4 mt-0">
            <SandboxFeeCollectionTab
              state={state}
              selectedBranch={selectedBranch}
              selectedMonth={selectedMonth}
              selectedMonthLabel={formatMonthFullLabel(selectedMonth)}
              monthLedgers={monthLedgers}
              admissionsById={admissionsById}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
              searchTerm={searchTerm}
              onSearchTermChange={setSearchTerm}
              onOpenCollectModal={openCollectModal}
              onOpenRevertOrReceiptModal={openRevertOrReceiptModal}
            />
          </TabsContent>

          <TabsContent value="students" className="mt-0">
            <SandboxStudentDirectory
              mode="fees"
              state={state}
              selectedBranch={selectedBranch}
              selectedMonth={selectedMonth}
              selectedMonthLabel={formatMonthFullLabel(selectedMonth)}
              onOpenCollectLedger={openCollectModal}
            />
          </TabsContent>

          <TabsContent value="receipts" className="mt-0">
            <Card className="rounded-2xl border border-[#E9EEF5] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.03)] overflow-hidden">
              {state.feePayments.length === 0 ? (
                <p className="p-10 text-center text-xs text-slate-500">
                  No fee receipts generated yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        <th className="py-3 px-4">Receipt No</th>
                        <th className="py-3 px-4">Student &amp; Unique ID</th>
                        <th className="py-3 px-4">Course</th>
                        <th className="py-3 px-4">Month</th>
                        <th className="py-3 px-4">Mode</th>
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {state.feePayments.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50/60">
                          <td className="py-3 px-4 font-bold text-[#102A68]">{p.receiptNo}</td>
                          <td className="py-3 px-4">
                            <p className="font-bold text-slate-900">{p.studentName}</p>
                            <p className="text-[11px] text-[#2864E8]">{p.studentUniqueId}</p>
                          </td>
                          <td className="py-3 px-4 text-slate-600">{p.className} — {p.courseName}</td>
                          <td className="py-3 px-4 text-slate-600">{p.monthLabel}</td>
                          <td className="py-3 px-4">
                            <Badge variant="outline" className="text-[10px] font-semibold">{p.mode}</Badge>
                          </td>
                          <td className="py-3 px-4 text-slate-600 tabular-nums">{formatDateShort(p.paymentDate)}</td>
                          <td className="py-3 px-4 text-right font-bold text-emerald-600 tabular-nums">
                            ₹{p.amount.toLocaleString('en-IN')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Collect Payment Dialog (Exact Manage Fees UI) */}
      <Dialog open={Boolean(collectTarget)} onOpenChange={(open) => !open && setCollectTarget(null)}>
        <DialogContent
          onOpenAutoFocus={(e) => e.preventDefault()}
          className="max-w-[460px] w-[94vw] rounded-2xl p-4 sm:p-5 bg-white dark:bg-slate-950 text-left border border-slate-200/80 dark:border-slate-800 shadow-[0_20px_50px_-12px_rgba(15,23,42,0.12),0_4px_16px_rgba(15,23,42,0.04)] overflow-hidden font-sans"
        >
          <DialogHeader className="sr-only">
            <DialogTitle>Collect Fee Payment</DialogTitle>
            <DialogDescription>Record student fee payment and issue receipt.</DialogDescription>
          </DialogHeader>

          {collectTarget &&
            (() => {
              const stu = admissionsById.get(collectTarget.studentUniqueId);
              const oDays = getSandboxOverdueDays(collectTarget.dueDate);
              const isOverdue = oDays > 0 && collectTarget.balanceAmount > 0;
              const breakdown = stu
                ? computeSandboxMonthlyBreakdown(stu, collectTarget.month)
                : {
                    baseFee: collectTarget.baseAmount,
                    discountAmount: collectTarget.discountAmount,
                    discountPercent:
                      collectTarget.baseAmount > 0
                        ? Math.round((collectTarget.discountAmount / collectTarget.baseAmount) * 100)
                        : 0,
                    addlFee: collectTarget.additionalSubjectFee || 0,
                    netPayable: collectTarget.netPayable,
                  };
              const activeAddlSubs = stu
                ? getActiveSandboxAdditionalSubjectsForMonth(stu, collectTarget.month)
                : [];

              return (
                <form onSubmit={handleCollectSubmit} className="space-y-3 pt-1">
                  {/* Target Student Header */}
                  <div className="pb-3 border-b border-slate-100 dark:border-slate-800/80">
                    <div className="grid grid-cols-2 gap-x-4 sm:gap-x-6 gap-y-1.5 text-[12px] leading-tight">
                      <div className="flex items-center gap-1.5 min-w-0 h-[18px]">
                        <span className="text-[14px] font-bold text-slate-900 dark:text-white truncate tracking-tight">
                          {stu?.studentName || collectTarget.studentUniqueId}
                        </span>
                      </div>
                      <div className="flex items-center min-w-0 h-[18px]">
                        <span className="font-medium text-slate-500 text-[12px] truncate tracking-tight">
                          {collectTarget.className}
                        </span>
                        <span className="inline-block w-px h-3 bg-slate-200 mx-2 shrink-0" />
                        <span className="font-medium text-slate-500 text-[12px] truncate tracking-tight">
                          {collectTarget.courseName}
                        </span>
                      </div>

                      <div className="text-slate-400 font-normal truncate flex items-center h-[18px]">
                        Father :{' '}
                        <span className="font-medium text-slate-700 capitalize ml-1">
                          {stu?.fatherName || '—'}
                        </span>
                      </div>
                      <div className="text-slate-400 font-normal whitespace-nowrap flex items-center h-[18px]">
                        <span className="inline-block w-[64px] shrink-0">Join Date :</span>
                        <span className="font-mono font-medium text-slate-700 tabular-nums whitespace-nowrap">
                          {formatDisplayDdMmYyyy(stu?.joiningDate)}
                        </span>
                      </div>

                      <div className="text-slate-400 font-normal truncate flex items-center h-[18px]">
                        Admission No. :{' '}
                        <span className="font-mono font-medium text-slate-700 ml-1">
                          {collectTarget.studentUniqueId}
                        </span>
                      </div>
                      <div
                        className={`flex items-center min-w-0 whitespace-nowrap h-[18px] ${
                          isOverdue ? 'text-rose-600' : 'text-slate-400'
                        }`}
                      >
                        <span className="inline-block w-[64px] shrink-0">Due Date :</span>
                        <span
                          className={`font-mono font-medium tabular-nums whitespace-nowrap ${
                            isOverdue ? 'text-rose-600' : 'text-slate-700'
                          }`}
                        >
                          {formatDisplayDdMmYyyy(collectTarget.dueDate)}
                        </span>
                        {isOverdue && (
                          <span className="ml-2 text-[10px] font-bold text-rose-600">{oDays}d</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Fee Breakdown Card */}
                  <div className="space-y-2 text-xs pb-3 border-b border-slate-100 dark:border-slate-800/80">
                    <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-700">
                      <span>FEE BREAKDOWN</span>
                      <span className="text-[10px] font-medium text-slate-400 uppercase">
                        {collectTarget.monthLabel}
                      </span>
                    </div>

                    <div className="space-y-1.5 pt-0.5 text-xs">
                      <div className="flex justify-between items-center text-slate-500">
                        <span className="font-normal text-[12px]">Standard Fee:</span>
                        <span className="font-medium text-slate-700 font-mono tabular-nums text-[12.5px]">
                          ₹{breakdown.baseFee.toLocaleString('en-IN')}
                          <span className="text-[10.5px] text-slate-400 font-normal ml-0.5">/mo</span>
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-slate-500">
                        <span className="font-normal text-[12px]">Scholarship:</span>
                        <span className="font-medium text-emerald-600 font-mono tabular-nums text-[12.5px]">
                          {breakdown.discountPercent}% (-₹
                          {breakdown.discountAmount.toLocaleString('en-IN')})
                        </span>
                      </div>
                      {breakdown.addlFee > 0 && (
                        <div className="flex justify-between items-center text-slate-500">
                          <span className="flex items-center gap-1.5">
                            <span className="font-normal text-[12px]">Additional Subjects:</span>
                            <span className="text-[9.5px] text-violet-600 font-semibold bg-violet-50 border border-violet-200/60 px-1.5 py-0.5 rounded">
                              {activeAddlSubs.length || 1} subj
                            </span>
                          </span>
                          <span className="font-medium text-violet-600 font-mono tabular-nums text-[12.5px]">
                            +₹{breakdown.addlFee.toLocaleString('en-IN')}
                            <span className="text-[10.5px] text-slate-400 font-normal ml-0.5">/mo</span>
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex justify-between items-baseline pt-2 border-t border-slate-100">
                      <span className="font-semibold text-slate-900 text-[13px] tracking-tight">
                        Net Payable Fee:
                      </span>
                      <span className="text-[#2864E8] font-bold text-[17px] font-mono tabular-nums tracking-tight">
                        ₹{collectTarget.netPayable.toLocaleString('en-IN')}
                        <span className="text-xs font-normal text-slate-400 ml-0.5">/month</span>
                      </span>
                    </div>
                  </div>

                  {collectTarget.paidAmount > 0 && (
                    <div className="flex items-center justify-between text-[11px] px-3 py-1.5 rounded-[5px] bg-amber-50/80 border border-amber-200/70 text-amber-800 font-medium">
                      <span>
                        Already Paid:{' '}
                        <strong className="text-emerald-700">
                          ₹{collectTarget.paidAmount.toLocaleString('en-IN')}
                        </strong>
                      </span>
                      <span>
                        Balance Due:{' '}
                        <strong className="text-rose-700">
                          ₹{collectTarget.balanceAmount.toLocaleString('en-IN')}
                        </strong>
                      </span>
                    </div>
                  )}

                  {/* Editable Amount + Date */}
                  <div className="grid grid-cols-2 gap-3 pb-1">
                    <div className="space-y-1">
                      <Label className="text-[11px] font-medium text-slate-500">Collect Amount (₹)</Label>
                      <Input
                        type="number"
                        min={1}
                        max={collectTarget.balanceAmount || 100000}
                        value={collectAmount}
                        onChange={(e) => setCollectAmount(e.target.value)}
                        className="h-9 text-xs font-mono font-semibold"
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] font-medium text-slate-500">Payment Date</Label>
                      <Input
                        type="date"
                        value={collectDate}
                        onChange={(e) => setCollectDate(e.target.value)}
                        className="h-9 text-xs font-mono"
                        required
                      />
                    </div>
                  </div>

                  {/* Mode of Payment: Circular Check Toggles */}
                  <div className="flex items-center justify-between py-1 pb-3 border-b border-slate-100">
                    <span className="text-xs font-medium text-slate-600">Mode of Payment :</span>
                    <div className="flex items-center gap-3.5">
                      {(['Cash', 'Online'] as const).map((modeOption) => {
                        const isSelected =
                          modeOption === 'Cash'
                            ? collectMode === 'Cash'
                            : collectMode === 'Online' || collectMode === 'UPI' || collectMode === 'Card';
                        return (
                          <button
                            key={modeOption}
                            type="button"
                            onClick={() =>
                              setCollectMode(isSelected ? '' : modeOption)
                            }
                            className="inline-flex items-center gap-1.5 text-xs cursor-pointer bg-transparent border-0 p-0 focus:outline-none select-none group"
                          >
                            <span
                              className={
                                isSelected
                                  ? 'font-semibold text-[#2864E8]'
                                  : 'font-medium text-slate-600 group-hover:text-slate-900'
                              }
                            >
                              {modeOption}
                            </span>
                            <div
                              className={`w-3.5 h-3.5 rounded-full flex items-center justify-center shrink-0 transition-all ${
                                isSelected
                                  ? 'border-[1.5px] border-[#2864E8] text-[#2864E8] shadow-[0_0_0_2px_rgba(40,100,232,0.14)]'
                                  : 'border border-slate-300 group-hover:border-slate-400'
                              }`}
                            >
                              {isSelected && <Check className="w-2.5 h-2.5 stroke-[2.5]" />}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Remarks */}
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-slate-600">
                      Remarks <span className="text-slate-400 font-normal">(Optional)</span>
                    </Label>
                    <Input
                      placeholder="Notes, installments, etc."
                      value={collectNotes}
                      onChange={(e) => setCollectNotes(e.target.value)}
                      className="h-10 text-xs sm:text-[13px] rounded-[5px] border border-slate-200/90 bg-white placeholder:text-slate-400 text-slate-800 shadow-none"
                    />
                  </div>

                  <DialogFooter className="pt-2">
                    <Button
                      type="submit"
                      disabled={!collectMode || !collectAmount || Number(collectAmount) <= 0}
                      className={`w-full h-9 !rounded-[5px] text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
                        !collectMode
                          ? 'bg-slate-100 text-slate-600 border border-slate-200 cursor-not-allowed'
                          : 'bg-[#2864E8] hover:bg-[#1E4ED8] text-white shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>
                        {!collectMode
                          ? 'Select Payment Mode (Cash or Online)'
                          : `Confirm & Collect ₹${Number(collectAmount || 0).toLocaleString('en-IN')}`}
                      </span>
                    </Button>
                  </DialogFooter>
                </form>
              );
            })()}
        </DialogContent>
      </Dialog>

      {/* Official Receipt Preview Dialog (Exact Manage Fees UI) */}
      <Dialog open={Boolean(activeReceipt)} onOpenChange={(open) => !open && setActiveReceipt(null)}>
        <DialogContent
          overlayClassName="z-[130]"
          className="z-[131] max-w-md w-[94vw] rounded-2xl p-5 sm:p-6 bg-white dark:bg-slate-950 border border-slate-200/90 shadow-[0_25px_60px_-15px_rgba(15,23,42,0.18)] text-left font-sans"
        >
          <DialogHeader className="sr-only">
            <DialogTitle>Official Fee Receipt</DialogTitle>
            <DialogDescription>Verified student fee receipt details.</DialogDescription>
          </DialogHeader>

          {activeReceipt && (
            <div className="space-y-3.5">
              <div className="text-center border-b border-slate-100 pb-3.5">
                <div className="flex items-center justify-center">
                  <img
                    src={IDL_RECEIPT_LOGO_DATA_URL}
                    alt="IDL Education"
                    className="h-11 w-auto object-contain"
                  />
                </div>
                <p className="text-[12px] text-slate-500 mt-1.5 font-medium tracking-tight">
                  Official Fee Receipt
                </p>
                <div className="relative flex items-center justify-center mt-2">
                  <div className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-slate-50 border border-slate-200/70 text-[11px] font-mono font-medium text-slate-600 tabular-nums">
                    Receipt No: {activeReceipt.receiptNo}
                  </div>
                  <div className="absolute right-0 flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => window.print()}
                      title="Print Fee Receipt"
                      className="p-1 text-slate-400 hover:text-[#2864E8] transition-colors cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShareReceipt(activeReceipt)}
                      title="Share Receipt"
                      className="p-1 text-slate-400 hover:text-emerald-600 transition-colors cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="divide-y divide-slate-100/80">
                <div className="flex items-center justify-between py-1.5">
                  <span className="text-[12px] font-medium text-slate-500">Student Name:</span>
                  <span className="text-[12.5px] font-semibold text-slate-900">
                    {activeReceipt.studentName}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1.5">
                  <span className="text-[12px] font-medium text-slate-500">Admission No.:</span>
                  <span className="text-[12.5px] font-mono font-semibold text-slate-900 tabular-nums">
                    {activeReceipt.studentUniqueId}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1.5">
                  <span className="text-[12px] font-medium text-slate-500">Billing Month:</span>
                  <span className="text-[12.5px] font-semibold text-slate-900">
                    {activeReceipt.monthLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1.5">
                  <span className="text-[12px] font-medium text-slate-500">Payment Date:</span>
                  <span className="text-[12.5px] font-medium text-slate-700 tabular-nums">
                    {formatDisplayDdMmYyyy(activeReceipt.paymentDate)}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1.5">
                  <span className="text-[12px] font-medium text-slate-500">Payment Mode:</span>
                  <span className="text-[12px] font-semibold uppercase tracking-wide text-slate-900">
                    {activeReceipt.mode}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between px-3.5 py-2.5 bg-emerald-50/70 rounded-xl border border-emerald-200/50">
                <span className="text-[12.5px] font-semibold text-emerald-800">Amount Received:</span>
                <span className="text-[15.5px] font-bold text-emerald-600 font-mono tabular-nums tracking-tight">
                  ₹{activeReceipt.amount.toLocaleString('en-IN')}
                </span>
              </div>

              <DialogFooter className="pt-1">
                <Button
                  type="button"
                  onClick={() => window.print()}
                  className="w-full h-9 !rounded-[5px] text-xs font-semibold uppercase tracking-wider bg-[#2864E8] hover:bg-[#1E4ED8] text-white flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Print / Save Receipt</span>
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Revert / Mark Unpaid Modal (Exact Manage Fees UI when clicking FEE RECEIPT) */}
      <Dialog open={Boolean(revertTarget)} onOpenChange={(open) => !open && setRevertTarget(null)}>
        <DialogContent
          overlayClassName="z-[120]"
          className="z-[121] max-w-[450px] w-[94vw] rounded-2xl p-4 sm:p-5 bg-white dark:bg-slate-950 text-left border border-slate-200/80 shadow-[0_20px_50px_-12px_rgba(15,23,42,0.12)] overflow-hidden font-sans"
        >
          {revertTarget &&
            (() => {
              const stu = admissionsById.get(revertTarget.studentUniqueId);
              const linkedPayment = state.feePayments.find(
                (p) => p.ledgerId === revertTarget.id
              );
              return (
                <>
                  <DialogHeader className="pb-2.5 border-b border-slate-100 space-y-1">
                    <DialogTitle className="pr-9 text-[16px] sm:text-[17px] font-bold text-slate-900 leading-snug">
                      Fee Receipt &amp; Revert Option
                    </DialogTitle>
                    <div className="flex items-center justify-between gap-3 pt-1">
                      <DialogDescription className="text-[11.5px] text-slate-500">
                        View/share receipt or revert status back to unpaid.
                      </DialogDescription>
                      {linkedPayment && (
                        <div className="flex items-center gap-1 -mr-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setRevertTarget(null);
                              setActiveReceipt(linkedPayment);
                            }}
                            title="View / Print Fee Receipt"
                            className="w-7 h-7 inline-flex items-center justify-center rounded-md text-slate-400 hover:text-[#2864E8] hover:bg-blue-50/80 cursor-pointer"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleShareReceipt(linkedPayment)}
                            title="Share Receipt"
                            className="w-7 h-7 inline-flex items-center justify-center rounded-md text-slate-400 hover:text-emerald-600 hover:bg-emerald-50/80 cursor-pointer"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </DialogHeader>

                  <div className="space-y-3 pt-2.5">
                    <div className="p-3 rounded-xl bg-slate-50/60 border border-slate-100 space-y-1.5 text-xs">
                      <div className="flex justify-between items-center gap-3 text-slate-500">
                        <span>Student:</span>
                        <span className="font-medium text-slate-800">
                          {stu?.studentName || revertTarget.studentUniqueId}{' '}
                          <span className="font-mono text-slate-500">({revertTarget.studentUniqueId})</span>
                        </span>
                      </div>
                      <div className="flex justify-between items-center gap-3 text-slate-500">
                        <span>Billing Month:</span>
                        <span className="font-medium text-slate-700">{revertTarget.monthLabel}</span>
                      </div>
                      <div className="flex justify-between items-center gap-3 text-slate-500">
                        <span>Paid Amount:</span>
                        <span className="font-semibold text-emerald-600 font-mono tabular-nums">
                          ₹{revertTarget.paidAmount.toLocaleString('en-IN')}
                        </span>
                      </div>
                      {linkedPayment && (
                        <div className="flex justify-between items-center gap-3 text-slate-500">
                          <span>Receipt No:</span>
                          <span className="font-mono font-semibold text-slate-800">
                            {linkedPayment.receiptNo}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2.5 pt-1">
                      {linkedPayment && (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            setRevertTarget(null);
                            setActiveReceipt(linkedPayment);
                          }}
                          className="flex-1 h-9 text-xs font-semibold border-slate-200 cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5 mr-1.5" />
                          View Receipt
                        </Button>
                      )}
                      <Button
                        type="button"
                        onClick={() => {
                          revertSandboxLedgerToUnpaid(revertTarget.id);
                          toast({
                            title: 'Reverted to Unpaid',
                            description: `${stu?.studentName || revertTarget.studentUniqueId} (${revertTarget.monthLabel}) marked unpaid.`,
                          });
                          setRevertTarget(null);
                        }}
                        className="flex-1 h-9 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                        Mark Unpaid
                      </Button>
                    </div>
                  </div>
                </>
              );
            })()}
        </DialogContent>
      </Dialog>
    </SandboxErpShell>
  );
}
