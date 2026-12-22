export interface NcertSolutionQuestion {
  number: number;
  question: string;
  solutionParagraphs: string[];
}

export interface NcertSolutionPageBlock {
  exerciseTitle: string;
  pageNumber: number;
  questions: NcertSolutionQuestion[];
}

export interface NcertChapterSolutionDoc {
  classId: string;
  subjectId: string;
  chapterSlug: string;
  introSummary: string;
  pages: NcertSolutionPageBlock[];
  conceptOverview: string[];
}

const NCERT_SOLUTIONS_MAP: Record<string, NcertChapterSolutionDoc> = {
  'class-9::maths::orienting-yourself-the-use-of-coordinates': {
    classId: 'class-9',
    subjectId: 'maths',
    chapterSlug: 'orienting-yourself-the-use-of-coordinates',
    introSummary:
      'In NCERT Solutions for Class 9 Maths Chapter 1, students explore how points and positions on a flat plane are represented accurately using coordinate axes, ordered pairs, quadrants, and origin-based reference frames.',
    pages: [
      {
        exerciseTitle: 'Exercise 1.1',
        pageNumber: 1,
        questions: [
          {
            number: 1,
            question:
              'How can you describe the position of a study lamp placed on a rectangular study table to someone else without pointing at it?',
            solutionParagraphs: [
              'To locate the study lamp unambiguously on a flat surface, we use two perpendicular edges of the table as reference lines.',
              'Measure the perpendicular distance of the lamp from the left edge (say, 25 cm) and its perpendicular distance from the front edge nearest to you (say, 35 cm).',
              'Writing these two measurements as an ordered pair (25, 35) uniquely determines the exact position of the lamp on the table.',
            ],
          },
          {
            number: 2,
            question:
              'What are the horizontal and vertical number lines called in the Cartesian plane, and what is their point of intersection known as?',
            solutionParagraphs: [
              'In the Cartesian coordinate system, two mutually perpendicular number lines are drawn on a plane to specify locations precisely.',
              '1. The horizontal reference line is called the x-axis (XOX′).',
              '2. The vertical reference line is called the y-axis (YOY′).',
              '3. The fixed point where the x-axis and y-axis intersect at 90 degrees is called the Origin, denoted by O with coordinates (0, 0).',
            ],
          },
          {
            number: 3,
            question:
              'In which quadrant or on which axis do each of the following points lie: A(4, 3), B(-2, 5), C(-3, -4), D(5, -1), and E(0, -6)?',
            solutionParagraphs: [
              'Recall the sign convention across the four quadrants of a Cartesian plane:',
              '• Quadrant I: (+, +)  |  Quadrant II: (-, +)  |  Quadrant III: (-, -)  |  Quadrant IV: (+, -)',
              'Therefore: A(4, 3) lies in Quadrant I; B(-2, 5) lies in Quadrant II; C(-3, -4) lies in Quadrant III; D(5, -1) lies in Quadrant IV.',
              'Since the x-coordinate of E(0, -6) is 0, point E lies directly on the negative y-axis.',
            ],
          },
        ],
      },
      {
        exerciseTitle: 'Exercise 1.2',
        pageNumber: 2,
        questions: [
          {
            number: 1,
            question:
              'State whether the abscissa and ordinate of a point P(-7, 2) are positive or negative, and write the perpendicular distance of P from both axes.',
            solutionParagraphs: [
              'For any ordered pair (x, y), the x-coordinate is the abscissa and the y-coordinate is the ordinate.',
              'For P(-7, 2): Abscissa = -7 (negative) and Ordinate = +2 (positive).',
              'Perpendicular distance of P from the y-axis = |-7| = 7 units.',
              'Perpendicular distance of P from the x-axis = |2| = 2 units.',
            ],
          },
          {
            number: 2,
            question:
              'Two vertices of a square grid landmark are at P(2, 1) and Q(6, 1). If the third vertex R lies directly above Q at a distance of 4 units, find the coordinates of R and S (above P) to complete the square.',
            solutionParagraphs: [
              'Since P(2, 1) and Q(6, 1) share the same y-coordinate (y = 1), segment PQ runs horizontally along y = 1 with side length 6 - 2 = 4 units.',
              'Moving 4 units vertically upward from Q(6, 1) adds 4 to its y-coordinate: R = (6, 1 + 4) = (6, 5).',
              'Similarly, moving 4 units vertically upward from P(2, 1) gives S = (2, 1 + 4) = (2, 5).',
              'Hence, the required vertices completing the square PQRS are R(6, 5) and S(2, 5).',
            ],
          },
        ],
      },
    ],
    conceptOverview: [
      'Need for two independent reference axes to locate positions on a plane',
      'Cartesian coordinate system: x-axis, y-axis, and Origin (0, 0)',
      'Abscissa, ordinate, and ordered pair notation (x, y)',
      'Sign conventions across all four quadrants (Quadrant I to IV)',
      'Plotting points accurately and identifying points lying on coordinate axes',
    ],
  },
  'class-9::science::exploration-entering-the-world-of-secondary-science': {
    classId: 'class-9',
    subjectId: 'science',
    chapterSlug: 'exploration-entering-the-world-of-secondary-science',
    introSummary:
      'In NCERT Solutions for Class 9 Science Chapter 1, students build essential scientific inquiry habits—learning how to ask testable questions, identify variables, record SI measurements accurately, and interpret experimental evidence.',
    pages: [
      {
        exerciseTitle: 'Exercise 1.1',
        pageNumber: 1,
        questions: [
          {
            number: 1,
            question:
              'Why is it necessary to keep all variables except one constant during a controlled scientific experiment?',
            solutionParagraphs: [
              'A fair experiment tests how one specific factor (the independent variable) affects an observable outcome (the dependent variable).',
              'If multiple conditions change simultaneously, we cannot determine which variable caused the observed result.',
              'Keeping all other conditions constant as controlled variables ensures reliable, repeatable conclusions.',
            ],
          },
          {
            number: 2,
            question:
              'Distinguish between qualitative observation and quantitative measurement with one laboratory example for each.',
            solutionParagraphs: [
              'A qualitative observation describes properties using senses without numerical values—for example, noting that a solution turns blue or releases bubbles.',
              'A quantitative measurement expresses an observation numerically using standard SI units—for example, recording a temperature rise from 24 °C to 36 °C with a thermometer.',
            ],
          },
        ],
      },
    ],
    conceptOverview: [
      'Stages of scientific inquiry: observation, hypothesis, experimentation, and conclusion',
      'Independent, dependent, and controlled variables in fair testing',
      'Standard SI units and precision in laboratory measurements',
      'Recording data systematically in tables and spotting patterns',
    ],
  },
  'class-12::political-science::the-end-of-bipolarity': {
    classId: 'class-12',
    subjectId: 'political-science',
    chapterSlug: 'the-end-of-bipolarity',
    introSummary:
      'In NCERT Solutions for Class 12 Political Science Chapter 1, students examine the collapse of the Soviet Union, Gorbachev’s reforms, Shock Therapy in post-communist states, and India’s post-Cold War relations.',
    pages: [
      {
        exerciseTitle: 'Textbook Exercise',
        pageNumber: 1,
        questions: [
          {
            number: 1,
            question:
              'Mention any three features that distinguished the Soviet economy from that of a capitalist country like the USA.',
            solutionParagraphs: [
              '1. State Ownership: All major industries, land, and productive assets in the USSR were owned and controlled by the state rather than private owners.',
              '2. Planned Economy: Central planning decided production targets and resource allocation instead of market demand and supply.',
              '3. Minimum Welfare Guarantee: The state subsidised essential goods, healthcare, education, and employment so basic living standards were maintained without unemployment.',
            ],
          },
          {
            number: 2,
            question:
              'What were the major consequences of the disintegration of the Soviet Union for international politics?',
            solutionParagraphs: [
              '1. End of Cold War confrontation and ideological rivalry between capitalist and socialist blocs.',
              '2. Shift from a bipolar world order toward unipolar US dominance and new regional centres of power.',
              '3. Emergence of fifteen independent republics, with Russia inheriting the Soviet seat in the UN Security Council.',
            ],
          },
        ],
      },
    ],
    conceptOverview: [
      'Nature of the Soviet political and economic system',
      'Mikhail Gorbachev’s Glasnost and Perestroika reforms',
      'Disintegration of the USSR (1991) and fall of the Berlin Wall (1989)',
      'Shock Therapy in post-communist states and its social consequences',
      'India’s strategic and economic ties with Russia and post-Soviet republics',
    ],
  },
  'class-12::political-science::contemporary-centres-of-power': {
    classId: 'class-12',
    subjectId: 'political-science',
    chapterSlug: 'contemporary-centres-of-power',
    introSummary:
      'In NCERT Solutions for Class 12 Political Science Chapter 2, students examine how the European Union, ASEAN, China, Japan, and South Korea emerged as major regional power centres in a multipolar world.',
    pages: [
      {
        exerciseTitle: 'Textbook Exercise',
        pageNumber: 1,
        questions: [
          {
            number: 1,
            question:
              'What makes the European Union a highly influential regional organisation today?',
            solutionParagraphs: [
              'The EU combines economic integration (single currency Euro and massive shared GDP) with diplomatic and political institutions.',
              'Member states coordinate trade, environmental policy, and security cooperation while preserving national sovereignty in key spheres.',
            ],
          },
          {
            number: 2,
            question:
              'Explain the three pillars of the ASEAN Community established in 2003.',
            solutionParagraphs: [
              '1. ASEAN Security Community: Resolves territorial and political disputes peacefully without armed escalation.',
              '2. ASEAN Economic Community: Builds a shared production base, integrated market, and regional free trade area.',
              '3. ASEAN Socio-Cultural Community: Encourages regional identity, cultural exchange, and social cooperation across Southeast Asia.',
            ],
          },
        ],
      },
    ],
    conceptOverview: [
      'Evolution and political–economic influence of the European Union',
      'Formation of ASEAN, the ASEAN Way, and Vision 2020',
      'Rise of China through Open Door reforms and Special Economic Zones',
      'India–China diplomatic relations and emerging Asian economies',
    ],
  },
  'class-12::political-science::contemporary-south-asia': {
    classId: 'class-12',
    subjectId: 'political-science',
    chapterSlug: 'contemporary-south-asia',
    introSummary:
      'In NCERT Solutions for Class 12 Political Science Chapter 3, students study political transitions, democracy, ethnic tensions, and bilateral cooperation across India, Pakistan, Bangladesh, Nepal, Sri Lanka, and SAARC.',
    pages: [
      {
        exerciseTitle: 'Textbook Exercise',
        pageNumber: 1,
        questions: [
          {
            number: 1,
            question:
              'Identify two major factors that have contributed to Pakistan’s difficulty in sustaining stable civilian democracy.',
            solutionParagraphs: [
              '1. Recurring dominance of the military, clergy, and landowning elite in shaping domestic and security policy.',
              '2. Periodic dismissal of elected governments alongside external geopolitical security pressures.',
            ],
          },
          {
            number: 2,
            question:
              'How has SAARC contributed to regional dialogue in South Asia despite bilateral challenges?',
            solutionParagraphs: [
              'Established in 1985, SAARC created an institutional platform for economic, cultural, and technical dialogue including SAPTA and SAFTA trade initiatives.',
              'Although bilateral disputes limit full integration, regional summits encourage multilateral engagement on trade, connectivity, and disaster cooperation.',
            ],
          },
        ],
      },
    ],
    conceptOverview: [
      'Democratic transitions and challenges in Pakistan and Bangladesh',
      'Constitutional monarchy to federal republic transition in Nepal',
      'Ethnic conflict and economic resilience in Sri Lanka',
      'India’s bilateral relations with South Asian neighbours and SAARC cooperation',
    ],
  },
};

export function hasNcertSolutionsForChapter(
  classId: string,
  subjectId: string,
  chapterSlug: string
): boolean {
  const key = `${classId}::${subjectId}::${chapterSlug}`;
  return Boolean(NCERT_SOLUTIONS_MAP[key]);
}

export function getNcertChapterSolutionDoc(
  classId: string,
  subjectId: string,
  chapterSlug: string
): NcertChapterSolutionDoc | null {
  const key = `${classId}::${subjectId}::${chapterSlug}`;
  return NCERT_SOLUTIONS_MAP[key] || null;
}
