'use client';

import React from 'react';
import type {
  ClassItem,
  SubjectItem,
  ChapterItem,
} from '@/lib/study-resources-data';
import { EditorialSubjectDirectory } from '@/components/study-resources/editorial-subject-directory';

type NotesLanguage = 'english' | 'hindi';

export function NotesSubjectDirectory({
  classItem,
  subject,
  chapters,
  activeLanguage,
  onBackToAllNotes,
  onBackToClass,
}: {
  classItem: ClassItem;
  subject: SubjectItem;
  chapters: ChapterItem[];
  activeLanguage: NotesLanguage;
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
      isChapterEnabled={(chapter) => chapter.hasNotes !== false && subject.hasNotes !== false}
      getChapterHref={(chapter) =>
        `/study-resources/${classItem.id}/${subject.id}/${chapter.slug}?lang=${activeLanguage}`
      }
      onBackToRoot={onBackToAllNotes}
      onBackToClass={onBackToClass}
    />
  );
}
