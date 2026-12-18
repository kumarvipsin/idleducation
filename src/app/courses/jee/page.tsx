import type { Metadata } from 'next';
import { getPublicProgramPageConfigAction } from '@/app/actions/course-offerings';
import { ProgramDetailPage } from '@/components/courses/program-detail-page';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'JEE Main & Advanced Coaching | IDL Education',
  description:
    'Focused JEE, JEE Main, and JEE Main+Adv. preparation for Class 11, Class 12, and Class 12 PASS students at IDL Education.',
};

export default async function JeeProgramPage() {
  const { config, catalog } = await getPublicProgramPageConfigAction('jee');
  return <ProgramDetailPage config={config} initialCatalog={catalog} />;
}
