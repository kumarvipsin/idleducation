import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getPublishedPyqIndex } from '@/app/actions';
import { PyqDirectoryView } from '@/components/study-resources/pyq-directory-view';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'CBSE Previous Year Question Papers (PYQ) | IDL Education',
  description:
    'Browse, filter, preview, and download CBSE previous year question papers organized by class, subject, year, set, and medium.',
};

export default async function PreviousYearQuestionsPage() {
  let initialIndex: Awaited<ReturnType<typeof getPublishedPyqIndex>> | null = null;
  try {
    initialIndex = await getPublishedPyqIndex();
  } catch {
    initialIndex = {
      success: false,
      source: 'empty',
      classGroups: [],
      totalPublished: 0,
      message: 'Failed to load PYQ index.',
    };
  }

  return (
    <Suspense
      fallback={
        <div
          aria-label="Loading Previous Year Papers"
          className="min-h-screen bg-[#F5F7FB] dark:bg-slate-950 flex items-center justify-center"
        >
          <div className="w-8 h-8 rounded-full border-2 border-[#39247D] border-t-transparent animate-spin" />
        </div>
      }
    >
      <PyqDirectoryView initialIndex={initialIndex} />
    </Suspense>
  );
}
