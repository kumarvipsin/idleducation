'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Building2, Check, ChevronDown } from 'lucide-react';
import { useAuth } from '@/context/auth-context';
import { IDL_BRANCHES } from '@/types/fee-management';
import {
  extractRecordBranchIds,
  getBranchDisplayName,
  normalizeBranchId,
} from '@/lib/branch-utils';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

export interface TeacherAssignedBranch {
  id: string;
  name: string;
  adminLabel: string;
}

interface TeacherBranchContextValue {
  assignedBranches: TeacherAssignedBranch[];
  activeBranchId: string | null;
  activeBranchName: string;
  activeBranchAdminLabel: string;
  hasMultipleBranches: boolean;
  setActiveBranchId: (branchId: string) => void;
}

const TeacherBranchContext = createContext<TeacherBranchContextValue | undefined>(undefined);

const ALL_REAL_BRANCHES: TeacherAssignedBranch[] = IDL_BRANCHES
  .filter((b) => b.id !== 'all')
  .map((b) => ({
    id: b.id,
    name: b.name,
    adminLabel: getBranchDisplayName(b.id, true),
  }));

export function TeacherBranchProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  const assignedBranches = useMemo<TeacherAssignedBranch[]>(() => {
    if (!user) return [];
    const rawIds = extractRecordBranchIds(user as Record<string, any>);
    if (rawIds.includes('all')) {
      return ALL_REAL_BRANCHES;
    }
    const validIds = rawIds.filter((id) => id !== 'all');
    if (validIds.length === 0) return [];
    return validIds.map((id) => ({
      id,
      name: getBranchDisplayName(id, false),
      adminLabel: getBranchDisplayName(id, true),
    }));
  }, [user]);

  const storageKey = user?.uid ? `idl_teacher_branch_${user.uid}` : null;
  const [selectedBranchId, setSelectedBranchId] = useState<string | null>(null);

  useEffect(() => {
    if (!assignedBranches.length) {
      setSelectedBranchId(null);
      return;
    }

    let restored: string | null = null;
    if (typeof window !== 'undefined' && storageKey) {
      const saved = normalizeBranchId(sessionStorage.getItem(storageKey));
      if (saved && assignedBranches.some((b) => b.id === saved)) {
        restored = saved;
      }
    }

    setSelectedBranchId((prev) => {
      if (restored) return restored;
      if (prev && assignedBranches.some((b) => b.id === prev)) return prev;
      return assignedBranches[0].id;
    });
  }, [assignedBranches, storageKey]);

  const setActiveBranchId = useCallback(
    (branchId: string) => {
      const normalized = normalizeBranchId(branchId);
      if (!normalized || !assignedBranches.some((b) => b.id === normalized)) return;
      setSelectedBranchId(normalized);
      if (typeof window !== 'undefined' && storageKey) {
        sessionStorage.setItem(storageKey, normalized);
      }
    },
    [assignedBranches, storageKey]
  );

  const activeBranch = useMemo(
    () =>
      assignedBranches.find((b) => b.id === selectedBranchId) ||
      assignedBranches[0] ||
      null,
    [assignedBranches, selectedBranchId]
  );

  const value = useMemo<TeacherBranchContextValue>(
    () => ({
      assignedBranches,
      activeBranchId: activeBranch?.id || null,
      activeBranchName: activeBranch?.name || 'All Assigned Students',
      activeBranchAdminLabel: activeBranch?.adminLabel || 'Assigned Students',
      hasMultipleBranches: assignedBranches.length > 1,
      setActiveBranchId,
    }),
    [assignedBranches, activeBranch, setActiveBranchId]
  );

  return (
    <TeacherBranchContext.Provider value={value}>
      {children}
    </TeacherBranchContext.Provider>
  );
}

export function useTeacherBranch(): TeacherBranchContextValue {
  const ctx = useContext(TeacherBranchContext);
  if (!ctx) {
    return {
      assignedBranches: [],
      activeBranchId: null,
      activeBranchName: 'All Assigned Students',
      activeBranchAdminLabel: 'Assigned Students',
      hasMultipleBranches: false,
      setActiveBranchId: () => {},
    };
  }
  return ctx;
}

export function TeacherBranchSwitcher({
  compact = false,
  className = '',
}: {
  compact?: boolean;
  className?: string;
}) {
  const {
    assignedBranches,
    activeBranchId,
    activeBranchName,
    activeBranchAdminLabel,
    hasMultipleBranches,
    setActiveBranchId,
  } = useTeacherBranch();
  const [open, setOpen] = useState(false);

  if (assignedBranches.length === 0) {
    return (
      <div
        className={`inline-flex items-center gap-1.5 rounded-lg border border-[#E5EAF2] bg-[#F8FAFC] px-2.5 py-1 text-xs font-semibold text-[#475E82] ${className}`}
      >
        <Building2 className="w-3.5 h-3.5 text-[#2864E8] shrink-0" />
        <span className="truncate">Assigned Students</span>
      </div>
    );
  }

  if (!hasMultipleBranches) {
    return (
      <div
        className={`inline-flex items-center gap-1.5 rounded-lg border border-[#E5EAF2] bg-[#F8FAFC] px-2.5 py-1 text-xs font-semibold text-[#172033] ${className}`}
      >
        <Building2 className="w-3.5 h-3.5 text-[#2864E8] shrink-0" />
        <span className="truncate">{compact ? activeBranchName : activeBranchAdminLabel}</span>
      </div>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label="Change branch"
          className={`inline-flex items-center gap-1.5 rounded-lg border border-[#C7DBFC] bg-[#EEF4FF]/70 hover:bg-[#E1ECFE] px-2.5 py-1 text-xs font-semibold text-[#173568] transition-colors cursor-pointer shrink-0 ${className}`}
        >
          <Building2 className="w-3.5 h-3.5 text-[#2864E8] shrink-0" />
          <span className="whitespace-nowrap truncate max-w-[170px] sm:max-w-none">
            {compact ? activeBranchName : activeBranchAdminLabel}
          </span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-[#2864E8] transition-transform duration-200 shrink-0 ${
              open ? 'rotate-180' : ''
            }`}
          />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        sideOffset={6}
        className="w-[230px] p-2 rounded-xl border border-slate-200/90 shadow-xl bg-white text-slate-900"
      >
        <p className="px-2 pb-1.5 text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
          Switch Branch ({assignedBranches.length})
        </p>
        <div className="space-y-0.5">
          {assignedBranches.map((branch) => {
            const isSelected = branch.id === activeBranchId;
            return (
              <button
                key={branch.id}
                type="button"
                onClick={() => {
                  setActiveBranchId(branch.id);
                  setOpen(false);
                }}
                className={`h-8 w-full px-2.5 rounded-lg text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-blue-50/90 text-[#2864E8] font-semibold'
                    : 'text-slate-700 font-medium hover:bg-slate-100'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <Building2
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isSelected ? 'text-[#2864E8]' : 'text-slate-400'
                    }`}
                  />
                  <span className="truncate">{branch.adminLabel}</span>
                </span>
                {isSelected && <Check className="w-3.5 h-3.5 text-[#2864E8] shrink-0" />}
              </button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
