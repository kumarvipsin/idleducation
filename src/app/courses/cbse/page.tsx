import type { Metadata } from 'next';
import { getPublicProgramPageConfigAction } from '@/app/actions/course-offerings';
import { ProgramDetailPage } from '@/components/courses/program-detail-page';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'CBSE Board Classes 9 to 12 | IDL Education',
  description:
    'Complete CBSE Board preparation for Classes 9, 10, 11, and 12 (Science, Commerce, Humanities/Arts) at IDL Education with NCERT mastery, sample papers, and regular testing.',
};

export default async function CbseProgramPage() {
  const { config, catalog } = await getPublicProgramPageConfigAction('cbse');
  return <ProgramDetailPage config={config} initialCatalog={catalog} />;
}
