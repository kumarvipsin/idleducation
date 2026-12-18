import type { Metadata } from 'next';
import { getPublicCourseOfferingsAction } from '@/app/actions/course-offerings';
import {
  PRE_FOUNDATION_PAGE_CONFIG,
  ProgramDetailPage,
} from '@/components/courses/program-detail-page';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Pre-Foundation Classroom Program (Classes 6, 7, 8) | IDL Education',
  description:
    'Early Maths, Science & Analytical Reasoning classroom batches for Class 6, Class 7, and Class 8 students at IDL Education Delhi centres.',
};

export default async function PreFoundationProgramPage() {
  const { data: catalog } = await getPublicCourseOfferingsAction();
  return <ProgramDetailPage config={PRE_FOUNDATION_PAGE_CONFIG} initialCatalog={catalog} />;
}
