import { Suspense } from 'react';
import { getPublicFreeCourseLibrary } from '@/app/actions/free-courses';
import { FreeCoursesClient } from './free-courses-client';

export const dynamic = 'force-dynamic';

export default async function FreeCoursesPage() {
  const { data } = await getPublicFreeCourseLibrary();

  return (
    <Suspense fallback={<div className="container mx-auto py-10 px-4 text-center">Loading free courses...</div>}>
      <FreeCoursesClient library={data || []} />
    </Suspense>
  );
}
