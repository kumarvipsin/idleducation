import type { Metadata } from 'next';
import {
  COURSE_CLASSROOM_HIGHLIGHTS,
  type ProgramPageConfig,
  type ProgramTrack,
  type StreamOption,
} from '@/components/courses/program-catalog';
import { ProgramDetailPage } from '@/components/courses/program-detail-page';

export const metadata: Metadata = {
  title: 'JEE Main & Advanced Coaching | IDL Education',
  description:
    'Focused JEE, JEE Main, and JEE Main+Adv. preparation for Class 11, Class 12, and Class 12 PASS students at IDL Education.',
};

const JEE_CLASSES = [
  {
    classGroup: 'Class 11' as const,
    romanPrefix: 'CLASS XI',
    slugPrefix: 'class-11',
    audience: 'CLASS X TO XI MOVING STUDENTS',
  },
  {
    classGroup: 'Class 12' as const,
    romanPrefix: 'CLASS XII',
    slugPrefix: 'class-12',
    audience: 'CLASS XI TO XII MOVING STUDENTS',
  },
  {
    classGroup: 'Class 12 PASS' as const,
    romanPrefix: 'CLASS XII PASS',
    slugPrefix: 'class-12-pass',
    audience: 'CLASS XII PASSED STUDENTS',
  },
];

const JEE_STREAMS: { stream: StreamOption; slugSuffix: string; label: string }[] = [
  { stream: 'JEE', slugSuffix: 'jee', label: 'JEE' },
  { stream: 'JEE Main', slugSuffix: 'jee-main', label: 'JEE MAIN' },
  { stream: 'JEE Main+Adv.', slugSuffix: 'jee-main-adv', label: 'JEE MAIN+ADV.' },
];

const JEE_TRACKS: ProgramTrack[] = JEE_CLASSES.flatMap((cls) =>
  JEE_STREAMS.map((item) => ({
    id: `${cls.slugPrefix}-${item.slugSuffix}`,
    title: `${cls.romanPrefix} — ${item.label}`,
    tag: 'CLASSROOM',
    audience: cls.audience,
    duration: '(DURATION : 1 YEAR)',
    classGroup: cls.classGroup,
    streams: [item.stream],
    highlights: [...COURSE_CLASSROOM_HIGHLIGHTS],
    modes: ['Offline', 'Online', 'Hybrid'],
    ctaHref: `/courses/${cls.slugPrefix}-${item.slugSuffix}`,
    ctaLabel: 'View Batch Details',
  }))
);

const JEE_CONFIG: ProgramPageConfig = {
  key: 'jee',
  badge: 'JEE Main & Advanced',
  title: 'JEE Main & Advanced (Classes 11–12 & Pass)',
  subtitle:
    'Structured Physics, Chemistry, and Mathematics batches for Class 11, Class 12, and Class 12 PASS students targeting JEE, JEE Main, and JEE Main+Adv.',
  meta: [],
  hideTopBar: true,
  hideHeroMeta: true,
  hideBottomSections: true,
  heroVariant: 'studio',
  tracksHeading: 'Choose Your Class & Stream',
  tracks: JEE_TRACKS,
  features: [],
};

export default function JeeProgramPage() {
  return <ProgramDetailPage config={JEE_CONFIG} />;
}
