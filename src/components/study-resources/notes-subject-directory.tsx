'use client';

import React from 'react';
import type {
  ClassItem,
  SubjectItem,
  ChapterItem,
} from '@/lib/study-resources-data';
import { hasNotesPdfForChapter } from '@/lib/notes-pdf-data';
import { EditorialSubjectDirectory } from '@/components/study-resources/editorial-subject-directory';

type NotesLanguage = 'english' | 'hindi';

export function NotesSubjectDirectory({
  classItem,
  subject,
  chapters,
  activeLanguage,
  onLanguageChange,
  onSelectChapter,
  onBackToAllNotes,
  onBackToClass,
}: {
  classItem: ClassItem;
  subject: SubjectItem;
  chapters: ChapterItem[];
  activeLanguage: NotesLanguage;
  onLanguageChange: (lang: NotesLanguage) => void;
  onSelectChapter: (chapter: ChapterItem) => void;
  onBackToAllNotes: () => void;
  onBackToClass: () => void;
}) {
  return (
    <EditorialSubjectDirectory
      variant="notes"
      classItem={classItem}
      subject={subject}
      chapters={chapters}
      activeLanguage={activeLanguage}
      onLanguageChange={onLanguageChange}
      isChapterEnabled={(chapter) =>
        hasNotesPdfForChapter(classItem.id, subject.id, chapter.slug)
      }
      onSelectChapter={onSelectChapter}
      onBackToRoot={onBackToAllNotes}
      onBackToClass={onBackToClass}
    />
  );
}
