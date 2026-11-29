import { Suspense } from 'react';
import { getPublicPremiumCourseLibrary } from '@/app/actions/premium-courses';
import { PremiumCoursesClient } from './premium-courses-client';

export const dynamic = 'force-dynamic';

export default async function PremiumCoursesPage() {
  const { data } = await getPublicPremiumCourseLibrary();

  return (
    <Suspense
      fallback={
        <div className="container mx-auto py-10 px-4 text-center">
          Loading premium courses...
        </div>
      }
    >
      <PremiumCoursesClient library={data || []} />
    </Suspense>
  );
}
