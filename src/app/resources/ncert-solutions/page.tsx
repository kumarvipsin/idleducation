import { Suspense } from 'react';
import type { Metadata } from 'next';
import { NcertSolutionsClassDirectory } from '@/components/study-resources/ncert-solutions-class-directory';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'NCERT Solutions for Class 9 to 12 | IDL Education',
  description: 'Step-by-step chapter-wise NCERT Solutions for Classes 9, 10, 11 and 12 across Maths, Science, Commerce and Humanities.',
};

export default function NcertSolutionsPage() {
  return (
    <Suspense
      fallback={
        <div
          aria-label="Loading NCERT Solutions"
          className="min-h-screen bg-white dark:bg-slate-950 flex items-center justify-center"
        >
          <div className="w-8 h-8 rounded-full border-2 border-[#0F244D] border-t-transparent animate-spin" />
        </div>
      }
    >
      <NcertSolutionsClassDirectory />
    </Suspense>
  );
}
