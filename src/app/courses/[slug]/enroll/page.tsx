import { Suspense } from 'react';
import type { Metadata } from 'next';
import { CourseCheckoutClient } from '@/components/courses/course-checkout-client';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const formatted = slug ? slug.replace(/-/g, ' ').toUpperCase() : 'Course Enrollment';
  return {
    title: `Enroll — ${formatted} | IDL Education`,
    description:
      'Complete student details, ID card photo, parent information, communication address, and payment for IDL Education courses.',
  };
}

export default async function CourseEnrollCheckoutPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F4F6FA] dark:bg-slate-950 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#155EEF]" />
        </div>
      }
    >
      <CourseCheckoutClient slug={slug} />
    </Suspense>
  );
}
