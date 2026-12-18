import { Suspense } from 'react';
import type { Metadata } from 'next';
import { StudyResourcesView } from '@/components/study-resources/study-resources-view';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Revision Notes & Study Resources | IDL Education',
  description: 'Chapter-wise notes and study material for better preparation. Choose your class to explore revision notes.',
};

export default function NotesPage() {
  return (
    <Suspense
      fallback={
        <div aria-label="Loading CBSE Revision Notes" className="min-h-screen bg-[#F4F7FB] dark:bg-slate-950 flex items-center justify-center">
          <div className="w-8 h-8 rounded-full border-2 border-[#0F244D] border-t-transparent animate-spin" />
        </div>
      }
    >
      <StudyResourcesView />
    </Suspense>
  );
}
