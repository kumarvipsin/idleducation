export interface AboutSection {
    id: string;
    title: string;
    illustrationType: 'concept' | 'material' | 'test' | 'doubt';
    points: string[];
}

export interface CourseDetailData {
    slug: string;
    title: string;
    classMeta: string;
    durationLabel: string;
    subjects: string;
    aboutSections: AboutSection[];
    feeAnnual: number;
    feeLumpSum: number;
    installment1: number;
    installment2: number;
    startDates: string[];
}

const ENTRANCE_STREAM_DEFS = [
    {
        suffix: 'neet',
        label: 'NEET',
        subjects: 'Physics, Chemistry, Biology (Botany & Zoology)',
        materialFocus: 'NCERT line-by-line mastery, assertion-reason banks, and 720-mark OMR mock tests.',
    },
    {
        suffix: 'jee',
        label: 'JEE',
        subjects: 'Physics, Chemistry, Mathematics',
        materialFocus: 'Concept-driven numerical modules, graded DPPs, and NTA-pattern CBT test series.',
    },
    {
        suffix: 'jee-main',
        label: 'JEE Main',
        subjects: 'Physics, Chemistry, Mathematics',
        materialFocus: 'Speed-accuracy NCERT + JEE Main archive drills and full-length CBT mock series.',
    },
    {
        suffix: 'jee-main-adv',
        label: 'JEE Main+Adv.',
        subjects: 'Physics, Chemistry, Mathematics',
        materialFocus: 'Multi-concept IIT-JEE Main + Advanced ranker modules, DPPs, and simulated test series.',
    },
] as const;

function buildEntranceCourseCatalog(): Record<string, CourseDetailData> {
    const classTargets = [
        { slugPrefix: 'class-11', classLabel: 'Class 11' },
        { slugPrefix: 'class-12', classLabel: 'Class 12' },
        { slugPrefix: 'class-12-pass', classLabel: 'Class 12 PASS' },
    ] as const;

    const entries: Record<string, CourseDetailData> = {};
    for (const target of classTargets) {
        for (const streamDef of ENTRANCE_STREAM_DEFS) {
            const slug = `${target.slugPrefix}-${streamDef.suffix}`;
            entries[slug] = {
                slug,
                title: `${target.classLabel} | ${streamDef.label} | 2026–27`,
                classMeta: 'Course Duration | 1 Year',
                durationLabel: '1 Year',
                subjects: streamDef.subjects,
                aboutSections: [
                    {
                        id: 'concept-building',
                        title: 'Concept Building',
                        illustrationType: 'concept',
                        points: [
                            'Modern Classrooms: Air-conditioned, spacious lecture halls with smart audio-visual learning tools.',
                            `Expert-Led Lectures: Dedicated ${streamDef.label} faculty building strong theory from basics to exam depth.`,
                        ],
                    },
                    {
                        id: 'smart-study-material',
                        title: 'Smart Study Material',
                        illustrationType: 'material',
                        points: [
                            'RACE Sheets: Concept-driven daily practice exercises for speed and accuracy improvement.',
                            `Topic-wise Booklets: ${streamDef.materialFocus}`,
                            'GRP Sheets: Guided Revision Practice sheets for final rank consolidation.',
                        ],
                    },
                    {
                        id: 'intelligent-test-system',
                        title: 'Intelligent Test System',
                        illustrationType: 'test',
                        points: [
                            'Unit Tests: Regular topic-wise evaluations for continuous concept tracking.',
                            'Cumulative Tests: Periodic multi-chapter assessments sharpening time management.',
                            'Major Tests: Comprehensive full-syllabus mock exams with error and percentile diagnostics.',
                        ],
                    },
                    {
                        id: 'doubt-resolution',
                        title: 'Doubt Resolution Desks',
                        illustrationType: 'doubt',
                        points: [
                            'Daily Doubt Counters: One-on-one faculty support for numerical and conceptual doubts.',
                            'Academic Mentorship: Personalized study schedules and test review sessions.',
                            'Remedial Practice: Targeted reinforcement drills on high-weightage exam chapters.',
                        ],
                    },
                ],
                feeAnnual: 49999,
                feeLumpSum: 49999,
                installment1: 49999,
                installment2: 0,
                startDates: ['06 April, 2026', '12 May, 2026'],
            };
        }
    }
    return entries;
}

export const COURSES_CATALOG: Record<string, CourseDetailData> = {
    ...buildEntranceCourseCatalog(),
    'class-6': {
        slug: 'class-6',
        title: 'Class 6 | Pre-Foundation | 2026–27',
        classMeta: 'Course Duration | 1 Year',
        durationLabel: '1 Year',
        subjects: 'Maths, Science, English, Mental Ability',
        aboutSections: [
            {
                id: 'concept-building',
                title: 'Concept Building',
                illustrationType: 'concept',
                points: [
                    'Modern Classrooms: Interactive, distraction-free lecture rooms designed for young learners.',
                    'Concept-First Teaching: Strong basics in Class 6 Mathematics, Science, and logical thinking.',
                ],
            },
            {
                id: 'smart-study-material',
                title: 'Smart Study Material',
                illustrationType: 'material',
                points: [
                    'Printed Modules: Illustrated NCERT + Pre-Foundation booklets for easy concept retention.',
                    'Practice Worksheets: Weekly exercises combining school syllabus and Olympiad reasoning.',
                ],
            },
            {
                id: 'intelligent-test-system',
                title: 'Intelligent Test System',
                illustrationType: 'test',
                points: [
                    'Chapter Assessments: Short regular quizzes to reinforce fundamental clarity.',
                    'Parent Progress Updates: Clear performance reviews after monthly evaluations.',
                ],
            },
            {
                id: 'doubt-resolution',
                title: 'Doubt Resolution Desks',
                illustrationType: 'doubt',
                points: [
                    'Personal Faculty Support: Guided doubt clearing during and after classroom sessions.',
                    'Remedial Attention: Extra practice sheets on core arithmetic and science topics.',
                ],
            },
        ],
        feeAnnual: 29999,
        feeLumpSum: 29999,
        installment1: 29999,
        installment2: 0,
        startDates: ['06 April, 2026', '12 May, 2026'],
    },
    'class-7': {
        slug: 'class-7',
        title: 'Class 7 | Pre-Foundation | 2026–27',
        classMeta: 'Course Duration | 1 Year',
        durationLabel: '1 Year',
        subjects: 'Maths, Science, English, Mental Ability',
        aboutSections: [
            {
                id: 'concept-building',
                title: 'Concept Building',
                illustrationType: 'concept',
                points: [
                    'Modern Classrooms: Smart classrooms tailored for interactive Class 7 conceptual mastery.',
                    'Structured Pedagogy: Step-by-step reasoning in Maths, Science, and school subjects.',
                ],
            },
            {
                id: 'smart-study-material',
                title: 'Smart Study Material',
                illustrationType: 'material',
                points: [
                    'Printed Modules: Chapter-wise NCERT + Pre-Foundation workbooks and practice banks.',
                    'Olympiad Drills: Curated analytical problems for early competitive confidence.',
                ],
            },
            {
                id: 'intelligent-test-system',
                title: 'Intelligent Test System',
                illustrationType: 'test',
                points: [
                    'Bi-Weekly Quizzes: Continuous topic testing to build exam accuracy.',
                    'Major Evaluations: School-aligned subjective and objective term tests.',
                ],
            },
            {
                id: 'doubt-resolution',
                title: 'Doubt Resolution Desks',
                illustrationType: 'doubt',
                points: [
                    'Daily Doubt Desks: Small-batch attention from subject mentors after every class.',
                    'Targeted Practice: Extra worksheets ensuring no unfinished doubts remain.',
                ],
            },
        ],
        feeAnnual: 31999,
        feeLumpSum: 31999,
        installment1: 31999,
        installment2: 0,
        startDates: ['06 April, 2026', '12 May, 2026'],
    },
    'class-8': {
        slug: 'class-8',
        title: 'Class 8 | Pre-Foundation | 2026–27',
        classMeta: 'Course Duration | 1 Year',
        durationLabel: '1 Year',
        subjects: 'Maths, Science, English, Mental Ability',
        aboutSections: [
            {
                id: 'concept-building',
                title: 'Concept Building',
                illustrationType: 'concept',
                points: [
                    'Modern Classrooms: Focused offline batches building a bridge to Classes 9 & 10.',
                    'Deep Clarity: Comprehensive Class 8 Maths, Science, and foundational problem solving.',
                ],
            },
            {
                id: 'smart-study-material',
                title: 'Smart Study Material',
                illustrationType: 'material',
                points: [
                    'Printed Booklets: NCERT + Pre-Foundation modules preparing students for Senior Secondary.',
                    'DPP & Reasoning Sheets: Regular skill-building practice assignments.',
                ],
            },
            {
                id: 'intelligent-test-system',
                title: 'Intelligent Test System',
                illustrationType: 'test',
                points: [
                    'Regular Tests: School board & Olympiad pattern mock tests.',
                    'Detailed Feedback: Performance tracking to strengthen weak concepts early.',
                ],
            },
            {
                id: 'doubt-resolution',
                title: 'Doubt Resolution Desks',
                illustrationType: 'doubt',
                points: [
                    'Mentor Guidance: Dedicated faculty counters for one-on-one doubt clearing.',
                    'Revision Capsules: End-of-term full-syllabus recap classes.',
                ],
            },
        ],
        feeAnnual: 33999,
        feeLumpSum: 33999,
        installment1: 33999,
        installment2: 0,
        startDates: ['06 April, 2026', '12 May, 2026'],
    },
    'class-9': {
        slug: 'class-9',
        title: 'Class 9 | CBSE | 2026–27',
        classMeta: 'Course Duration | 1 Year',
        durationLabel: '1 Year',
        subjects: 'Maths, Science, English, Social Studies',
        aboutSections: [
            {
                id: 'concept-building',
                title: 'Concept Building',
                illustrationType: 'concept',
                points: [
                    'Modern Classrooms: Air-conditioned, spacious lecture halls with advanced systems.',
                    'Expert-Led Lectures: 90-mins sessions aligned with the exam pattern by experienced faculty.',
                ],
            },
            {
                id: 'smart-study-material',
                title: 'Smart Study Material',
                illustrationType: 'material',
                points: [
                    'RACE Sheets: Concept-driven exercises for speed and accuracy improvement.',
                    'Topic-wise Booklets: Multi-level exercises, including PYQs and brain-teasers.',
                    'GRP Sheets: Guided Revision Practice sheets post-course completion.',
                ],
            },
            {
                id: 'intelligent-test-system',
                title: 'Intelligent Test System',
                illustrationType: 'test',
                points: [
                    'Unit Tests: On current topics for ongoing assessment.',
                    'Cumulative Tests: Periodic syllabus review to identify learning gaps.',
                    'Major Tests: Full-length tests aligned with CBSE board pattern with in-depth analytics.',
                ],
            },
            {
                id: 'doubt-resolution',
                title: 'Doubt Resolution Desks',
                illustrationType: 'doubt',
                points: [
                    'Daily Doubt Counters: One-on-one sessions with senior faculty mentors after lectures.',
                    'Faculty Mentorship: Continuous guidance and tracking to ensure zero concept backlogs.',
                    'Remedial Practice: Customized problem sheets targeting challenging chapters and topics.',
                ],
            },
        ],
        feeAnnual: 39999,
        feeLumpSum: 39999,
        installment1: 39999,
        installment2: 0,
        startDates: ['06 April, 2026', '12 May, 2026'],
    },
    'class-10': {
        slug: 'class-10',
        title: 'Class 10 | CBSE | 2026–27',
        classMeta: 'Course Duration | 1 Year',
        durationLabel: '1 Year',
        subjects: 'Maths, Science, English, Social Studies',
        aboutSections: [
            {
                id: 'concept-building',
                title: 'Concept Building',
                illustrationType: 'concept',
                points: [
                    'Modern Classrooms: Air-conditioned, spacious lecture halls with advanced digital whiteboards.',
                    'Expert-Led Lectures: 90-mins comprehensive sessions targeting 95%+ in CBSE Boards.',
                ],
            },
            {
                id: 'smart-study-material',
                title: 'Smart Study Material',
                illustrationType: 'material',
                points: [
                    'RACE Sheets: Concept-driven exercises for speed and accuracy improvement.',
                    'Topic-wise Booklets: Last 10 years solved CBSE board papers (PYQs) & exemplar drills.',
                    'GRP Sheets: Guided Revision Practice sheets post-course completion.',
                ],
            },
            {
                id: 'intelligent-test-system',
                title: 'Intelligent Test System',
                illustrationType: 'test',
                points: [
                    'Unit Tests: On current topics for ongoing assessment.',
                    'Cumulative Tests: Periodic syllabus review to identify and plug learning gaps.',
                    'Pre-Board Simulations: Real exam environment test series evaluated strictly on CBSE marking schemes.',
                ],
            },
            {
                id: 'doubt-resolution',
                title: 'Doubt Resolution Desks',
                illustrationType: 'doubt',
                points: [
                    'Daily Doubt Counters: One-on-one sessions with senior faculty mentors after lectures.',
                    'Faculty Mentorship: Continuous guidance and tracking to ensure zero concept backlogs.',
                    'Remedial Practice: Customized problem sheets targeting challenging chapters and topics.',
                ],
            },
        ],
        feeAnnual: 39999,
        feeLumpSum: 39999,
        installment1: 39999,
        installment2: 0,
        startDates: ['06 April, 2026', '12 May, 2026'],
    },
    'class-11': {
        slug: 'class-11',
        title: 'Class 11 | SCIENCE | CBSE 2026–27',
        classMeta: 'Course Duration | 1 Year',
        durationLabel: '1 Year',
        subjects: 'Physics, Chemistry, Mathematics / Biology, English',
        aboutSections: [
            {
                id: 'concept-building',
                title: 'Concept Building',
                illustrationType: 'concept',
                points: [
                    'Modern Classrooms: Air-conditioned, spacious lecture halls with advanced smart audio-visual systems.',
                    'Expert-Led Lectures: Rigorous theoretical foundations integrated with competitive entrance depth.',
                ],
            },
            {
                id: 'smart-study-material',
                title: 'Smart Study Material',
                illustrationType: 'material',
                points: [
                    'RACE Sheets: Concept-driven exercises for speed and accuracy improvement.',
                    'Topic-wise Booklets: 3-tier graded problem sets from board fundamentals to advanced application.',
                    'GRP Sheets: Guided Revision Practice sheets post-course completion.',
                ],
            },
            {
                id: 'intelligent-test-system',
                title: 'Intelligent Test System',
                illustrationType: 'test',
                points: [
                    'Unit Tests: Chapter-wise tests for continuous concept tracking.',
                    'Cumulative Tests: Periodic review exams measuring time management and accuracy.',
                    'Major Tests: Comprehensive simulated tests with national percentile and diagnostic error analysis.',
                ],
            },
            {
                id: 'doubt-resolution',
                title: 'Doubt Resolution Desks',
                illustrationType: 'doubt',
                points: [
                    'Daily Doubt Counters: Full-time faculty available for instant conceptual doubt resolution.',
                    'Academic Mentorship: One-on-one sessions balancing school exams and foundation preparation.',
                    'Remedial Practice: Customized problem sets reinforcing difficult mathematical and scientific concepts.',
                ],
            },
        ],
        feeAnnual: 49999,
        feeLumpSum: 49999,
        installment1: 49999,
        installment2: 0,
        startDates: ['06 April, 2026', '12 May, 2026'],
    },
    'class-12': {
        slug: 'class-12',
        title: 'Class 12 | SCIENCE | CBSE 2026–27',
        classMeta: 'Course Duration | 1 Year',
        durationLabel: '1 Year',
        subjects: 'Physics, Chemistry, Mathematics / Biology, English',
        aboutSections: [
            {
                id: 'concept-building',
                title: 'Concept Building',
                illustrationType: 'concept',
                points: [
                    'Modern Classrooms: Air-conditioned, spacious lecture halls with advanced systems.',
                    'Expert-Led Lectures: Intensive board-focused sessions covering 100% NCERT theory and derivations.',
                ],
            },
            {
                id: 'smart-study-material',
                title: 'Smart Study Material',
                illustrationType: 'material',
                points: [
                    'RACE Sheets: Concept-driven exercises for speed and accuracy improvement.',
                    'Topic-wise Booklets: Exhaustive 10-year board paper question bank and quick formula handbooks.',
                    'GRP Sheets: Guided Revision Practice sheets post-course completion.',
                ],
            },
            {
                id: 'intelligent-test-system',
                title: 'Intelligent Test System',
                illustrationType: 'test',
                points: [
                    'Unit Tests: On current topics for ongoing assessment.',
                    'Cumulative Tests: Periodic syllabus review to identify learning gaps.',
                    'Pre-Board Simulations: Full-length mock board tests with detailed scoring feedback and error analysis.',
                ],
            },
            {
                id: 'doubt-resolution',
                title: 'Doubt Resolution Desks',
                illustrationType: 'doubt',
                points: [
                    'Daily Doubt Counters: Immediate post-lecture faculty sessions for zero backlog.',
                    'Answer Presentation Mentorship: Special guidance from veteran examiners to maximize board marks.',
                    'Remedial Practice: Targeted revision sets for numericals, reactions, and lengthy derivations.',
                ],
            },
        ],
        feeAnnual: 49999,
        feeLumpSum: 49999,
        installment1: 49999,
        installment2: 0,
        startDates: ['06 April, 2026', '12 May, 2026'],
    },
    'class-11-science': {
        slug: 'class-11-science',
        title: 'Class 11 | SCIENCE | CBSE 2026–27',
        classMeta: 'Course Duration | 1 Year',
        durationLabel: '1 Year',
        subjects: 'Physics, Chemistry, Mathematics / Biology, English',
        aboutSections: [
            {
                id: 'concept-building',
                title: 'Concept Building',
                illustrationType: 'concept',
                points: [
                    'Modern Classrooms: Air-conditioned, spacious lecture halls with advanced smart audio-visual systems.',
                    'Expert-Led Lectures: Rigorous theoretical foundations integrated with competitive entrance depth.',
                ],
            },
            {
                id: 'smart-study-material',
                title: 'Smart Study Material',
                illustrationType: 'material',
                points: [
                    'RACE Sheets: Concept-driven exercises for speed and accuracy improvement.',
                    'Topic-wise Booklets: 3-tier graded problem sets from board fundamentals to advanced application.',
                    'GRP Sheets: Guided Revision Practice sheets post-course completion.',
                ],
            },
            {
                id: 'intelligent-test-system',
                title: 'Intelligent Test System',
                illustrationType: 'test',
                points: [
                    'Unit Tests: Chapter-wise tests for continuous concept tracking.',
                    'Cumulative Tests: Periodic review exams measuring time management and accuracy.',
                    'Major Tests: Comprehensive simulated tests with national percentile and diagnostic error analysis.',
                ],
            },
            {
                id: 'doubt-resolution',
                title: 'Doubt Resolution Desks',
                illustrationType: 'doubt',
                points: [
                    'Daily Doubt Counters: Full-time faculty available for instant conceptual doubt resolution.',
                    'Academic Mentorship: One-on-one sessions balancing school exams and foundation preparation.',
                    'Remedial Practice: Customized problem sets reinforcing difficult mathematical and scientific concepts.',
                ],
            },
        ],
        feeAnnual: 49999,
        feeLumpSum: 49999,
        installment1: 49999,
        installment2: 0,
        startDates: ['06 April, 2026', '12 May, 2026'],
    },
    'class-11-commerce': {
        slug: 'class-11-commerce',
        title: 'Class 11 | COMMERCE | CBSE 2026–27',
        classMeta: 'Course Duration | 1 Year',
        durationLabel: '1 Year',
        subjects: 'Accountancy, Business Studies, Economics, English / Maths',
        aboutSections: [
            {
                id: 'concept-building',
                title: 'Concept Building',
                illustrationType: 'concept',
                points: [
                    'Modern Classrooms: Air-conditioned, spacious lecture halls with interactive multimedia systems.',
                    'Expert-Led Lectures: Real-world business cases, ledger mechanics, and macroeconomics analysis.',
                ],
            },
            {
                id: 'smart-study-material',
                title: 'Smart Study Material',
                illustrationType: 'material',
                points: [
                    'RACE Sheets: Practical problem drills for financial accounting balance sheets and journals.',
                    'Topic-wise Booklets: NCERT & reference exemplar problem sets graded by difficulty.',
                    'GRP Sheets: Guided Revision Practice sheets for quarterly and annual exams.',
                ],
            },
            {
                id: 'intelligent-test-system',
                title: 'Intelligent Test System',
                illustrationType: 'test',
                points: [
                    'Unit Tests: Subject-wise objective and subjective tests aligned with CBSE guidelines.',
                    'Cumulative Tests: Terminal exam practice simulating actual school board testing patterns.',
                    'Major Tests: Comprehensive diagnostic evaluations with step-marking feedback.',
                ],
            },
            {
                id: 'doubt-resolution',
                title: 'Doubt Resolution Desks',
                illustrationType: 'doubt',
                points: [
                    'Daily Doubt Counters: On-desk faculty available for accounting entries and numerical doubts.',
                    'Academic Mentorship: Career counseling for CUET, CA Foundation, and commerce degrees.',
                    'Remedial Practice: Targeted worksheets for complex economic curves and ledger balancing.',
                ],
            },
        ],
        feeAnnual: 49999,
        feeLumpSum: 49999,
        installment1: 49999,
        installment2: 0,
        startDates: ['06 April, 2026', '12 May, 2026'],
    },
    'class-11-arts': {
        slug: 'class-11-arts',
        title: 'Class 11 | HUMANITIES/ARTS | CBSE 2026–27',
        classMeta: 'Course Duration | 1 Year',
        durationLabel: '1 Year',
        subjects: 'History, Political Science, Geography, Economics, English',
        aboutSections: [
            {
                id: 'concept-building',
                title: 'Concept Building',
                illustrationType: 'concept',
                points: [
                    'Modern Classrooms: Spacious lecture rooms with visual timeline and cartographic projection tools.',
                    'Expert-Led Lectures: In-depth analytical discussions linking historical events with contemporary politics.',
                ],
            },
            {
                id: 'smart-study-material',
                title: 'Smart Study Material',
                illustrationType: 'material',
                points: [
                    'RACE Sheets: Source-based questions, map-work exercises, and data interpretation sheets.',
                    'Topic-wise Booklets: High-scoring essay frameworks and structured chapter summaries.',
                    'GRP Sheets: Guided Revision Practice booklets for mid-term and annual exams.',
                ],
            },
            {
                id: 'intelligent-test-system',
                title: 'Intelligent Test System',
                illustrationType: 'test',
                points: [
                    'Unit Tests: Chapter-wise tests emphasizing analytical and evaluative questions.',
                    'Cumulative Tests: Periodic exam series assessing answer presentation and time management.',
                    'Major Tests: Full-length CBSE pattern mock tests with detailed subjective grading.',
                ],
            },
            {
                id: 'doubt-resolution',
                title: 'Doubt Resolution Desks',
                illustrationType: 'doubt',
                points: [
                    'Daily Doubt Counters: One-on-one sessions for answer refinement and theoretical queries.',
                    'Academic Mentorship: Strategic planning for CUET humanities preparation and top universities.',
                    'Remedial Practice: Writing clinics to improve flow, vocabulary, and thesis arguments.',
                ],
            },
        ],
        feeAnnual: 49999,
        feeLumpSum: 49999,
        installment1: 49999,
        installment2: 0,
        startDates: ['06 April, 2026', '12 May, 2026'],
    },
    'class-12-science': {
        slug: 'class-12-science',
        title: 'Class 12 | SCIENCE | CBSE 2026–27',
        classMeta: 'Course Duration | 1 Year',
        durationLabel: '1 Year',
        subjects: 'Physics, Chemistry, Mathematics / Biology, English',
        aboutSections: [
            {
                id: 'concept-building',
                title: 'Concept Building',
                illustrationType: 'concept',
                points: [
                    'Modern Classrooms: Air-conditioned, spacious lecture halls with advanced systems.',
                    'Expert-Led Lectures: Intensive board-focused sessions covering 100% NCERT theory and derivations.',
                ],
            },
            {
                id: 'smart-study-material',
                title: 'Smart Study Material',
                illustrationType: 'material',
                points: [
                    'RACE Sheets: Daily question sets designed to master application, formulas, and diagrams.',
                    'Topic-wise Booklets: Last 10 years solved CBSE board papers (PYQs) & exemplar drills.',
                    'GRP Sheets: Comprehensive final revision modules and formula handbooks.',
                ],
            },
            {
                id: 'intelligent-test-system',
                title: 'Intelligent Test System',
                illustrationType: 'test',
                points: [
                    'Unit Tests: Chapter-wise subjective tests strictly mirroring CBSE marking schemes.',
                    'Cumulative Tests: Complete syllabus revision cycles ahead of board pre-boards.',
                    'Pre-Board Simulations: Real exam environment test series evaluated strictly on CBSE marking schemes.',
                ],
            },
            {
                id: 'doubt-resolution',
                title: 'Doubt Resolution Desks',
                illustrationType: 'doubt',
                points: [
                    'Daily Doubt Counters: Immediate post-lecture faculty sessions for zero backlog.',
                    'Answer Presentation Mentorship: Special guidance from veteran examiners to maximize board marks.',
                    'Remedial Practice: Targeted revision sets for numericals, reactions, and lengthy derivations.',
                ],
            },
        ],
        feeAnnual: 49999,
        feeLumpSum: 49999,
        installment1: 49999,
        installment2: 0,
        startDates: ['06 April, 2026', '12 May, 2026'],
    },
    'class-12-commerce': {
        slug: 'class-12-commerce',
        title: 'Class 12 | COMMERCE | CBSE 2026–27',
        classMeta: 'Course Duration | 1 Year',
        durationLabel: '1 Year',
        subjects: 'Accountancy, Business Studies, Economics, English / Maths',
        aboutSections: [
            {
                id: 'concept-building',
                title: 'Concept Building',
                illustrationType: 'concept',
                points: [
                    'Modern Classrooms: Modern interactive lecture halls optimized for commerce and calculations.',
                    'Expert-Led Lectures: Partnership accounts, company accounts, macroeconomic policies, and BST case studies.',
                ],
            },
            {
                id: 'smart-study-material',
                title: 'Smart Study Material',
                illustrationType: 'material',
                points: [
                    'RACE Sheets: Target drills for cash flow statements, ratio analysis, and national income.',
                    'Topic-wise Booklets: 10-year solved CBSE questions, model papers, and presentation blueprints.',
                    'GRP Sheets: Quick recap booklets and key formulas before terminal and board exams.',
                ],
            },
            {
                id: 'intelligent-test-system',
                title: 'Intelligent Test System',
                illustrationType: 'test',
                points: [
                    'Unit Tests: Weekly timed chapter exams for accurate numerical and theoretical mastery.',
                    'Pre-Board Simulations: Full-length 80-mark mock papers with strict step-wise evaluation.',
                    'Major Tests: All-India rank benchmarking with comprehensive diagnostic breakdown.',
                ],
            },
            {
                id: 'doubt-resolution',
                title: 'Doubt Resolution Desks',
                illustrationType: 'doubt',
                points: [
                    'Daily Doubt Counters: Dedicated faculty support for complex ledger accounts and BST cases.',
                    'Examiner Mentorship: Answer presentation strategies to avoid common board marking deductions.',
                    'Remedial Practice: Step-by-step problem sessions for students aiming for 95%+ in boards.',
                ],
            },
        ],
        feeAnnual: 49999,
        feeLumpSum: 49999,
        installment1: 49999,
        installment2: 0,
        startDates: ['06 April, 2026', '12 May, 2026'],
    },
    'class-12-arts': {
        slug: 'class-12-arts',
        title: 'Class 12 | HUMANITIES/ARTS | CBSE 2026–27',
        classMeta: 'Course Duration | 1 Year',
        durationLabel: '1 Year',
        subjects: 'History, Political Science, Geography, Economics, English',
        aboutSections: [
            {
                id: 'concept-building',
                title: 'Concept Building',
                illustrationType: 'concept',
                points: [
                    'Modern Classrooms: State-of-the-art multimedia lecture spaces for humanities learning.',
                    'Expert-Led Lectures: Comprehensive syllabus coverage with deep source analysis and critical historiography.',
                ],
            },
            {
                id: 'smart-study-material',
                title: 'Smart Study Material',
                illustrationType: 'material',
                points: [
                    'RACE Sheets: Source analysis exercises, map plotting drills, and timeline flowcharts.',
                    'Topic-wise Booklets: CBSE board PYQs categorized by weightage with model answers.',
                    'GRP Sheets: Final sprint revision booklets summarizing all key events, treaties, and concepts.',
                ],
            },
            {
                id: 'intelligent-test-system',
                title: 'Intelligent Test System',
                illustrationType: 'test',
                points: [
                    'Unit Tests: Regular subjective tests to build speed and stamina for long-answer writing.',
                    'Pre-Board Simulations: Complete 3-hour board simulations evaluated on CBSE marking guidelines.',
                    'Major Tests: In-depth personalized feedback on argument structuring and conclusion quality.',
                ],
            },
            {
                id: 'doubt-resolution',
                title: 'Doubt Resolution Desks',
                illustrationType: 'doubt',
                points: [
                    'Daily Doubt Counters: Full-time faculty desks for individual question reviews.',
                    'CUET & Board Guidance: Dedicated mentorship bridging CBSE Class 12 and university entrances.',
                    'Remedial Practice: Specialized sessions on high-weightage topics and map evaluation.',
                ],
            },
        ],
        feeAnnual: 49999,
        feeLumpSum: 49999,
        installment1: 49999,
        installment2: 0,
        startDates: ['06 April, 2026', '12 May, 2026'],
    },
};

export const COURSE_BRANCHES = [
    { id: 'budh-vihar', name: 'Budh Vihar', label: 'Budh Vihar, Delhi', address: 'A-1/6 Budh Vihar, Phase -1, Delhi-110086' },
    { id: 'krishan-vihar', name: 'Krishan Vihar', label: 'Krishan Vihar, Delhi', address: 'Main Kanjhawala Road, Krishan Vihar, Delhi-110086' },
    { id: 'mangol-puri', name: 'Mangol Puri', label: 'Mangol Puri, Delhi', address: 'Main Road, Mangol Puri, Delhi-110083' },
    { id: 'mukherjee-nagar', name: 'Mukherjee Nagar', label: 'Mukherjee Nagar, Delhi', address: 'Commercial Complex, Mukherjee Nagar, Delhi-110009' },
] as const;

export const CLASSROOM_BOOKING_DEPOSIT = 0; // Testing fee (production: 2000)

export const SCHOLARSHIP_PRESETS = [
    { code: 'IDL10', title: '10% Merit Grant', type: 'percent' as const, value: 10, description: '10% waiver on course fee for merit students.' },
    { code: 'IDL15', title: '15% Academic Shield', type: 'percent' as const, value: 15, description: '15% waiver for 85%+ previous class scorers.' },
    { code: 'IDL20', title: '20% Topper Scholarship', type: 'percent' as const, value: 20, description: '20% fee waiver on IDL scholarship qualifier score.' },
    { code: 'IDLEARLY', title: 'Early Bird ₹2,500 Off', type: 'flat' as const, value: 2500, description: 'Flat ₹2,500 early enrollment concession.' },
] as const;

export function evaluateScholarshipPreset(rawCode: string, courseFee: number): {
    valid: boolean;
    code: string;
    label: string;
    discountAmount: number;
} {
    const clean = (rawCode || '').trim().toUpperCase();
    const matched = SCHOLARSHIP_PRESETS.find((item) => item.code === clean);
    if (!matched) {
        return { valid: false, code: clean, label: '', discountAmount: 0 };
    }
    const rawDiscount =
        matched.type === 'percent'
            ? Math.round((courseFee * matched.value) / 100)
            : matched.value;
    const minKeep = courseFee > 1000 ? 1000 : 0;
    const discountAmount = Math.min(Math.max(0, rawDiscount), Math.max(0, courseFee - minKeep));
    return {
        valid: true,
        code: matched.code,
        label: matched.title,
        discountAmount,
    };
}

// Temporary testing fee: ₹0 across all courses & modes
// Production fees: Class 9 & 10: Online ₹29,999 | Offline ₹39,999 | Hybrid ₹49,999
//                  Class 11, 12 & Pass: Online ₹39,999 | Offline ₹49,999 | Hybrid ₹59,999
export function calculateCourseFee(_slugOrClass: string, _mode: string = 'Offline Mode'): number {
    return 0;
}

export function calculateFeeBreakdown(totalFee: number) {
    if (totalFee <= 0) {
        return { administrativeFee: 0, infraTechFee: 0, tuitionFee: 0 };
    }
    if (totalFee <= 100) {
        const administrativeFee = Math.min(totalFee, Math.max(1, Math.round(totalFee * 0.1)));
        const remainingAfterAdmin = totalFee - administrativeFee;
        const infraTechFee = Math.min(
            remainingAfterAdmin,
            Math.max(totalFee >= 3 ? 1 : 0, Math.round(totalFee * 0.3))
        );
        const tuitionFee = Math.max(0, totalFee - administrativeFee - infraTechFee);
        return { administrativeFee, infraTechFee, tuitionFee };
    }
    const administrativeFee = Math.max(1500, Math.round((totalFee * 0.06) / 500) * 500);
    const infraTechFee = Math.max(5000, Math.round((totalFee * 0.3) / 500) * 500);
    const tuitionFee = Math.max(0, totalFee - administrativeFee - infraTechFee);
    return { administrativeFee, infraTechFee, tuitionFee };
}

export function resolveCourseBySlug(slug: string): CourseDetailData {
    const normalizedSlug = (slug || 'class-9').toLowerCase();
    return COURSES_CATALOG[normalizedSlug] || COURSES_CATALOG['class-9'];
}

export function resolveCourseTitle(
    course: CourseDetailData,
    normalizedSlug: string,
    streamParam?: string | null,
    sessionParam?: string | null
): string {
    let resolvedTitle = course.title;

    if (streamParam && (normalizedSlug === 'class-11' || normalizedSlug === 'class-12')) {
        const classNum = normalizedSlug === 'class-11' ? 'Class 11' : 'Class 12';
        const lowerStream = streamParam.toLowerCase();
        const streamName = lowerStream.includes('commerce')
            ? 'COMMERCE'
            : lowerStream.includes('arts') || lowerStream.includes('humanities')
            ? 'HUMANITIES/ARTS'
            : lowerStream.includes('neet')
            ? 'NEET'
            : lowerStream.includes('adv')
            ? 'JEE Main+Adv.'
            : lowerStream.includes('main')
            ? 'JEE Main'
            : lowerStream.includes('jee')
            ? 'JEE'
            : 'SCIENCE';
        resolvedTitle = `${classNum} | ${streamName} | CBSE 2026–27`;
    }

    if (sessionParam) {
        resolvedTitle = resolvedTitle.replace(/2026[–-]27/g, sessionParam);
    }

    return resolvedTitle;
}

export function resolveCourseBranch(centerParam?: string | null) {
    const raw = (centerParam || '').trim().toLowerCase();
    if (!raw) return COURSE_BRANCHES[0];
    return (
        COURSE_BRANCHES.find(
            (b) =>
                b.label.toLowerCase().includes(raw) ||
                b.name.toLowerCase().includes(raw) ||
                b.id === raw
        ) || COURSE_BRANCHES[0]
    );
}
