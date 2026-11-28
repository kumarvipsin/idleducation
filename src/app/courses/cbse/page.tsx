import type { Metadata } from 'next';
import { ProgramDetailPage, type ProgramPageConfig } from '@/components/courses/program-detail-page';

export const metadata: Metadata = {
  title: 'CBSE Board Classes 9 to 12 | IDL Education',
  description:
    'Complete CBSE Board preparation for Classes 9, 10, 11, and 12 (Science, Commerce, Arts) at IDL Education with NCERT mastery, sample papers, and regular testing.',
};

const CBSE_CONFIG: ProgramPageConfig = {
  key: 'cbse',
  badge: 'CBSE Classes 9–12',
  title: 'CBSE Board & Foundation (Classes 9–12)',
  subtitle:
    'Clear concepts, NCERT mastery, and board-focused test practice across Class 9, Class 10, and Class 11–12 Science, Commerce & Arts streams.',
  meta: [
    { label: 'Session', value: '2026–27' },
    { label: 'Classes', value: 'Class 9 · 10 · 11 · 12' },
    { label: 'Modes', value: 'Offline · Online · Hybrid' },
  ],
  tracksHeading: 'Choose Your Class & Stream',
  tracks: [
    {
      id: 'cbse-9',
      title: 'Class 9 Foundation',
      tag: 'Class 9 · CBSE',
      audience: 'Maths · Science · English · SST',
      classGroup: 'Class 9',
      summary: 'Build a strong conceptual base in core CBSE Class 9 subjects with weekly assessments.',
      highlights: [
        'Complete NCERT coverage & extra practice questions',
        'Regular chapter tests & subjective answer writing',
        'Personal attention in small batch sizes',
      ],
      modes: ['Offline', 'Online', 'Hybrid'],
      ctaHref: '/courses/class-9',
      ctaLabel: 'View Batch Details',
    },
    {
      id: 'cbse-10',
      title: 'Class 10 Board Batch',
      tag: 'Class 10 · Board Exam',
      audience: 'All Core Subjects',
      classGroup: 'Class 10',
      summary: 'Structured Board preparation with sample paper marathons, pre-boards, and PYQ banks.',
      highlights: [
        '10-year CBSE Board PYQ & case-study practice',
        'Pre-board simulations with detailed paper review',
        'Doubt sessions before every unit & board exam',
      ],
      modes: ['Offline', 'Online', 'Hybrid'],
      ctaHref: '/courses/class-10',
      ctaLabel: 'View Batch Details',
    },
    {
      id: 'cbse-11-science',
      title: 'Class 11 — Science Stream',
      tag: 'Class 11 · PCM / PCB',
      audience: 'Physics · Chem · Maths / Bio',
      classGroup: 'Class 11',
      summary: 'Smooth transition from Class 10 to senior secondary Science with strong fundamentals.',
      highlights: [
        'Dedicated Physics, Chemistry, Maths & Biology classes',
        'Derivation, numerical & practical exam support',
        'Aligned with competitive foundation topics',
      ],
      modes: ['Offline', 'Online', 'Hybrid'],
      ctaHref: '/courses?class=Class%2011&stream=Science',
      ctaLabel: 'Explore Science',
    },
    {
      id: 'cbse-11-commerce-arts',
      title: 'Class 11 — Commerce & Arts',
      tag: 'Class 11 · Commerce / Arts',
      audience: 'Accountancy · Eco · Humanities',
      classGroup: 'Class 11',
      summary: 'Conceptual clarity in Accountancy, Economics, Business Studies, and Humanities.',
      highlights: [
        'Practical ledger & case-based Economics drills',
        'Structured notes for Political Science & History',
        'Regular term-wise mock tests',
      ],
      modes: ['Offline', 'Online', 'Hybrid'],
      ctaHref: '/courses?class=Class%2011&stream=Commerce',
      ctaLabel: 'Explore Streams',
    },
    {
      id: 'cbse-12-science',
      title: 'Class 12 — Science Board',
      tag: 'Class 12 · Board + CUET',
      audience: 'PCM / PCB',
      classGroup: 'Class 12',
      summary: 'High-scoring Class 12 Board preparation with full mock tests and CUET sync.',
      highlights: [
        'Focused board answer writing & derivation mastery',
        'Full CBSE sample paper & pre-board series',
        'Revision sprints & 1-on-1 doubt support',
      ],
      modes: ['Offline', 'Online', 'Hybrid'],
      ctaHref: '/courses?class=Class%2012&stream=Science',
      ctaLabel: 'Explore Science',
    },
    {
      id: 'cbse-12-commerce-arts',
      title: 'Class 12 — Commerce & Arts',
      tag: 'Class 12 · Board + CUET',
      audience: 'Commerce & Humanities',
      classGroup: 'Class 12',
      summary: 'Complete Board + CUET syllabus mastery for Accountancy, Economics, BST, and Arts.',
      highlights: [
        'High-weightage numericals & long-answer templates',
        'Weekly tests + full-length pre-boards',
        'Printed revision booklets & PYQ analysis',
      ],
      modes: ['Offline', 'Online', 'Hybrid'],
      ctaHref: '/courses?class=Class%2012&stream=Commerce',
      ctaLabel: 'Explore Streams',
    },
  ],
  features: [
    { title: 'NCERT + Sample Papers', detail: 'Every topic covered cleanly from NCERT to CBSE sample papers.' },
    { title: 'Subjective Writing Drills', detail: 'Step-by-step marking scheme guidance to boost board scores.' },
    { title: 'Small Mentor Batches', detail: 'Individual progress checks & parent feedback cycles.' },
    { title: 'Flexible Modes', detail: 'Study in Delhi classrooms, online live, or hybrid mode.' },
  ],
};

export default function CbseProgramPage() {
  return <ProgramDetailPage config={CBSE_CONFIG} />;
}
