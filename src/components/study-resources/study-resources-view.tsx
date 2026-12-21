'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, usePathname } from 'next/navigation';
import {
  type ClassId,
  type ChapterItem,
  CLASSES,
  getSubjectsForClass,
  getCatalogSubjectsForClass,
  getChaptersForSubject,
  normalizeClassId,
} from '@/lib/study-resources-data';
import { NotesClassDirectory } from '@/components/study-resources/notes-class-directory';
import { NotesSubjectDirectory } from '@/components/study-resources/notes-subject-directory';

type NotesLanguage = 'english' | 'hindi';
type LanguageFilter = NotesLanguage | null;

function findSubjectClass(subjectId: string): ClassId | null {
  const normalized = subjectId.trim().toLowerCase();
  for (const cls of CLASSES) {
    if (getSubjectsForClass(cls.id).some((s) => s.id === normalized)) {
      return cls.id;
    }
  }
  for (const cls of CLASSES) {
    if (getCatalogSubjectsForClass(cls.id).some((s) => s.id === normalized)) {
      return cls.id;
    }
  }
  return null;
}

export function StudyResourcesView() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [selectedClass, setSelectedClass] = useState<ClassId | null>(() => {
    const fromClass = normalizeClassId(searchParams.get('class'));
    if (fromClass) return fromClass;
    const subjParam = searchParams.get('subject') || searchParams.get('highlight');
    return subjParam ? findSubjectClass(subjParam) : null;
  });

  const [highlightedSubject, setHighlightedSubject] = useState<string | null>(() => {
    const h = searchParams.get('highlight');
    return h ? h.trim().toLowerCase() : null;
  });

  const [openedSubjectId, setOpenedSubjectId] = useState<string | null>(() => {
    const subjectFromUrl = searchParams.get('subject');
    if (!subjectFromUrl) return null;
    const normalizedSubj = subjectFromUrl.trim().toLowerCase();
    const fromClass =
      normalizeClassId(searchParams.get('class')) ||
      (normalizedSubj !== 'all' ? findSubjectClass(normalizedSubj) : null);
    if (!fromClass) return null;
    if (normalizedSubj === 'all') return 'all';
    const validSubj = getCatalogSubjectsForClass(fromClass).find(
      (s) => s.id === normalizedSubj
    );
    return validSubj ? validSubj.id : null;
  });

  const [languageFilter, setLanguageFilter] = useState<LanguageFilter>(() => {
    const l = searchParams.get('lang')?.toLowerCase();
    if (l === 'english' || l === 'hindi') return l;
    return null;
  });

  useEffect(() => {
    const subjectFromUrl = searchParams.get('subject');
    const normalizedSubj = subjectFromUrl?.trim().toLowerCase() || null;
    const highlightFromUrl = searchParams.get('highlight')?.trim().toLowerCase() || null;
    const resolvedClass =
      normalizeClassId(searchParams.get('class')) ||
      (normalizedSubj && normalizedSubj !== 'all' ? findSubjectClass(normalizedSubj) : null) ||
      (highlightFromUrl ? findSubjectClass(highlightFromUrl) : null);

    const langParam = searchParams.get('lang')?.toLowerCase();
    const nextLang: LanguageFilter =
      langParam === 'english' || langParam === 'hindi' ? langParam : null;

    setSelectedClass(resolvedClass);
    setLanguageFilter(nextLang);
    setHighlightedSubject(highlightFromUrl);

    if (resolvedClass && normalizedSubj === 'all') {
      setOpenedSubjectId('all');
    } else if (resolvedClass && normalizedSubj) {
      const validSubj = getCatalogSubjectsForClass(resolvedClass).find(
        (s) => s.id === normalizedSubj
      );
      setOpenedSubjectId(validSubj ? validSubj.id : null);
    } else {
      setOpenedSubjectId(null);
    }
  }, [searchParams]);

  const updateUrl = useCallback(
    (
      cls: ClassId | null,
      subj: string | null,
      lang: LanguageFilter,
      highlight: string | null
    ) => {
      const params = new URLSearchParams();
      if (cls) {
        params.set('class', cls.replace('class-', ''));
      }
      if (subj) {
        params.set('subject', subj);
      }
      if (highlight && !subj) {
        params.set('highlight', highlight);
      }
      if (lang) {
        params.set('lang', lang);
      }
      const query = params.toString();
      const newUrl = query ? `${pathname}?${query}` : pathname;
      window.history.pushState(null, '', newUrl);
    },
    [pathname]
  );

  const handleOpenSubject = (
    subjectId: string,
    clsId: ClassId,
    lang: NotesLanguage
  ) => {
    const isSameSubject = openedSubjectId === subjectId && selectedClass === clsId;
    setSelectedClass(clsId);
    setOpenedSubjectId(subjectId);
    setHighlightedSubject(subjectId);
    setLanguageFilter(lang);
    updateUrl(clsId, subjectId, lang, null);
    if (!isSameSubject) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleResetFilters = () => {
    setSelectedClass(null);
    setOpenedSubjectId(null);
    setHighlightedSubject(null);
    setLanguageFilter(null);
    updateUrl(null, null, null, null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetToClass = () => {
    setOpenedSubjectId(null);
    updateUrl(selectedClass, null, languageFilter, highlightedSubject);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentClass = selectedClass
    ? CLASSES.find((c) => c.id === selectedClass) || null
    : null;
  const catalogSubjectsForActiveClass = selectedClass
    ? getCatalogSubjectsForClass(selectedClass)
    : [];
  const currentSubject =
    selectedClass && openedSubjectId && openedSubjectId !== 'all'
      ? catalogSubjectsForActiveClass.find((s) => s.id === openedSubjectId) || null
      : null;
  const activeChapterLanguage: NotesLanguage =
    languageFilter === 'hindi' ? 'hindi' : 'english';
  const currentChapters: ChapterItem[] =
    currentClass && currentSubject
      ? getChaptersForSubject(currentClass.id, currentSubject.id)
      : [];

  if (!currentClass || !currentSubject) {
    return (
      <NotesClassDirectory
        selectedClassId={currentClass?.id || null}
        onSelectSubject={(subjectId, clsId) =>
          handleOpenSubject(subjectId, clsId, activeChapterLanguage)
        }
        onResetClassFilter={handleResetFilters}
      />
    );
  }

  return (
    <NotesSubjectDirectory
      classItem={currentClass}
      subject={currentSubject}
      chapters={currentChapters}
      activeLanguage={activeChapterLanguage}
      onBackToAllNotes={handleResetFilters}
      onBackToClass={handleResetToClass}
    />
  );
}
