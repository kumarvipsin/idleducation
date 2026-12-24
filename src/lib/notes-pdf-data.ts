import type { PdfDocPage } from '@/components/study-resources/editorial-pdf-document-viewer';
import type { ClassId } from '@/lib/study-resources-data';

export interface NotesChapterPdfDoc {
  classId: ClassId;
  subjectId: string;
  chapterSlug: string;
  introSummary: string;
  conceptOverview: string[];
  pagesEn: PdfDocPage[];
  pagesHi?: PdfDocPage[];
}

const NOTES_PDF_DOCS_MAP: Record<string, NotesChapterPdfDoc> = {
  'class-9::maths::orienting-yourself-the-use-of-coordinates': {
    classId: 'class-9',
    subjectId: 'maths',
    chapterSlug: 'orienting-yourself-the-use-of-coordinates',
    introSummary:
      'In CBSE Notes for Class 9 Maths Chapter 1, students learn how two perpendicular reference axes—the x-axis and y-axis—help locate any point precisely on a flat plane using ordered pairs, abscissa, ordinate, and quadrants.',
    conceptOverview: [
      'Need for two independent perpendicular reference lines to specify positions on a plane',
      'Cartesian coordinate plane: x-axis (XOX′), y-axis (YOY′), and Origin O(0, 0)',
      'Ordered pair notation (x, y): Abscissa (x-coordinate) and Ordinate (y-coordinate)',
      'Sign convention across all four quadrants (I, II, III, IV)',
      'Finding perpendicular distances from both axes and identifying points on axes',
    ],
    pagesEn: [
      {
        title: 'Key Concepts & Cartesian Plane (Sample Notes)',
        pageNumber: 1,
        noteBlocks: [
          {
            heading: '1. Why Do We Need Coordinates?',
            paragraphs: [
              'A single measurement cannot uniquely locate a point on a flat surface such as a desk, map, or classroom grid. Two independent perpendicular measurements from fixed reference edges uniquely fix any position as an ordered pair (x, y).',
            ],
            bullets: [
              'Example: A study lamp placed 25 cm from the left edge and 35 cm from the front edge of a table is located at (25, 35).',
              'The order of numbers matters: (25, 35) and (35, 25) represent two different positions on the plane.',
            ],
          },
          {
            heading: '2. Axes, Origin & Ordered Pairs',
            bullets: [
              'x-axis (XOX′): The horizontal number line dividing the plane vertically.',
              'y-axis (YOY′): The vertical number line dividing the plane horizontally.',
              'Origin O(0, 0): The point where the x-axis and y-axis intersect at 90 degrees.',
              'Abscissa: The x-coordinate (signed distance from the y-axis).',
              'Ordinate: The y-coordinate (signed distance from the x-axis).',
            ],
          },
          {
            heading: '3. Sign Convention of the Four Quadrants',
            bullets: [
              'Quadrant I (+, +): Both x and y are positive — e.g., A(4, 3).',
              'Quadrant II (−, +): x is negative, y is positive — e.g., B(−2, 5).',
              'Quadrant III (−, −): Both x and y are negative — e.g., C(−3, −4).',
              'Quadrant IV (+, −): x is positive, y is negative — e.g., D(5, −1).',
              'Any point on the x-axis has form (x, 0); any point on the y-axis has form (0, y).',
            ],
          },
        ],
      },
      {
        title: 'Worked Examples, Quick Recap & Practice',
        pageNumber: 2,
        noteBlocks: [
          {
            heading: '4. Worked Sample Examples',
            bullets: [
              'Distance from axes: For P(−7, 2), abscissa = −7, ordinate = 2. Distance from y-axis = |−7| = 7 units; distance from x-axis = |2| = 2 units.',
              'Identifying an axis point: For E(0, −6), x = 0, so point E lies on the negative y-axis (not inside any quadrant).',
              'Completing a square: Given P(2, 1) and Q(6, 1) with side length 4 units, the upper vertices directly above P and Q are S(2, 5) and R(6, 5).',
            ],
          },
          {
            heading: '5. Quick Recap (Revision Sheet)',
            bullets: [
              'Ordered pair = (abscissa, ordinate) = (x, y).',
              'Origin coordinates are always O(0, 0).',
              'Quadrant signs anti-clockwise: I (+, +), II (−, +), III (−, −), IV (+, −).',
              'Distance from the y-axis = |x|; distance from the x-axis = |y|.',
              'Points (a, 0) lie on the x-axis; points (0, b) lie on the y-axis.',
            ],
          },
          {
            heading: '6. Practice Questions (Self-Check)',
            bullets: [
              'In which quadrant do the points (3, −5), (−4, −2), and (−1, 6) lie?',
              'Write the coordinates of a point lying on the x-axis at a distance of 5 units to the left of the Origin.',
              'Find the perpendicular distance of M(−3, −8) from the x-axis and from the y-axis.',
            ],
          },
        ],
      },
    ],
    pagesHi: [
      {
        title: 'मुख्य अवधारणाएँ एवं कार्तीय तल (सैंपल नोट्स)',
        pageNumber: 1,
        noteBlocks: [
          {
            heading: '1. निर्देशांकों की आवश्यकता क्यों है?',
            paragraphs: [
              'किसी समतल सतह (जैसे मेज़, मानचित्र या कक्षा के ग्रिड) पर किसी बिंदु की सटीक स्थिति बताने के लिए केवल एक माप पर्याप्त नहीं होती। दो परस्पर लंबवत संदर्भ रेखाओं से दूरी लेकर बिंदु को क्रमित युग्म (x, y) के रूप में दर्शाया जाता है।',
            ],
            bullets: [
              'उदाहरण: बाएँ किनारे से 25 सेमी और सामने के किनारे से 35 सेमी दूर रखे लैंप की स्थिति (25, 35) होगी।',
              'संख्याओं का क्रम महत्वपूर्ण है: (25, 35) और (35, 25) अलग-अलग स्थितियाँ हैं।',
            ],
          },
          {
            heading: '2. अक्ष, मूल बिंदु एवं क्रमित युग्म',
            bullets: [
              'x-अक्ष (XOX′): क्षैतिज संख्या रेखा।',
              'y-अक्ष (YOY′): ऊर्ध्वाधर संख्या रेखा।',
              'मूल बिंदु O(0, 0): जहाँ x-अक्ष और y-अक्ष 90° पर प्रतिच्छेद करते हैं।',
              'भुज (Abscissa): x-निर्देशांक (y-अक्ष से दूरी)।',
              'कोटि (Ordinate): y-निर्देशांक (x-अक्ष से दूरी)।',
            ],
          },
          {
            heading: '3. चारों चतुर्थांशों के चिन्ह नियम',
            bullets: [
              'प्रथम चतुर्थांश (+, +): x और y दोनों धनात्मक — उदा. A(4, 3)।',
              'द्वितीय चतुर्थांश (−, +): x ऋणात्मक, y धनात्मक — उदा. B(−2, 5)।',
              'तृतीय चतुर्थांश (−, −): x और y दोनों ऋणात्मक — उदा. C(−3, −4)।',
              'चतुर्थ चतुर्थांश (+, −): x धनात्मक, y ऋणात्मक — उदा. D(5, −1)।',
              'x-अक्ष पर बिंदु (x, 0) और y-अक्ष पर बिंदु (0, y) के रूप में होते हैं।',
            ],
          },
        ],
      },
      {
        title: 'हल किए गए उदाहरण एवं झटपट दोहराव',
        pageNumber: 2,
        noteBlocks: [
          {
            heading: '4. सैंपल उदाहरण',
            bullets: [
              'अक्षों से दूरी: P(−7, 2) में भुज = −7 तथा कोटि = 2। y-अक्ष से दूरी = |−7| = 7 मात्रक और x-अक्ष से दूरी = |2| = 2 मात्रक।',
              'अक्ष पर बिंदु: E(0, −6) में x = 0 है, इसलिए बिंदु E ऋणात्मक y-अक्ष पर स्थित है।',
            ],
          },
          {
            heading: '5. त्वरित दोहराव (Quick Recap)',
            bullets: [
              'क्रमित युग्म = (भुज, कोटि) = (x, y)।',
              'मूल बिंदु के निर्देशांक सदैव O(0, 0) होते हैं।',
              'y-अक्ष से दूरी = |x| तथा x-अक्ष से दूरी = |y|।',
            ],
          },
          {
            heading: '6. अभ्यास प्रश्न',
            bullets: [
              'बिंदु (3, −5), (−4, −2) तथा (−1, 6) किस चतुर्थांश में स्थित हैं?',
              'मूल बिंदु के बाईं ओर x-अक्ष पर 5 मात्रक दूरी पर स्थित बिंदु के निर्देशांक लिखिए।',
            ],
          },
        ],
      },
    ],
  },
  'class-12::political-science::the-end-of-bipolarity': {
    classId: 'class-12',
    subjectId: 'political-science',
    chapterSlug: 'the-end-of-bipolarity',
    introSummary:
      'In CBSE Notes for Class 12 Political Science Chapter 1, students revise the Soviet system, Gorbachev’s Perestroika and Glasnost reforms, the 1991 disintegration of the USSR, Shock Therapy, and India–Russia strategic ties.',
    conceptOverview: [
      'Features and weaknesses of the Soviet political and economic system',
      'Mikhail Gorbachev’s Glasnost and Perestroika reforms',
      'Fall of the Berlin Wall (1989) and disintegration of the USSR (1991)',
      'Shock Therapy under the World Bank–IMF model and its consequences',
      'India–Russia Strategic Partnership (2001) across defence, energy and space',
    ],
    pagesEn: [
      {
        title: 'Chapter Overview & Key Concepts (Sample Notes)',
        pageNumber: 1,
        noteBlocks: [
          {
            heading: 'Key Chapter Terms',
            paragraphs: [
              'Berlin Wall, Warsaw Pact, Perestroika, Glasnost, Shock Therapy, CIS, Bipolarity.',
            ],
          },
          {
            heading: 'Concept Map Summary',
            bullets: [
              '1. The Soviet system: Socialism, one-party rule, and a planned economy.',
              '2. Weaknesses: Stagnant economy, arms race, Afghanistan.',
              '3. Gorbachev’s reforms: Perestroika and Glasnost.',
              '4. Disintegration: The 1991 coup, Yeltsin and the CIS.',
              '5. Shock therapy: A sudden leap to capitalism, and its cost.',
              '6. India–Russia ties: Strategic partnership and its benefits.',
            ],
          },
        ],
      },
      {
        title: 'Quick Recap & Practice Questions',
        pageNumber: 2,
        noteBlocks: [
          {
            heading: 'Quick Recap (Exam Night Revision)',
            bullets: [
              'The Berlin Wall was built in 1961 and fell on 9 November 1989: the symbol of the end of bipolarity.',
              'Soviet system = socialism + one-party rule + a planned economy; the bloc was bound by the Warsaw Pact.',
              'Three causes of disintegration: economic stagnation, the arms race and Afghanistan, Gorbachev’s reforms and nationalism.',
              'Perestroika = restructuring, Glasnost = openness.',
              'December 1991: the CIS was formed, Russia got the USSR’s seat; Gorbachev resigned on 25 December.',
              'Shock therapy was the World Bank–IMF model; it wrecked the economy.',
              'India–Russia Strategic Partnership, 2001: defence, energy, space and diplomatic support.',
            ],
          },
          {
            heading: 'Important Practice Questions',
            subheading: '1 Mark & Short Answer Revision',
            bullets: [
              'When was the Berlin Wall built and when was it pulled down?',
              'After which revolution was the Soviet Union formed?',
              'Write the meaning of Perestroika and Glasnost.',
              'Explain the three main reasons for the disintegration of the Soviet Union.',
              'What was shock therapy, and what were its consequences?',
              'Explain the India–Russia relationship with examples from four areas.',
            ],
          },
        ],
      },
    ],
    pagesHi: [
      {
        title: 'अध्याय अवलोकन एवं झटपट दोहराव (सैंपल नोट्स)',
        pageNumber: 1,
        noteBlocks: [
          {
            heading: 'मुख्य बिंदु (Quick Recap)',
            bullets: [
              'बर्लिन की दीवार 1961 में बनी और 9 नवम्बर 1989 को गिरी: दो ध्रुवीयता के अंत का प्रतीक।',
              'सोवियत प्रणाली = समाजवाद + एकदलीय शासन + नियोजित अर्थव्यवस्था; खेमा वारसा संधि से बँधा था।',
              'विघटन के तीन कारण: आर्थिक ठहराव, हथियारों की होड़ व अफ़ग़ानिस्तान, गोर्बाचेव के सुधार और राष्ट्रवाद।',
              'पेरेस्त्रोइका = पुनर्गठन, ग्लासनोस्त = खुलापन।',
              'दिसम्बर 1991: CIS बना, रूस को UN में USSR की सीट; 25 दिसम्बर को गोर्बाचेव का इस्तीफ़ा।',
              'शॉक थेरेपी विश्व बैंक और IMF का मॉडल था; इसने अर्थव्यवस्था को तबाह कर दिया।',
              'भारत–रूस सामरिक साझेदारी 2001: रक्षा, ऊर्जा, अंतरिक्ष और कूटनीतिक समर्थन।',
            ],
          },
          {
            heading: 'महत्वपूर्ण अभ्यास प्रश्न',
            bullets: [
              'बर्लिन की दीवार कब बनी और कब गिराई गई?',
              'सोवियत संघ की स्थापना किस क्रांति के बाद हुई?',
              'वारसा संधि क्या थी?',
              'पेरेस्त्रोइका और ग्लासनोस्त का अर्थ लिखिए।',
            ],
          },
        ],
      },
    ],
  },
};

export function hasNotesPdfForChapter(
  classId: string,
  subjectId: string,
  chapterSlug: string
): boolean {
  const key = `${classId}::${subjectId}::${chapterSlug}`;
  return Boolean(NOTES_PDF_DOCS_MAP[key]);
}

export function getNotesChapterPdfDoc(
  classId: string,
  subjectId: string,
  chapterSlug: string
): NotesChapterPdfDoc | null {
  const key = `${classId}::${subjectId}::${chapterSlug}`;
  return NOTES_PDF_DOCS_MAP[key] || null;
}
