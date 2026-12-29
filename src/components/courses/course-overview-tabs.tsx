'use client';

import React from 'react';
import { CourseOfferingSection } from './course-offering-section';
import { ExploreFeeStructureSection } from './explore-fee-structure-section';
import type { ManagedCourseBranch } from '@/lib/course-offerings-config';

export function CourseOverviewTabs({
  courseSlug,
  courseFee,
  languages,
  selectedLanguage,
  onSelectLanguage,
  startDates,
  selectedStartDate,
  onSelectStartDate,
  branches,
  selectedBranch,
  onSelectBranch,
}: {
  courseSlug?: string;
  courseFee?: number;
  languages?: string[];
  selectedLanguage: 'English' | 'Hindi';
  onSelectLanguage: (lang: 'English' | 'Hindi') => void;
  startDates: string[];
  selectedStartDate: string;
  onSelectStartDate: (date: string) => void;
  branches: ManagedCourseBranch[];
  selectedBranch: string;
  onSelectBranch: (branch: string) => void;
}) {
  return (
    <div
      data-unified-course-overview="true"
      className="divide-y divide-[#E6EDF6] dark:divide-slate-800"
    >
      {/* 1. Program Highlights */}
      <div className="pb-7 sm:pb-8">
        <CourseOfferingSection />
      </div>

      {/* 2. Explore Fee Structure */}
      <div className="pt-7 sm:pt-8">
        <ExploreFeeStructureSection
          courseSlug={courseSlug}
          courseFee={courseFee}
          languages={languages}
          selectedLanguage={selectedLanguage}
          onSelectLanguage={onSelectLanguage}
          startDates={startDates}
          selectedStartDate={selectedStartDate}
          onSelectStartDate={onSelectStartDate}
          branches={branches}
          selectedBranch={selectedBranch}
          onSelectBranch={onSelectBranch}
        />
      </div>
    </div>
  );
}
