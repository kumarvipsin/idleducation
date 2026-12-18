import type { Metadata } from 'next';
import { getPublicProgramPageConfigAction } from '@/app/actions/course-offerings';
import { ProgramDetailPage } from '@/components/courses/program-detail-page';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'NEET UG Medical Entrance Coaching | IDL Education',
  description:
    'Focused NEET UG preparation for Class 11, Class 12, and Class 12 PASS students at IDL Education covering NCERT Physics, Chemistry, and Biology.',
};

export default async function NeetProgramPage() {
  const { config, catalog } = await getPublicProgramPageConfigAction('neet');
  return <ProgramDetailPage config={config} initialCatalog={catalog} />;
}
