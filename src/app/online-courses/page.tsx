import { Suspense } from 'react';
import type { Metadata } from 'next';
import { OnlineCoursesClient } from '@/components/courses/online-courses-client';

export const metadata: Metadata = {
  title: 'IDL Online Program | Live Interactive Batches | IDL Education',
  description:
    'Explore IDL Live Online Program for IIT-JEE, NEET, Foundation (Classes 9 & 10), and Pre-Foundation (Classes 6 to 8) taught by expert faculty.',
};

export default function OnlineCoursesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F6F8FC] dark:bg-slate-950 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#0B1F4B]" />
        </div>
      }
    >
      <OnlineCoursesClient />
    </Suspense>
  );
}
