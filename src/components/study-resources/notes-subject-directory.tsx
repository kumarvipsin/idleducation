'use client';

import React from 'react';
import type {
  ClassItem,
  SubjectItem,
  ChapterItem,
} from '@/lib/study-resources-data';
import { hasNotesPdfForChapter } from '@/lib/notes-pdf-data';
import { EditorialSubjectDirectory } from '@/components/study-resources/editorial-subject-directory';
import {
  NotesChangeLanguageButton,
  NotesHindiFallbackNotice,
  type NotesLanguage,
} from '@/components/study-resources/notes-language-controls';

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
      breadcrumbRightAction={
        <NotesChangeLanguageButton
          language={activeLanguage}
          onChange={onLanguageChange}
        />
      }
      topNotice={
        activeLanguage === 'hindi' ? (
          <NotesHindiFallbackNotice
            message="Hindi chapter titles are not yet available. Your Hindi selection will automatically open Hindi notes wherever available."
            className="mb-4"
          />
        ) : undefined
      }
      isChapterEnabled={(chapter) =>
        hasNotesPdfForChapter(classItem.id, subject.id, chapter.slug)
      }
      onSelectChapter={onSelectChapter}
      onBackToRoot={onBackToAllNotes}
      onBackToClass={onBackToClass}
    />
  );
}
