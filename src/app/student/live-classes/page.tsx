'use client';

import { useState } from 'react';
import { StudentEmptyState } from '@/components/student/student-empty-state';
import { StudentUnderlineTabs } from '@/components/student/student-underline-tabs';

type LiveClassTab = 'live' | 'upcoming' | 'completed';

interface LiveClassSession {
  id: string;
  title: string;
  subject?: string;
  teacherName?: string;
  startTime?: string;
  status: LiveClassTab;
}

const TABS: Array<{ id: LiveClassTab; label: string }> = [
  { id: 'live', label: 'Live' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'completed', label: 'Completed' },
];

export default function StudentLiveClassesPage() {
  const [activeTab, setActiveTab] = useState<LiveClassTab>('live');
  const [sessions] = useState<LiveClassSession[]>([]);

  const visibleSessions = sessions.filter((s) => s.status === activeTab);

  return (
    <div className="w-full min-h-[calc(100svh-140px)] flex flex-col bg-white antialiased">
      {/* 3-Column Full-Width Split Tabs: Live | Upcoming | Completed */}
      <StudentUnderlineTabs
        tabs={TABS}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        ariaLabel="Live class status tabs"
      />

      {/* Main Content Area */}
      {visibleSessions.length === 0 ? (
        <StudentEmptyState title="No Data Found" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-6">
          {visibleSessions.map((session) => (
            <div
              key={session.id}
              className="rounded-lg border border-[#E8EDF3] bg-white p-4 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#22C58B]">
                  {session.status}
                </span>
                {session.startTime && (
                  <span className="text-[11px] text-[#64748B]">{session.startTime}</span>
                )}
              </div>
              <h3 className="text-sm font-semibold text-[#0B1B43]">{session.title}</h3>
              {session.teacherName && (
                <p className="text-xs text-[#64748B]">{session.teacherName}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
