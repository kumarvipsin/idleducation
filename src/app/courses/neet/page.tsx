import type { Metadata } from 'next';
import {
  COURSE_CLASSROOM_HIGHLIGHTS,
  type ProgramPageConfig,
  type ProgramTrack,
} from '@/components/courses/program-catalog';
import { ProgramDetailPage } from '@/components/courses/program-detail-page';

export const metadata: Metadata = {
  title: 'NEET UG Medical Entrance Coaching | IDL Education',
  description:
    'Focused NEET UG preparation for Class 11, Class 12, and Class 12 PASS students at IDL Education covering NCERT Physics, Chemistry, and Biology.',
};

const NEET_CLASSES = [
  {
    classGroup: 'Class 11' as const,
    title: 'CLASS XI — NEET',
    audience: 'CLASS X TO XI MOVING STUDENTS',
    slug: 'class-11-neet',
  },
  {
    classGroup: 'Class 12' as const,
    title: 'CLASS XII — NEET',
    audience: 'CLASS XI TO XII MOVING STUDENTS',
    slug: 'class-12-neet',
  },
  {
    classGroup: 'Class 12 PASS' as const,
    title: 'CLASS XII PASS — NEET',
    audience: 'CLASS XII PASSED STUDENTS',
    slug: 'class-12-pass-neet',
  },
];

const NEET_TRACKS: ProgramTrack[] = NEET_CLASSES.map((item) => ({
  id: item.slug,
  title: item.title,
  tag: 'CLASSROOM',
  audience: item.audience,
  duration: '(DURATION : 1 YEAR)',
  classGroup: item.classGroup,
  streams: ['NEET'],
  highlights: [...COURSE_CLASSROOM_HIGHLIGHTS],
  modes: ['Offline', 'Online', 'Hybrid'],
  ctaHref: `/courses/${item.slug}`,
  ctaLabel: 'View Batch Details',
}));

const NEET_CONFIG: ProgramPageConfig = {
  key: 'neet',
  badge: 'NEET UG Medical',
  title: 'NEET UG Medical Entrance (Classes 11–12 & Pass)',
  subtitle:
    'NCERT line-by-line mastery across Biology, Chemistry, and Physics with regular OMR mock practice for Class 11, Class 12, and Class 12 PASS students.',
  meta: [],
  hideTopBar: true,
  hideHeroMeta: true,
  hideBottomSections: true,
  heroVariant: 'studio',
  tracksHeading: 'Choose Your Class & Stream',
  tracks: NEET_TRACKS,
  features: [],
};

export default function NeetProgramPage() {
  return <ProgramDetailPage config={NEET_CONFIG} />;
}
