'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Shield } from 'lucide-react';
import { useAuth } from '@/context/auth-context';
import { normalizeBranchId } from '@/lib/branch-utils';

export function SuperAdminOnlyGuard({
  children,
  moduleName = 'This module',
}: {
  children: React.ReactNode;
  moduleName?: string;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();

  const normalizedBranchId = normalizeBranchId(user?.branchId);
  const isBranchAdmin = Boolean(
    user && user.role === 'admin' && normalizedBranchId && normalizedBranchId !== 'all'
  );
  const isUnauthorizedRole = Boolean(user && user.role !== 'admin');
  const isBlocked = isBranchAdmin || isUnauthorizedRole;

  useEffect(() => {
    if (loading || !user) return;
    if (isBranchAdmin) {
      router.replace('/admin/dashboard');
    } else if (isUnauthorizedRole) {
      router.replace(user.role === 'teacher' || user.role === 'student' ? `/${user.role}/dashboard` : '/');
    }
  }, [loading, user, isBranchAdmin, isUnauthorizedRole, router]);

  if (isBlocked) {
    return (
      <div className="flex min-h-[55vh] items-center justify-center px-4">
        <div className="max-w-md rounded-2xl border border-[#E5EAF2] bg-white px-6 py-5 text-center shadow-sm space-y-2">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-[#2864E8]">
            <Shield className="h-5 w-5" />
          </div>
          <h2 className="text-sm font-bold text-[#0B1B43]">Super Admin Access Only</h2>
          <p className="text-xs text-[#64748B]">
            {moduleName} is restricted to Super Admin. Redirecting to your dashboard...
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
