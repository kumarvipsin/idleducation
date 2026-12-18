import type { Metadata } from 'next';
import { getPublicCourseOfferingsAction } from '@/app/actions/course-offerings';
import {
  FOUNDATION_PAGE_CONFIG,
  ProgramDetailPage,
} from '@/components/courses/program-detail-page';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Foundation Classroom Program (Classes 9 & 10) | IDL Education',
  description:
    'Strong CBSE NCERT mastery and early competitive foundation for Class 9 and Class 10 students at IDL Education Delhi classroom centres.',
};

export default async function FoundationProgramPage() {
  const { data: catalog } = await getPublicCourseOfferingsAction();
  return <ProgramDetailPage config={FOUNDATION_PAGE_CONFIG} initialCatalog={catalog} />;
}
