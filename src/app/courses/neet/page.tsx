import type { Metadata } from 'next';
import { ProgramDetailPage, type ProgramPageConfig } from '@/components/courses/program-detail-page';

export const metadata: Metadata = {
  title: 'NEET UG Medical Entrance Coaching | IDL Education',
  description:
    'Focused NEET UG preparation at IDL Education for Class 11, Class 12, and Dropper students covering NCERT Physics, Chemistry, Botany, and Zoology.',
};

const NEET_CONFIG: ProgramPageConfig = {
  key: 'neet',
  badge: 'NEET UG Medical',
  title: 'NEET UG Medical Entrance',
  subtitle:
    'NCERT line-by-line mastery across Biology, Chemistry, and Physics with regular OMR mock practice for Class 11, Class 12, and Repeater students.',
  meta: [
    { label: 'Session', value: '2026–27' },
    { label: 'Subjects', value: 'Physics · Chemistry · Biology' },
    { label: 'Modes', value: 'Offline · Online · Hybrid' },
  ],
  tracksHeading: 'Choose Your NEET Track',
  tracks: [
    {
      id: 'neet-11',
      title: 'Class 11th Foundation',
      tag: '2 Year Program',
      audience: 'Moving to Class 11',
      summary: 'Build rock-solid PCB concepts alongside Class 11 school exams right from day one.',
      highlights: [
        'NCERT Biology & Chemistry mastery from fundamentals',
        'Physics numerical clinic for medical aspirants',
        'Fortnightly OMR tests & progress tracking',
      ],
      modes: ['Offline', 'Online', 'Hybrid'],
      ctaHref: '/student-enquiry',
      ctaLabel: 'Enquire Now',
    },
    {
      id: 'neet-12',
      title: 'Class 12th Target Batch',
      tag: '1 Year Target',
      audience: 'Moving to Class 12',
      summary: 'Complete Class 12 syllabus with Class 11 revision cycles ahead of NEET UG.',
      highlights: [
        'Parallel Board exam + NEET UG preparation',
        'Full 720-mark NEET mock test series',
        'Diagram, statement & assertion-reason drills',
      ],
      modes: ['Offline', 'Online', 'Hybrid'],
      ctaHref: '/student-enquiry',
      ctaLabel: 'Enquire Now',
    },
    {
      id: 'neet-dropper',
      title: 'Class 12th Pass (Dropper)',
      tag: 'Repeater Batch',
      audience: 'Score Booster',
      summary: 'Focused 1-year intensive batch to turn close attempts into top government medical ranks.',
      highlights: [
        'Complete Class 11 + 12 PCB rapid deep-dive',
        'Daily practice sheets & negative-marking control',
        '1-on-1 mentor check-ins after every test',
      ],
      modes: ['Offline', 'Online', 'Hybrid'],
      ctaHref: '/student-enquiry',
      ctaLabel: 'Enquire Now',
    },
  ],
  features: [
    { title: 'Line-by-Line NCERT', detail: 'Biology & Inorganic Chemistry mapped directly to NCERT.' },
    { title: '720-Mark OMR Mocks', detail: 'Exam-hall speed and accuracy testing every fortnight.' },
    { title: 'Medical Mentorship', detail: 'Focused guidance on weak topics and score improvement.' },
    { title: 'Flexible Learning', detail: 'Join Delhi classroom batches, live online, or hybrid.' },
  ],
};

export default function NeetProgramPage() {
  return <ProgramDetailPage config={NEET_CONFIG} />;
}
