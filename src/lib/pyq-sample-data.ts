import type { TPreviousYearQuestion } from '@/app/actions/types';

/**
 * Temporary local sample PYQ dataset used ONLY when Firestore `previousYearQuestions`
 * has 0 documents, so the existing `/resources/previous-year-questions` UI can be
 * tested with realistic Class 10 & Class 12 multi-year, multi-subject, multi-set,
 * and English/Hindi paper entries without polluting production Firestore.
 */
export const SAMPLE_PYQ_DOCUMENTS: TPreviousYearQuestion[] = [
  {
    id: 'sample-c10-2025',
    exam: 'Class 10',
    year: 2025,
    title: 'CBSE Class 10 Board Papers 2025 (Sample)',
    createdAt: '2025-03-15T10:00:00.000Z',
    subjects: [
      {
        name: 'Maths',
        papers: [
          { title: 'Standard Set 1 (English)', pdfUrl: '/sample-pyq/class-10-2025-maths-standard-set-1-en.pdf' },
          { title: 'Standard Set 2 (English)', pdfUrl: '/sample-pyq/class-10-2025-maths-standard-set-2-en.pdf' },
          { title: 'Basic Set 1 (Hindi Medium)', pdfUrl: '/sample-pyq/class-10-2025-maths-basic-set-1-hi.pdf' },
        ],
      },
      {
        name: 'Science',
        papers: [
          { title: 'Set 1 (English)', pdfUrl: '/sample-pyq/class-10-2025-science-set-1-en.pdf' },
          { title: 'Set 2 (English)', pdfUrl: '/sample-pyq/class-10-2025-science-set-2-en.pdf' },
          { title: 'Set 1 (Hindi Medium)', pdfUrl: '/sample-pyq/class-10-2025-science-set-1-hi.pdf' },
        ],
      },
      {
        name: 'English',
        papers: [
          { title: 'Set 1 (English)', pdfUrl: '/sample-pyq/class-10-2025-english-set-1-en.pdf' },
          { title: 'Set 2 (English)', pdfUrl: '/sample-pyq/class-10-2025-english-set-2-en.pdf' },
        ],
      },
      {
        name: 'Social Studies',
        papers: [
          { title: 'Set 1 (English)', pdfUrl: '/sample-pyq/class-10-2025-sst-set-1-en.pdf' },
          { title: 'Set 1 (Hindi Medium)', pdfUrl: '/sample-pyq/class-10-2025-sst-set-1-hi.pdf' },
        ],
      },
    ],
  },
  {
    id: 'sample-c10-2024',
    exam: 'Class 10',
    year: 2024,
    title: 'CBSE Class 10 Board Papers 2024 (Sample)',
    createdAt: '2024-03-18T10:00:00.000Z',
    subjects: [
      {
        name: 'Maths',
        papers: [
          { title: 'Standard Set 1 (English)', pdfUrl: '/sample-pyq/class-10-2024-maths-standard-set-1-en.pdf' },
          { title: 'Standard Set 2 (Hindi Medium)', pdfUrl: '/sample-pyq/class-10-2024-maths-standard-set-2-hi.pdf' },
        ],
      },
      {
        name: 'Science',
        papers: [
          { title: 'Set 1 (English)', pdfUrl: '/sample-pyq/class-10-2024-science-set-1-en.pdf' },
          { title: 'Set 2 (English)', pdfUrl: '/sample-pyq/class-10-2024-science-set-2-en.pdf' },
        ],
      },
      {
        name: 'English',
        papers: [
          { title: 'Set 1 (English)', pdfUrl: '/sample-pyq/class-10-2024-english-set-1-en.pdf' },
        ],
      },
      {
        name: 'Social Studies',
        papers: [
          { title: 'Set 1 (English)', pdfUrl: '/sample-pyq/class-10-2024-sst-set-1-en.pdf' },
          { title: 'Set 2 (Hindi Medium)', pdfUrl: '/sample-pyq/class-10-2024-sst-set-2-hi.pdf' },
        ],
      },
    ],
  },
  {
    id: 'sample-c10-2023',
    exam: 'Class 10',
    year: 2023,
    title: 'CBSE Class 10 Board Papers 2023 (Sample)',
    createdAt: '2023-03-20T10:00:00.000Z',
    subjects: [
      {
        name: 'Maths',
        papers: [
          { title: 'Standard Set 1 (English)', pdfUrl: '/sample-pyq/class-10-2023-maths-standard-set-1-en.pdf' },
        ],
      },
      {
        name: 'Science',
        papers: [
          { title: 'Set 1 (English)', pdfUrl: '/sample-pyq/class-10-2023-science-set-1-en.pdf' },
        ],
      },
      {
        name: 'Social Studies',
        papers: [
          { title: 'Set 1 (English)', pdfUrl: '/sample-pyq/class-10-2023-sst-set-1-en.pdf' },
        ],
      },
    ],
  },
  {
    id: 'sample-c12-2025',
    exam: 'Class 12',
    year: 2025,
    title: 'CBSE Class 12 Board Papers 2025 (Sample)',
    createdAt: '2025-03-22T10:00:00.000Z',
    subjects: [
      {
        name: 'Physics',
        papers: [
          { title: 'Set 1 (English)', pdfUrl: '/sample-pyq/class-12-2025-physics-set-1-en.pdf' },
          { title: 'Set 2 (English)', pdfUrl: '/sample-pyq/class-12-2025-physics-set-2-en.pdf' },
          { title: 'Set 1 (Hindi Medium)', pdfUrl: '/sample-pyq/class-12-2025-physics-set-1-hi.pdf' },
        ],
      },
      {
        name: 'Chemistry',
        papers: [
          { title: 'Set 1 (English)', pdfUrl: '/sample-pyq/class-12-2025-chemistry-set-1-en.pdf' },
          { title: 'Set 2 (English)', pdfUrl: '/sample-pyq/class-12-2025-chemistry-set-2-en.pdf' },
        ],
      },
      {
        name: 'Maths',
        papers: [
          { title: 'Set 1 (English)', pdfUrl: '/sample-pyq/class-12-2025-maths-set-1-en.pdf' },
          { title: 'Set 2 (English)', pdfUrl: '/sample-pyq/class-12-2025-maths-set-2-en.pdf' },
        ],
      },
      {
        name: 'Accountancy',
        papers: [
          { title: 'Set 1 (English)', pdfUrl: '/sample-pyq/class-12-2025-accountancy-set-1-en.pdf' },
          { title: 'Set 1 (Hindi Medium)', pdfUrl: '/sample-pyq/class-12-2025-accountancy-set-1-hi.pdf' },
        ],
      },
      {
        name: 'Economics',
        papers: [
          { title: 'Set 1 (English)', pdfUrl: '/sample-pyq/class-12-2025-economics-set-1-en.pdf' },
          { title: 'Set 1 (Hindi Medium)', pdfUrl: '/sample-pyq/class-12-2025-economics-set-1-hi.pdf' },
        ],
      },
      {
        name: 'Political Science',
        papers: [
          { title: 'Set 1 (English)', pdfUrl: '/sample-pyq/class-12-2025-political-science-set-1-en.pdf' },
          { title: 'Set 1 (Hindi Medium)', pdfUrl: '/sample-pyq/class-12-2025-political-science-set-1-hi.pdf' },
        ],
      },
      {
        name: 'English',
        papers: [
          { title: 'Set 1 (English)', pdfUrl: '/sample-pyq/class-12-2025-english-set-1-en.pdf' },
        ],
      },
    ],
  },
  {
    id: 'sample-c12-2024',
    exam: 'Class 12',
    year: 2024,
    title: 'CBSE Class 12 Board Papers 2024 (Sample)',
    createdAt: '2024-03-24T10:00:00.000Z',
    subjects: [
      {
        name: 'Physics',
        papers: [
          { title: 'Set 1 (English)', pdfUrl: '/sample-pyq/class-12-2024-physics-set-1-en.pdf' },
          { title: 'Set 2 (Hindi Medium)', pdfUrl: '/sample-pyq/class-12-2024-physics-set-2-hi.pdf' },
        ],
      },
      {
        name: 'Chemistry',
        papers: [
          { title: 'Set 1 (English)', pdfUrl: '/sample-pyq/class-12-2024-chemistry-set-1-en.pdf' },
        ],
      },
      {
        name: 'Maths',
        papers: [
          { title: 'Set 1 (English)', pdfUrl: '/sample-pyq/class-12-2024-maths-set-1-en.pdf' },
        ],
      },
      {
        name: 'Political Science',
        papers: [
          { title: 'Set 1 (English)', pdfUrl: '/sample-pyq/class-12-2024-political-science-set-1-en.pdf' },
          { title: 'Set 2 (Hindi Medium)', pdfUrl: '/sample-pyq/class-12-2024-political-science-set-2-hi.pdf' },
        ],
      },
      {
        name: 'Economics',
        papers: [
          { title: 'Set 1 (English)', pdfUrl: '/sample-pyq/class-12-2024-economics-set-1-en.pdf' },
        ],
      },
      {
        name: 'English',
        papers: [
          { title: 'Set 1 (English)', pdfUrl: '/sample-pyq/class-12-2024-english-set-1-en.pdf' },
        ],
      },
    ],
  },
  {
    id: 'sample-c12-2023',
    exam: 'Class 12',
    year: 2023,
    title: 'CBSE Class 12 Board Papers 2023 (Sample)',
    createdAt: '2023-03-25T10:00:00.000Z',
    subjects: [
      {
        name: 'Physics',
        papers: [
          { title: 'Set 1 (English)', pdfUrl: '/sample-pyq/class-12-2023-physics-set-1-en.pdf' },
        ],
      },
      {
        name: 'Maths',
        papers: [
          { title: 'Set 1 (English)', pdfUrl: '/sample-pyq/class-12-2023-maths-set-1-en.pdf' },
        ],
      },
      {
        name: 'Political Science',
        papers: [
          { title: 'Set 1 (English)', pdfUrl: '/sample-pyq/class-12-2023-political-science-set-1-en.pdf' },
        ],
      },
    ],
  },
];
