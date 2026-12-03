'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { ManageUserWorkspace, type ManageUserTab } from '@/components/admin/manage-user-workspace';

const VALID_TABS = new Set<ManageUserTab>(['all', 'admins', 'students', 'teachers']);

function ManageUsersContent() {
  const searchParams = useSearchParams();
  const rawTab = searchParams?.get('tab') as ManageUserTab | null;
  const defaultTab: ManageUserTab = rawTab && VALID_TABS.has(rawTab) ? rawTab : 'all';

  return <ManageUserWorkspace defaultTab={defaultTab} />;
}

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<ManageUserWorkspace defaultTab="all" />}>
      <ManageUsersContent />
    </Suspense>
  );
}
