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
import { getNotesChapterPdfDoc } from '@/lib/notes-pdf-data';
import { NotesClassDirectory } from '@/components/study-resources/notes-class-directory';
import { NotesSubjectDirectory } from '@/components/study-resources/notes-subject-directory';
import { NotesChapterPdfView } from '@/components/study-resources/notes-chapter-pdf-view';
import {
  NotesLanguageGate,
  readStoredNotesLanguage,
  writeStoredNotesLanguage,
} from '@/components/study-resources/notes-language-controls';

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

function resolveChapterFromParams(
  cls: ClassId | null,
  subjId: string | null,
  rawChapter: string | null
): ChapterItem | null {
  if (!cls || !subjId || !rawChapter) return null;
  const clean = rawChapter.trim().toLowerCase();
  const chapters = getChaptersForSubject(cls, subjId);
  return (
    chapters.find(
      (c) =>
        c.slug.toLowerCase() === clean ||
        c.id.toLowerCase() === clean ||
        String(Number(c.number)) === clean ||
        c.number.toLowerCase() === clean
    ) || null
  );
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

  const [selectedChapterParam, setSelectedChapterParam] = useState<string | null>(
    () => searchParams.get('chapter')
  );

  const [languageFilter, setLanguageFilter] = useState<LanguageFilter>(() => {
    const l = searchParams.get('lang')?.toLowerCase();
    if (l === 'english' || l === 'hindi') return l;
    return null;
  });

  const buildUrl = useCallback(
    (
      cls: ClassId | null,
      subj: string | null,
      chapterSlug: string | null,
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
      if (cls && subj && chapterSlug) {
        params.set('chapter', chapterSlug);
      }
      if (highlight && !subj) {
        params.set('highlight', highlight);
      }
      if (lang) {
        params.set('lang', lang);
      }
      const query = params.toString();
      return query ? `${pathname}?${query}` : pathname;
    },
    [pathname]
  );

  const updateUrl = useCallback(
    (
      cls: ClassId | null,
      subj: string | null,
      chapterSlug: string | null,
      lang: LanguageFilter,
      highlight: string | null,
      replace = false
    ) => {
      const newUrl = buildUrl(cls, subj, chapterSlug, lang, highlight);
      if (replace) {
        window.history.replaceState(null, '', newUrl);
      } else {
        window.history.pushState(null, '', newUrl);
      }
    },
    [buildUrl]
  );

  const applySearchParams = useCallback(
    (params: URLSearchParams, syncStoredWhenMissing: boolean) => {
      const subjectFromUrl = params.get('subject');
      const normalizedSubj = subjectFromUrl?.trim().toLowerCase() || null;
      const highlightFromUrl = params.get('highlight')?.trim().toLowerCase() || null;
      const resolvedClass =
        normalizeClassId(params.get('class')) ||
        (normalizedSubj && normalizedSubj !== 'all' ? findSubjectClass(normalizedSubj) : null) ||
        (highlightFromUrl ? findSubjectClass(highlightFromUrl) : null);
      const chapterFromUrl = params.get('chapter');

      const langParam = params.get('lang')?.toLowerCase();
      let nextLang: LanguageFilter =
        langParam === 'english' || langParam === 'hindi' ? langParam : null;

      if (nextLang) {
        writeStoredNotesLanguage(nextLang);
      } else if (syncStoredWhenMissing) {
        const storedLang = readStoredNotesLanguage();
        if (storedLang) {
          nextLang = storedLang;
          const validSubjId =
            resolvedClass && normalizedSubj === 'all'
              ? 'all'
              : resolvedClass && normalizedSubj
                ? getCatalogSubjectsForClass(resolvedClass).find((s) => s.id === normalizedSubj)?.id || null
                : null;
          window.history.replaceState(
            null,
            '',
            buildUrl(resolvedClass, validSubjId, chapterFromUrl, storedLang, highlightFromUrl)
          );
        }
      }

      setSelectedClass(resolvedClass);
      setLanguageFilter(nextLang);
      setHighlightedSubject(highlightFromUrl);
      setSelectedChapterParam(chapterFromUrl);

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
    },
    [buildUrl]
  );

  useEffect(() => {
    applySearchParams(new URLSearchParams(searchParams.toString()), true);
  }, [searchParams, applySearchParams]);

  useEffect(() => {
    const handlePopState = () => {
      applySearchParams(new URLSearchParams(window.location.search), true);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [applySearchParams]);

  const handleSelectInitialLanguage = (lang: NotesLanguage) => {
    writeStoredNotesLanguage(lang);
    setLanguageFilter(lang);
    updateUrl(null, null, null, lang, null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSubject = (
    subjectId: string,
    clsId: ClassId,
    lang: NotesLanguage
  ) => {
    const isSameSubject =
      openedSubjectId === subjectId && selectedClass === clsId && !selectedChapterParam;
    writeStoredNotesLanguage(lang);
    setSelectedClass(clsId);
    setOpenedSubjectId(subjectId);
    setSelectedChapterParam(null);
    setHighlightedSubject(subjectId);
    setLanguageFilter(lang);
    updateUrl(clsId, subjectId, null, lang, null);
    if (!isSameSubject) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleLanguageChange = (nextLang: NotesLanguage) => {
    writeStoredNotesLanguage(nextLang);
    setLanguageFilter(nextLang);
    updateUrl(selectedClass, openedSubjectId, selectedChapterParam, nextLang, highlightedSubject);
  };

  const handleOpenChapter = (chapter: ChapterItem) => {
    if (!selectedClass || !openedSubjectId || openedSubjectId === 'all') return;
    setSelectedChapterParam(chapter.slug);
    updateUrl(selectedClass, openedSubjectId, chapter.slug, languageFilter, null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToSubjectChapters = () => {
    setSelectedChapterParam(null);
    updateUrl(selectedClass, openedSubjectId, null, languageFilter, null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetFilters = () => {
    setSelectedClass(null);
    setOpenedSubjectId(null);
    setSelectedChapterParam(null);
    setHighlightedSubject(null);
    updateUrl(null, null, null, languageFilter, null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetToClass = () => {
    setOpenedSubjectId(null);
    setSelectedChapterParam(null);
    updateUrl(selectedClass, null, null, languageFilter, highlightedSubject);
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

  const activeChapterObj = resolveChapterFromParams(
    currentClass?.id || null,
    currentSubject?.id || null,
    selectedChapterParam
  );

  const activeNotesPdfDoc =
    currentClass && currentSubject && activeChapterObj
      ? getNotesChapterPdfDoc(currentClass.id, currentSubject.id, activeChapterObj.slug)
      : null;

  // Step 3: Chapter PDF Notes Page (Mirrors NCERT Solutions Step 3)
  if (currentClass && currentSubject && activeChapterObj && activeNotesPdfDoc) {
    return (
      <NotesChapterPdfView
        key={`${currentClass.id}-${currentSubject.id}-${activeChapterObj.slug}-${activeChapterLanguage}`}
        classItem={currentClass}
        subject={currentSubject}
        chapter={activeChapterObj}
        notesDoc={activeNotesPdfDoc}
        initialLanguage={activeChapterLanguage}
        onLanguageChange={handleLanguageChange}
        onBackToAllNotes={handleResetFilters}
        onBackToClass={handleResetToClass}
        onBackToSubjectChapters={handleBackToSubjectChapters}
      />
    );
  }

  // First Step: Global Notes Language Selection (English / हिन्दी)
  if (!currentClass && !currentSubject && !languageFilter) {
    return (
      <NotesLanguageGate
        selectedLanguage={languageFilter}
        onSelectLanguage={handleSelectInitialLanguage}
      />
    );
  }

  // Step 1: Class 9–12 Subject Directory Page
  if (!currentClass || !currentSubject) {
    return (
      <NotesClassDirectory
        selectedClassId={currentClass?.id || null}
        activeLanguage={activeChapterLanguage}
        onLanguageChange={handleLanguageChange}
        onSelectSubject={(subjectId, clsId) =>
          handleOpenSubject(subjectId, clsId, activeChapterLanguage)
        }
        onResetClassFilter={handleResetFilters}
      />
    );
  }

  // Step 2: Subject Chapter Name Directory Page
  return (
    <NotesSubjectDirectory
      classItem={currentClass}
      subject={currentSubject}
      chapters={currentChapters}
      activeLanguage={activeChapterLanguage}
      onLanguageChange={handleLanguageChange}
      onSelectChapter={handleOpenChapter}
      onBackToAllNotes={handleResetFilters}
      onBackToClass={handleResetToClass}
    />
  );
}
