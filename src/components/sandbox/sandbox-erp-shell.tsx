'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ChevronRight,
  ClipboardList,
  CreditCard,
  IndianRupee,
  Menu,
  School,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {
  getCurrentYYYYMM,
  projectSandboxLedgersForMonth,
  resetSandboxData,
  type SandboxErpState,
} from '@/lib/sandbox-erp-store';
import { useToast } from '@/hooks/use-toast';

interface SidebarNavItem {
  id: string;
  label: string;
  route: string;
  tab?: string;
  icon: typeof School;
  badge?: string | number;
  badgeTone?: 'neutral' | 'danger';
}

interface SidebarNavGroup {
  title: string;
  items: SidebarNavItem[];
}

export interface SandboxErpShellProps {
  state: SandboxErpState;
  /** Currently active sub-tab id on the active page (e.g. 'setup', 'overview', 'daily'). */
  activeTab?: string;
  /** Called on same-route sidebar item click to switch sections instantaneously. */
  onTabSelect?: (tab: string) => void;
  /** Optional page-specific controls rendered cleanly in the single top strip. */
  toolbarControls?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Unified ERP Shell pairing a collapsible Left ERP Sidebar (all modules & sub-sections)
 * with a single top utility strip so pages never show double stacked navigation bars.
 */
export function SandboxErpShell({
  state,
  activeTab,
  onTabSelect,
  toolbarControls,
  children,
}: SandboxErpShellProps) {
  const pathname = usePathname();
  const { toast } = useToast();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const overdueCount = useMemo(() => {
    const monthLedgers = projectSandboxLedgersForMonth(state, getCurrentYYYYMM(), 'all');
    return monthLedgers.filter((l) => l.status === 'OVERDUE' && l.balanceAmount > 0).length;
  }, [state]);

  const navGroups: SidebarNavGroup[] = useMemo(
    () => [
      {
        title: 'Admission Portals',
        items: [
          {
            id: 'admission-portals',
            label: 'Admission Portals',
            route: '/test-admission',
            icon: School,
            badge: state.admissions.length,
          },
        ],
      },
      {
        title: 'Test Fee System',
        items: [
          {
            id: 'test-fees',
            label: 'Test Fee System',
            route: '/test-fees',
            icon: IndianRupee,
            badge: overdueCount > 0 ? overdueCount : undefined,
            badgeTone: overdueCount > 0 ? 'danger' : 'neutral',
          },
        ],
      },
      {
        title: 'Test Attendance',
        items: [
          {
            id: 'test-attendance',
            label: 'Test Attendance',
            route: '/test-attendance',
            icon: ClipboardList,
          },
        ],
      },
      {
        title: 'ID Card Studio',
        items: [
          {
            id: 'student-id-card',
            label: 'Student ID Card',
            route: '/student-id-card',
            icon: CreditCard,
          },
        ],
      },
    ],
    [state.admissions.length, overdueCount]
  );

  // Determine active group & item labels for top-strip breadcrumb
  const activeBreadcrumb = useMemo(() => {
    for (const group of navGroups) {
      for (const item of group.items) {
        if (pathname !== item.route) continue;
        if (!item.tab || activeTab === item.tab) {
          return { groupTitle: group.title, itemLabel: item.label };
        }
      }
    }
    return { groupTitle: 'Isolated Test ERP', itemLabel: '' };
  }, [navGroups, pathname, activeTab]);

  const handleClearAll = () => {
    resetSandboxData();
    toast({
      title: 'Sandbox Cleared',
      description: 'All students, courses, fees, and attendance records have been cleared.',
    });
  };

  const renderSidebarLinks = (onNavigate?: () => void) => (
    <div className="space-y-5">
      {navGroups.map((group) => (
        <div key={group.title} className="space-y-1">
          <p className="px-3 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400 dark:text-slate-500">
            {group.title}
          </p>
          <div className="space-y-0.5">
            {group.items.map((item) => {
              const Icon = item.icon;
              const isSameRoute = pathname === item.route;
              const isActive = isSameRoute && (!item.tab || activeTab === item.tab);
              const href = item.tab ? `${item.route}?tab=${item.tab}` : item.route;

              const rowClasses = `w-full h-9 px-3 rounded-xl flex items-center justify-between gap-2 text-[12.5px] font-semibold transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#EEF4FF] text-[#1D4ED8] dark:bg-blue-950/60 dark:text-blue-400'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
              }`;

              const rowInner = (
                <>
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-[#2864E8] dark:text-blue-400' : 'text-slate-400'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`px-1.5 py-0.5 min-w-[20px] rounded-md text-[10px] font-bold text-center tabular-nums shrink-0 ${
                        item.badgeTone === 'danger'
                          ? 'bg-rose-500 text-white'
                          : isActive
                            ? 'bg-white text-[#1D4ED8] border border-blue-200/70 dark:bg-slate-900 dark:border-blue-800'
                            : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </>
              );

              // Instant in-page tab switch when already on matching route
              if (isSameRoute && item.tab && onTabSelect) {
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onTabSelect(item.tab!);
                      if (typeof window !== 'undefined') {
                        window.history.replaceState(null, '', href);
                      }
                      onNavigate?.();
                    }}
                    className={rowClasses}
                  >
                    {rowInner}
                  </button>
                );
              }

              return (
                <Link
                  key={item.id}
                  href={href}
                  onClick={() => onNavigate?.()}
                  className={rowClasses}
                >
                  {rowInner}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-[calc(100svh-75px)] w-full bg-[#F8FAFC] dark:bg-slate-950 flex flex-col antialiased">
      {/* SINGLE UNIFIED TOP STRIP */}
      <header
        aria-label="Isolated Test ERP toolbar"
        className="w-full min-h-[50px] bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-[#E5EAF2] dark:border-slate-800 md:sticky md:top-[75px] z-40 px-4 sm:px-6 py-2 flex items-center justify-between flex-wrap gap-3"
      >
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open ERP navigation menu"
            className="lg:hidden h-8 w-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 flex items-center justify-center cursor-pointer shrink-0"
          >
            <Menu className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-1.5 text-[13px] font-bold text-[#0F172A] dark:text-white shrink-0 select-none">
            <ShieldCheck className="w-4 h-4 text-[#2864E8] dark:text-blue-400 shrink-0" />
            <span className="whitespace-nowrap">Isolated Test ERP</span>
            <span className="text-[11.5px] font-semibold text-slate-400 tabular-nums">
              ({state.admissions.length})
            </span>
          </div>

          {activeBreadcrumb.itemLabel && (
            <div className="hidden sm:flex items-center gap-1.5 text-[12px] text-slate-400 min-w-0">
              <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
              <span className="font-medium text-slate-500 truncate">
                {activeBreadcrumb.groupTitle}
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
              <span className="font-semibold text-[#1D4ED8] dark:text-blue-400 truncate">
                {activeBreadcrumb.itemLabel}
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center flex-wrap gap-3 sm:gap-4 ml-auto">
          {toolbarControls}

          {toolbarControls && (
            <span className="hidden sm:inline-block w-px h-4 bg-slate-200 dark:bg-slate-700 shrink-0" />
          )}

          <button
            type="button"
            onClick={handleClearAll}
            className="h-7 px-1 bg-transparent border-0 text-[12px] sm:text-[12.5px] font-semibold text-rose-600 hover:text-rose-700 dark:text-rose-400 inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
            title="Clear all sandbox data"
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-500 shrink-0" />
            <span className="whitespace-nowrap">Clear All Data</span>
          </button>
        </div>
      </header>

      {/* BODY: FIXED LEFT SIDEBAR + FLUID WORKSPACE */}
      <div className="flex-1 flex min-w-0">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex w-[248px] shrink-0 bg-white dark:bg-slate-900 border-r border-[#E5EAF2] dark:border-slate-800 flex-col py-4 px-3 md:sticky md:top-[125px] md:h-[calc(100svh-125px)] overflow-y-auto">
          {renderSidebarLinks()}
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-50 lg:hidden flex bg-slate-900/35 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          >
            <aside
              onClick={(e) => e.stopPropagation()}
              className="w-[268px] max-w-[82vw] h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-4 overflow-y-auto flex flex-col gap-4 shadow-xl"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <span className="flex items-center gap-2 text-[13.5px] font-bold text-[#0F172A] dark:text-white">
                  <ShieldCheck className="w-4 h-4 text-[#2864E8]" />
                  <span>Isolated Test ERP</span>
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Close navigation menu"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {renderSidebarLinks(() => setMobileMenuOpen(false))}
            </aside>
          </div>
        )}

        {/* Right Main Content Workspace */}
        <main className="flex-1 min-w-0 p-4 sm:p-6">
          <div className="w-full max-w-[1280px] mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
