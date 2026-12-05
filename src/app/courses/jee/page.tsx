import type { Metadata } from 'next';
import { ProgramDetailPage, type ProgramPageConfig } from '@/components/courses/program-detail-page';

export const metadata: Metadata = {
  title: 'JEE Main & Advanced Coaching | IDL Education',
  description:
    'Focused JEE Main and JEE Advanced preparation at IDL Education with structured concept classes, DPPs, mock tests, and Delhi classroom centers.',
};

const JEE_CONFIG: ProgramPageConfig = {
  key: 'jee',
  badge: 'JEE Main & Advanced',
  title: 'JEE Main & Advanced Preparation',
  subtitle:
    'Structured Physics, Chemistry, and Mathematics batches designed for Class 11, Class 12, and Dropper students in Offline, Online, and Hybrid modes.',
  meta: [
    { label: 'Session', value: '2026–27' },
    { label: 'Subjects', value: 'Physics · Chemistry · Maths' },
    { label: 'Modes', value: 'Offline · Online · Hybrid' },
  ],
  tracksHeading: 'Choose Your JEE Track',
  tracks: [
    {
      id: 'jee-main',
      title: 'JEE Main Batch',
      tag: 'Paper 1 & 2 · NTA Pattern',
      audience: 'Class 11 & 12',
      summary: 'Strong NCERT + conceptual problem solving with regular speed and accuracy drills.',
      highlights: [
        'Complete Physics, Chemistry & Mathematics coverage',
        'Topic-wise DPPs & NTA pattern CBT mock tests',
        '1-on-1 doubt resolution with subject mentors',
      ],
      modes: ['Offline', 'Online', 'Hybrid'],
      ctaHref: '/student-enquiry',
      ctaLabel: 'Enquire Now',
    },
    {
      id: 'jee-advanced',
      title: 'JEE Advanced Batch',
      tag: 'IIT Entrance Focus',
      audience: 'Rank Booster',
      summary: 'High-depth analytical practice for multi-concept IIT JEE Advanced questions.',
      highlights: [
        'Multi-concept numerical & comprehension drills',
        'All-India full-length JEE Advanced test series',
        'Dedicated rankers sheet & error analysis review',
      ],
      modes: ['Offline', 'Online', 'Hybrid'],
      ctaHref: '/student-enquiry',
      ctaLabel: 'Enquire Now',
    },
    {
      id: 'jee-integrated',
      title: 'JEE Main + Advanced Integrated',
      tag: 'Complete Bundle',
      audience: '2 Year / 1 Year',
      summary: 'Synchronized Board + JEE Main + JEE Advanced preparation under one structured plan.',
      highlights: [
        'Foundation to Advanced progression without gaps',
        'Printed study modules + chapter archive bank',
        'Regular parent-mentor performance updates',
      ],
      modes: ['Offline', 'Online', 'Hybrid'],
      ctaHref: '/student-enquiry',
      ctaLabel: 'Enquire Now',
    },
  ],
  features: [
    { title: 'PCM Specialist Faculty', detail: 'Experienced IIT-JEE mentors for concept clarity and shortcuts.' },
    { title: 'Weekly CBT Testing', detail: 'Regular JEE pattern tests with score & time breakdown.' },
    { title: 'Daily Practice Problems', detail: 'Graded question sheets from basics to Advanced level.' },
    { title: 'Flexible Modes', detail: 'Switch cleanly between Classroom, Live Online, or Hybrid.' },
  ],
};

export default function JeeProgramPage() {
  return <ProgramDetailPage config={JEE_CONFIG} />;
}
