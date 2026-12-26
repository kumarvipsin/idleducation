'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Download } from 'lucide-react';
import {
  getPublishedPyqIndex,
  getPublishedPyqPaperById,
  getPublishedPyqPapers,
  getSignedUrlForPdf,
} from '@/app/actions';
import type { PyqIndexClassGroup } from '@/app/actions/types';
import { SAMPLE_PYQ_DOCUMENTS } from '@/lib/pyq-sample-data';
import {
  buildPyqClassGroups,
  groupPapersByCategory,
  normalizePyqDocuments,
  normalizePyqPaperRecord,
  normalizePyqPaperRecords,
  slugifyPyqToken,
  type NormalizedPyqPaper,
} from '@/lib/pyq-data';
import {
  EDITORIAL_HEADING_CLASS,
  EDITORIAL_LINK_ACCENT_CLASS,
  EDITORIAL_PARAGRAPH_CLASS,
  EditorialDirectoryShell,
  TealEditorialGraphicBanner,
  type EditorialJumpLink,
} from '@/components/study-resources/editorial-directory-chrome';
import {
  NotesChangeLanguageButton,
  NotesHindiFallbackNotice,
  NotesLanguageGate,
  readStoredNotesLanguage,
  writeStoredNotesLanguage,
  type NotesLanguage,
} from '@/components/study-resources/notes-language-controls';
import { PdfCanvasViewer } from '@/components/study-resources/pdf-canvas-viewer';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const IMPORTANCE_POINTS = [
  'Previous Year Question Papers reveal exact CBSE exam patterns, section weightage, and recurring high-value topics.',
  'Practising full papers under a 3-hour timer improves writing speed, question selection, and time management.',
  'Comparing multiple sets (Set 1, Set 2, Set 3) helps students prepare for varied question framing inside the exam hall.',
  'Solving English and Hindi medium board papers builds confidence with official terminology and structured answers.',
  'Combining PYQs with NCERT Solutions and chapter-wise Notes creates a complete, stress-free revision plan.',
] as const;

const PYQ_FETCH_TIMEOUT_MS = 10000;
const CLIENT_INDEX_CACHE_TTL_MS = 60 * 1000;

export interface PyqIndexPayload {
  success: boolean;
  source: 'pyqPapers' | 'legacy' | 'empty';
  classGroups: PyqIndexClassGroup[];
  totalPublished: number;
  message?: string;
}

let cachedClientIndex: { expiresAt: number; payload: PyqIndexPayload } | null = null;
let inflightIndexPromise: Promise<PyqIndexPayload> | null = null;

function withTimeout<T>(promise: Promise<T>, ms: number, timeoutMessage: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error(timeoutMessage)), ms);
    promise
      .then((value) => {
        window.clearTimeout(timer);
        resolve(value);
      })
      .catch((err) => {
        window.clearTimeout(timer);
        reject(err);
      });
  });
}

function fetchPyqIndexDeduped(forceRefresh = false): Promise<PyqIndexPayload> {
  const now = Date.now();
  if (!forceRefresh && cachedClientIndex && cachedClientIndex.expiresAt > now) {
    return Promise.resolve(cachedClientIndex.payload);
  }
  if (!forceRefresh && inflightIndexPromise) {
    return inflightIndexPromise;
  }
  const req = withTimeout(
    getPublishedPyqIndex(),
    PYQ_FETCH_TIMEOUT_MS,
    'Request timed out while loading question papers.'
  )
    .then((result) => {
      if (result.success) {
        cachedClientIndex = { expiresAt: Date.now() + CLIENT_INDEX_CACHE_TTL_MS, payload: result };
      }
      return result;
    })
    .finally(() => {
      inflightIndexPromise = null;
    });
  inflightIndexPromise = req;
  return req;
}

export function PyqDirectoryView({
  initialIndex = null,
}: {
  initialIndex?: PyqIndexPayload | null;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const samplePapers = useMemo(() => normalizePyqDocuments(SAMPLE_PYQ_DOCUMENTS), []);
  const sampleClassGroups = useMemo(
    () =>
      buildPyqClassGroups(samplePapers).map((g) => ({
        ...g,
        subjects: g.subjects.map((s) => ({
          ...s,
          languages: Array.from(
            new Set(
              samplePapers
                .filter((p) => p.classSlug === g.classSlug && p.subjectSlug === s.subjectSlug)
                .map((p) => p.language)
            )
          ),
        })),
      })),
    [samplePapers]
  );

  // Seed client state directly from SSR initialIndex (or fresh cache) so client-side navigation never stalls
  const seedPayload = initialIndex && initialIndex.success ? initialIndex : null;
  const seedHasLiveData = Boolean(
    seedPayload && seedPayload.classGroups.length > 0 && seedPayload.source !== 'empty'
  );
  const seedFailed = Boolean(initialIndex && !initialIndex.success);

  const [classGroups, setClassGroups] = useState<PyqIndexClassGroup[]>(() => {
    if (seedHasLiveData && seedPayload) return seedPayload.classGroups;
    if (seedPayload && seedPayload.source === 'empty') return sampleClassGroups;
    return [];
  });
  const [subjectPapers, setSubjectPapers] = useState<NormalizedPyqPaper[]>(() => {
    if (!seedPayload || seedHasLiveData) return [];
    const rawClass = searchParams.get('class');
    const rawSubj = searchParams.get('subject');
    if (!rawClass || !rawSubj) return [];
    const clsSlug = slugifyPyqToken(`class-${rawClass.replace(/^class-/i, '')}`);
    const subjSlug = slugifyPyqToken(rawSubj);
    const initLang: NotesLanguage =
      searchParams.get('lang')?.toLowerCase() === 'hindi' ? 'hindi' : 'english';
    return samplePapers.filter(
      (p) =>
        p.classSlug === clsSlug &&
        p.subjectSlug === subjSlug &&
        (p.language === initLang || p.language === 'bilingual')
    );
  });
  const [activePaper, setActivePaper] = useState<NormalizedPyqPaper | null>(null);
  const [loadingIndex, setLoadingIndex] = useState<boolean>(() => !initialIndex);
  const [loadingSubject, setLoadingSubject] = useState(false);
  const [loadingPaper, setLoadingPaper] = useState(false);
  const [usingSampleData, setUsingSampleData] = useState<boolean>(
    () => Boolean(seedPayload && !seedHasLiveData)
  );
  const [dataSource, setDataSource] = useState<'pyqPapers' | 'legacy' | 'sample'>(() =>
    seedHasLiveData && seedPayload && seedPayload.source !== 'empty'
      ? seedPayload.source
      : 'sample'
  );
  const [indexError, setIndexError] = useState<string | null>(() =>
    seedFailed ? initialIndex?.message || 'Unable to load Previous Year Papers right now.' : null
  );
  const [fetchError, setFetchError] = useState<string | null>(null);

  const indexReqIdRef = useRef(0);
  const subjectReqIdRef = useRef(0);
  const paperReqIdRef = useRef(0);
  const hasRestoredStoredLangRef = useRef(false);

  const [selectedClassSlug, setSelectedClassSlug] = useState<string | null>(() =>
    searchParams.get('class') ? slugifyPyqToken(`class-${searchParams.get('class')?.replace(/^class-/i, '')}`) : null
  );
  const [selectedSubjectSlug, setSelectedSubjectSlug] = useState<string | null>(() =>
    searchParams.get('subject') ? slugifyPyqToken(searchParams.get('subject') || '') : null
  );
  const [selectedPaperId, setSelectedPaperId] = useState<string | null>(() =>
    searchParams.get('paper') || null
  );
  const [selectedYear, setSelectedYear] = useState<number | null>(() => {
    const raw = Number(searchParams.get('year'));
    return Number.isFinite(raw) && raw > 0 ? raw : null;
  });

  // Global language state shared with Notes & NCERT Solutions (localStorage + ?lang=)
  const [selectedLanguage, setSelectedLanguage] = useState<NotesLanguage | null>(() => {
    const l = searchParams.get('lang')?.toLowerCase();
    if (l === 'english' || l === 'hindi') return l;
    return null;
  });

  // Step 3 resolved PDF URL + per-paper direct download state
  const [resolvedPdfUrl, setResolvedPdfUrl] = useState<string>('');
  const [resolvingPdf, setResolvingPdf] = useState<boolean>(false);
  const [downloadingPaperId, setDownloadingPaperId] = useState<string | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);

  // On mobile (< 768px), dock floating WhatsApp and AI widgets beside the footer Follow IDL row
  // so they never overlap PYQ headings, year tabs, paper rows, PDF controls, or FAQs.
  const syncFloatingWidgets = useCallback(() => {
    if (typeof window === 'undefined') return;
    const waBtn = document.getElementById('whatsapp-floating-btn');
    const aiBtn = document.getElementById('idl-ai-floating-btn');
    const resetInline = (el: HTMLElement | null) => {
      if (!el) return;
      el.style.removeProperty('position');
      el.style.removeProperty('top');
      el.style.removeProperty('right');
      el.style.removeProperty('bottom');
    };

    if (window.innerWidth >= 768) {
      resetInline(waBtn);
      resetInline(aiBtn);
      return;
    }

    const footerEl = document.querySelector('footer');
    const socialAnchor = footerEl?.querySelector(
      '[data-footer-social-slot]'
    ) as HTMLElement | null;
    const anchorEl = socialAnchor || footerEl;
    if (!anchorEl) return;

    const r = anchorEl.getBoundingClientRect();
    const targetTop = Math.round(
      window.scrollY + r.bottom - (socialAnchor ? 48 : 88)
    );

    if (waBtn) {
      waBtn.style.position = 'absolute';
      waBtn.style.top = `${targetTop}px`;
      waBtn.style.right = '16px';
      waBtn.style.bottom = 'auto';
    }
    if (aiBtn) {
      aiBtn.style.position = 'absolute';
      aiBtn.style.top = `${targetTop + 10}px`;
      aiBtn.style.right = '74px';
      aiBtn.style.bottom = 'auto';
    }
  }, []);

  useEffect(() => {
    syncFloatingWidgets();
    const rafId = window.requestAnimationFrame(syncFloatingWidgets);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(syncFloatingWidgets)
        : null;
    const footerEl = document.querySelector('footer');
    if (resizeObserver && rootRef.current) resizeObserver.observe(rootRef.current);
    if (resizeObserver && footerEl) resizeObserver.observe(footerEl);

    const mutationObserver = new MutationObserver(syncFloatingWidgets);
    mutationObserver.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('resize', syncFloatingWidgets);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      mutationObserver?.disconnect();
      window.removeEventListener('resize', syncFloatingWidgets);
      [
        document.getElementById('whatsapp-floating-btn'),
        document.getElementById('idl-ai-floating-btn'),
      ].forEach((el) => {
        if (!el) return;
        el.style.removeProperty('position');
        el.style.removeProperty('top');
        el.style.removeProperty('right');
        el.style.removeProperty('bottom');
      });
    };
  }, [syncFloatingWidgets]);

  const applyIndexPayload = useCallback(
    (result: PyqIndexPayload) => {
      if (!result.success) {
        setIndexError(result.message || 'Unable to load Previous Year Papers right now.');
        setClassGroups([]);
        setUsingSampleData(false);
        return;
      }
      setIndexError(null);
      if (result.classGroups.length > 0 && result.source !== 'empty') {
        setDataSource(result.source);
        setUsingSampleData(false);
        setClassGroups(result.classGroups);
      } else {
        setDataSource('sample');
        setUsingSampleData(true);
        setClassGroups(sampleClassGroups);
      }
    },
    [sampleClassGroups]
  );

  const loadIndex = useCallback(
    async (forceRefresh = false) => {
      const reqId = ++indexReqIdRef.current;
      setLoadingIndex(true);
      setIndexError(null);
      try {
        const result = await fetchPyqIndexDeduped(forceRefresh);
        if (reqId !== indexReqIdRef.current) return;
        applyIndexPayload(result);
      } catch (err: any) {
        if (reqId !== indexReqIdRef.current) return;
        setIndexError(err?.message || 'Unable to load Previous Year Papers right now.');
        setClassGroups([]);
        setUsingSampleData(false);
      } finally {
        if (reqId === indexReqIdRef.current) {
          setLoadingIndex(false);
        }
      }
    },
    [applyIndexPayload]
  );

  // Cache server-provided initialIndex when present; otherwise fetch once with dedup & timeout
  useEffect(() => {
    if (initialIndex) {
      if (initialIndex.success) {
        cachedClientIndex = {
          expiresAt: Date.now() + CLIENT_INDEX_CACHE_TTL_MS,
          payload: initialIndex,
        };
      }
      applyIndexPayload(initialIndex);
      setLoadingIndex(false);
      return;
    }
    void loadIndex(false);
    // Invalidate stale callbacks on unmount only; latest reqId always resolves loadingIndex
    return () => {
      indexReqIdRef.current += 1;
    };
  }, [initialIndex, applyIndexPayload, loadIndex]);

  const buildUrl = useCallback(
    (
      clsSlug: string | null,
      subjSlug: string | null,
      paperId: string | null,
      lang: NotesLanguage | null,
      year: number | null
    ) => {
      const params = new URLSearchParams();
      if (clsSlug) params.set('class', clsSlug.replace(/^class-/, ''));
      if (clsSlug && subjSlug) params.set('subject', subjSlug);
      if (clsSlug && subjSlug && year && !paperId) params.set('year', String(year));
      if (clsSlug && subjSlug && paperId) params.set('paper', paperId);
      if (lang) params.set('lang', lang);
      const query = params.toString();
      return query ? `${pathname}?${query}` : pathname;
    },
    [pathname]
  );

  const updateUrl = useCallback(
    (
      clsSlug: string | null,
      subjSlug: string | null,
      paperId: string | null,
      lang: NotesLanguage | null,
      year: number | null = null,
      replace = false
    ) => {
      const nextUrl = buildUrl(clsSlug, subjSlug, paperId, lang, year);
      if (replace) {
        window.history.replaceState(null, '', nextUrl);
      } else {
        window.history.pushState(null, '', nextUrl);
      }
    },
    [buildUrl]
  );

  const applySearchParams = useCallback(
    (params: URLSearchParams, syncStoredWhenMissing: boolean) => {
      const rawClass = params.get('class');
      const rawSubj = params.get('subject');
      const rawPaper = params.get('paper');
      const rawYear = Number(params.get('year'));
      const nextClass = rawClass
        ? slugifyPyqToken(`class-${rawClass.replace(/^class-/i, '')}`)
        : null;
      const nextSubj = rawSubj ? slugifyPyqToken(rawSubj) : null;
      const nextYear = Number.isFinite(rawYear) && rawYear > 0 ? rawYear : null;
      const langParam = params.get('lang')?.toLowerCase();
      let nextLang: NotesLanguage | null =
        langParam === 'english' || langParam === 'hindi' ? langParam : null;

      if (nextLang) {
        writeStoredNotesLanguage(nextLang);
        hasRestoredStoredLangRef.current = true;
      } else if (syncStoredWhenMissing && !hasRestoredStoredLangRef.current) {
        hasRestoredStoredLangRef.current = true;
        const storedLang = readStoredNotesLanguage();
        if (storedLang) {
          nextLang = storedLang;
          const nextUrl = buildUrl(nextClass, nextSubj, rawPaper || null, storedLang, nextYear);
          const currentUrl = `${window.location.pathname}${window.location.search}`;
          if (nextUrl !== currentUrl) {
            window.history.replaceState(null, '', nextUrl);
          }
        }
      }

      setSelectedClassSlug(nextClass);
      setSelectedSubjectSlug(nextSubj);
      setSelectedPaperId(rawPaper || null);
      setSelectedYear(nextYear);
      setSelectedLanguage(nextLang);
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

  const activeLanguage: NotesLanguage =
    selectedLanguage === 'hindi' ? 'hindi' : 'english';

  // Step 2: Fetch ONLY published papers matching selected class, subject, and active language
  useEffect(() => {
    if (loadingIndex || !selectedClassSlug || !selectedSubjectSlug) {
      setSubjectPapers([]);
      setLoadingSubject(false);
      return;
    }

    if (dataSource === 'sample') {
      setFetchError(null);
      setLoadingSubject(false);
      setSubjectPapers(
        samplePapers.filter(
          (p) =>
            p.classSlug === selectedClassSlug &&
            p.subjectSlug === selectedSubjectSlug &&
            (p.language === activeLanguage || p.language === 'bilingual')
        )
      );
      return;
    }

    const reqId = ++subjectReqIdRef.current;
    setLoadingSubject(true);
    setFetchError(null);
    withTimeout(
      getPublishedPyqPapers({
        classSlug: selectedClassSlug,
        subjectSlug: selectedSubjectSlug,
        language: activeLanguage,
      }),
      PYQ_FETCH_TIMEOUT_MS,
      'Request timed out while loading question papers.'
    )
      .then((res) => {
        if (reqId !== subjectReqIdRef.current) return;
        if (res.success) {
          setSubjectPapers(normalizePyqPaperRecords(res.data));
        } else {
          setSubjectPapers([]);
          setFetchError(res.message || 'Failed to load question papers.');
        }
      })
      .catch((err: any) => {
        if (reqId !== subjectReqIdRef.current) return;
        setSubjectPapers([]);
        setFetchError(err?.message || 'Failed to load question papers.');
      })
      .finally(() => {
        if (reqId === subjectReqIdRef.current) setLoadingSubject(false);
      });

    return () => {
      subjectReqIdRef.current += 1;
    };
  }, [activeLanguage, dataSource, loadingIndex, samplePapers, selectedClassSlug, selectedSubjectSlug]);

  // Step 3: Resolve active paper by ID (from already-loaded subject list or single-doc deep link)
  useEffect(() => {
    if (!selectedPaperId) {
      setActivePaper(null);
      setLoadingPaper(false);
      return;
    }
    const localHit =
      subjectPapers.find((p) => p.id === selectedPaperId) ||
      (dataSource === 'sample' ? samplePapers.find((p) => p.id === selectedPaperId) : null);
    if (localHit) {
      setActivePaper(localHit);
      setLoadingPaper(false);
      return;
    }
    if (dataSource !== 'pyqPapers') {
      setActivePaper(null);
      setLoadingPaper(false);
      return;
    }

    const reqId = ++paperReqIdRef.current;
    setLoadingPaper(true);
    withTimeout(
      getPublishedPyqPaperById(selectedPaperId),
      PYQ_FETCH_TIMEOUT_MS,
      'Request timed out while loading this question paper.'
    )
      .then((res) => {
        if (reqId !== paperReqIdRef.current) return;
        setActivePaper(res.success && res.data ? normalizePyqPaperRecord(res.data) : null);
      })
      .catch(() => {
        if (reqId !== paperReqIdRef.current) return;
        setActivePaper(null);
      })
      .finally(() => {
        if (reqId === paperReqIdRef.current) setLoadingPaper(false);
      });
    return () => {
      paperReqIdRef.current += 1;
    };
  }, [dataSource, samplePapers, selectedPaperId, subjectPapers]);

  const handleSelectInitialLanguage = useCallback(
    (lang: NotesLanguage) => {
      writeStoredNotesLanguage(lang);
      setSelectedLanguage(lang);
      updateUrl(null, null, null, lang, null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [updateUrl]
  );

  const handleLanguageChange = useCallback(
    (nextLang: NotesLanguage) => {
      writeStoredNotesLanguage(nextLang);
      setSelectedLanguage(nextLang);
      // Clear selected paper if switching away from its language so the student sees matching papers
      const currentPaper =
        activePaper && activePaper.id === selectedPaperId
          ? activePaper
          : subjectPapers.find((p) => p.id === selectedPaperId) || null;
      const keepPaperId =
        currentPaper && (currentPaper.language === nextLang || currentPaper.language === 'bilingual')
          ? currentPaper.id
          : null;
      setSelectedPaperId(keepPaperId);
      setSelectedYear(null);
      updateUrl(selectedClassSlug, selectedSubjectSlug, keepPaperId, nextLang, null);
    },
    [activePaper, selectedClassSlug, selectedPaperId, selectedSubjectSlug, subjectPapers, updateUrl]
  );

  const handleResetAll = useCallback(() => {
    setSelectedClassSlug(null);
    setSelectedSubjectSlug(null);
    setSelectedPaperId(null);
    setSelectedYear(null);
    updateUrl(null, null, null, selectedLanguage, null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [selectedLanguage, updateUrl]);

  const handleSelectClass = useCallback(
    (clsSlug: string) => {
      setSelectedClassSlug(clsSlug);
      setSelectedSubjectSlug(null);
      setSelectedPaperId(null);
      setSelectedYear(null);
      updateUrl(clsSlug, null, null, selectedLanguage, null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [selectedLanguage, updateUrl]
  );

  const handleSelectSubject = useCallback(
    (clsSlug: string, subjSlug: string) => {
      setSelectedClassSlug(clsSlug);
      setSelectedSubjectSlug(subjSlug);
      setSelectedPaperId(null);
      setSelectedYear(null);
      updateUrl(clsSlug, subjSlug, null, selectedLanguage, null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [selectedLanguage, updateUrl]
  );

  const handleSelectYear = useCallback(
    (yr: number) => {
      setSelectedYear(yr);
      updateUrl(selectedClassSlug, selectedSubjectSlug, null, selectedLanguage, yr, true);
    },
    [selectedClassSlug, selectedLanguage, selectedSubjectSlug, updateUrl]
  );

  const handleSelectPaper = useCallback(
    (paper: NormalizedPyqPaper) => {
      setSelectedClassSlug(paper.classSlug);
      setSelectedSubjectSlug(paper.subjectSlug);
      setSelectedPaperId(paper.id);
      setSelectedYear(paper.year);
      updateUrl(paper.classSlug, paper.subjectSlug, paper.id, selectedLanguage, null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [selectedLanguage, updateUrl]
  );

  const handleBackToSubject = useCallback(() => {
    const returnYear = activePaper?.year || selectedYear;
    setSelectedPaperId(null);
    setSelectedYear(returnYear);
    updateUrl(selectedClassSlug, selectedSubjectSlug, null, selectedLanguage, returnYear);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activePaper, selectedClassSlug, selectedLanguage, selectedSubjectSlug, selectedYear, updateUrl]);

  const activeClassGroup = useMemo(
    () => classGroups.find((g) => g.classSlug === selectedClassSlug) || null,
    [classGroups, selectedClassSlug]
  );

  const activeSubjectSummary = useMemo(() => {
    if (!activeClassGroup || !selectedSubjectSlug) return null;
    return activeClassGroup.subjects.find((s) => s.subjectSlug === selectedSubjectSlug) || null;
  }, [activeClassGroup, selectedSubjectSlug]);

  const activeSubjectName = activeSubjectSummary?.subjectName || subjectPapers[0]?.subjectName || '';

  useEffect(() => {
    if (!activePaper?.pdfUrl) {
      setResolvedPdfUrl('');
      return;
    }
    let cancelled = false;
    setResolvingPdf(true);
    getSignedUrlForPdf(activePaper.pdfUrl)
      .then((res) => {
        if (cancelled) return;
        setResolvedPdfUrl(res.success && res.url ? res.url : activePaper.pdfUrl);
      })
      .catch(() => {
        if (!cancelled) setResolvedPdfUrl(activePaper.pdfUrl);
      })
      .finally(() => {
        if (!cancelled) setResolvingPdf(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activePaper]);

  const triggerPaperPdfDownload = async (paper: NormalizedPyqPaper, preResolvedUrl?: string) => {
    if (!paper?.pdfUrl) {
      toast({
        variant: 'destructive',
        title: 'PDF Unavailable',
        description: 'No PDF file is attached to this question paper yet.',
      });
      return;
    }
    if (downloadingPaperId === paper.id) return;

    setDownloadingPaperId(paper.id);
    try {
      let downloadUrl = preResolvedUrl || paper.pdfUrl;
      if (!preResolvedUrl) {
        const res = await getSignedUrlForPdf(paper.pdfUrl);
        if (res.success && res.url) {
          downloadUrl = res.url;
        }
      }

      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `${paper.classSlug}-${paper.year}-${paper.subjectSlug}-${slugifyPyqToken(paper.rawTitle)}.pdf`;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch {
      toast({
        variant: 'destructive',
        title: 'Download Failed',
        description: 'Could not prepare this PDF for download. Please try again.',
      });
    } finally {
      setDownloadingPaperId((curr) => (curr === paper.id ? null : curr));
    }
  };

  const handleDownloadActivePdf = async () => {
    if (!activePaper) return;
    await triggerPaperPdfDownload(activePaper, resolvedPdfUrl || undefined);
  };

  // First Step: Global PYQ Language Selection (English / हिन्दी) when opening root without saved language
  if (!selectedClassSlug && !selectedSubjectSlug && !selectedPaperId && !selectedLanguage) {
    return (
      <NotesLanguageGate
        selectedLanguage={selectedLanguage}
        onSelectLanguage={handleSelectInitialLanguage}
        breadcrumbLabel="Previous Year Papers"
        title="Choose Your Paper Language"
        subtitle="Select your preferred medium to browse CBSE Previous Year Question Papers."
        groupAriaLabel="Select question paper language"
      />
    );
  }

  // Loading Skeleton (clean editorial white card)
  if (loadingIndex || (selectedPaperId && loadingPaper && !activePaper)) {
    return (
      <EditorialDirectoryShell
        navAriaLabel="PYQ navigation"
        jumpLinks={[{ id: 'pyq-links', label: 'Loading Papers...' }]}
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Previous Year Papers' }]}
        breadcrumbRightAction={
          <NotesChangeLanguageButton
            language={activeLanguage}
            onChange={handleLanguageChange}
            menuAriaLabel="Choose question paper language"
          />
        }
      >
        <div className="space-y-4 py-4 animate-pulse">
          <div className="h-5 w-3/4 rounded bg-[#E6ECF5]" />
          <div className="h-48 w-full rounded-[6px] bg-[#E6ECF5]" />
          <div className="h-4 w-full rounded bg-[#E6ECF5]" />
          <div className="h-4 w-5/6 rounded bg-[#E6ECF5]" />
        </div>
      </EditorialDirectoryShell>
    );
  }

  // Error state when initial index fetch genuinely fails (with Retry)
  if (!loadingIndex && indexError && classGroups.length === 0) {
    return (
      <EditorialDirectoryShell
        navAriaLabel="PYQ navigation"
        jumpLinks={[{ id: 'pyq-error', label: 'Previous Year Papers' }]}
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Previous Year Papers' }]}
        breadcrumbRightAction={
          <NotesChangeLanguageButton
            language={activeLanguage}
            onChange={handleLanguageChange}
            menuAriaLabel="Choose question paper language"
          />
        }
      >
        <div id="pyq-error" className="py-8 text-center space-y-3">
          <p className="text-[15px] font-[600] text-[#0B224D] dark:text-white">
            {indexError}
          </p>
          <button
            type="button"
            onClick={() => void loadIndex(true)}
            className="inline-flex items-center justify-center h-9 px-5 rounded-[7px] bg-[#155EEF] hover:bg-[#0E44B8] text-white text-[13px] font-[600] transition-colors cursor-pointer"
          >
            Try Again
          </button>
        </div>
      </EditorialDirectoryShell>
    );
  }

  // ── STEP 3: FULL-WIDTH PAPER PDF VIEWER ──
  if (activePaper) {
    const jumpLinks: EditorialJumpLink[] = [
      { id: 'pyq-pdf-preview', label: `${activePaper.year} Paper Preview` },
      {
        id: 'back-to-subject',
        label: `All ${activePaper.exam} ${activePaper.subjectName} Papers`,
        onClick: handleBackToSubject,
      },
      {
        id: 'back-to-root',
        label: 'All PYQ Classes',
        onClick: handleResetAll,
      },
    ];

    const breadcrumbs = [
      { label: 'Home', href: '/' },
      { label: 'Previous Year Papers', onClick: handleResetAll },
      { label: activePaper.exam, onClick: () => handleSelectClass(activePaper.classSlug) },
      { label: activePaper.subjectName, onClick: handleBackToSubject },
      { label: `${activePaper.year} • ${activePaper.displayTitle}` },
    ];

    return (
      <div ref={rootRef}>
        <EditorialDirectoryShell
          navAriaLabel="PYQ Paper Navigation"
          jumpLinks={jumpLinks}
          breadcrumbs={breadcrumbs}
          breadcrumbRightAction={
            <NotesChangeLanguageButton
              language={activeLanguage}
              onChange={handleLanguageChange}
              menuAriaLabel="Choose question paper language"
            />
          }
        >
          {usingSampleData && (
            <div className="mb-4 rounded-[8px] border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2 text-[12px] font-[500] text-[#92400E]">
              Preview Mode: Showing sample test question paper while live backend PYQ papers are empty.
            </div>
          )}

          <h1 className={EDITORIAL_HEADING_CLASS}>
            CBSE {activePaper.exam} {activePaper.subjectName} Question Paper {activePaper.year} – {activePaper.displayTitle}
          </h1>

          <p className={cn('mt-3.5 sm:mt-4', EDITORIAL_PARAGRAPH_CLASS)}>
            Practise this official-pattern{' '}
            <strong className="font-[700] text-[#0B224D] dark:text-white">
              CBSE {activePaper.exam} {activePaper.subjectName} {activePaper.year} Question Paper
            </strong>{' '}
            to understand exam framing, mark distribution, and important recurring concepts. Pair it with{' '}
            <Link href="/resources/ncert-solutions" className={EDITORIAL_LINK_ACCENT_CLASS}>
              NCERT Solutions
            </Link>{' '}
            and{' '}
            <Link href="/resources/notes" className={EDITORIAL_LINK_ACCENT_CLASS}>
              CBSE Notes
            </Link>{' '}
            for thorough board revision.
          </p>

          {/* Complete PDF Preview — Download PDF button placed strictly BELOW the preview */}
          <section id="pyq-pdf-preview" className="scroll-mt-[148px] sm:scroll-mt-[156px] mt-6 sm:mt-7">
            <h2 className="min-w-0 break-words text-[17.5px] sm:text-[19.5px] font-[700] text-[#0B224D] dark:text-white leading-[1.35]">
              {activePaper.year} {activePaper.subjectName} Paper – {activePaper.displayTitle}
            </h2>

            <div className="mt-4 -mx-5 sm:-mx-8">
              {resolvingPdf ? (
                <div className="h-[460px] flex flex-col items-center justify-center gap-3 border-y border-[#CBD5E1] bg-white text-[13.5px] font-[500] text-[#475E82]">
                  <div className="w-7 h-7 rounded-full border-2 border-[#39247D] border-t-transparent animate-spin" />
                  <span>Loading PDF preview...</span>
                </div>
              ) : resolvedPdfUrl ? (
                <PdfCanvasViewer
                  url={resolvedPdfUrl}
                  title={`CBSE ${activePaper.exam} ${activePaper.subjectName} ${activePaper.year} ${activePaper.rawTitle}`}
                  onDownload={handleDownloadActivePdf}
                />
              ) : (
                <div className="h-[260px] flex items-center justify-center border-y border-[#CBD5E1] bg-white text-[13.5px] text-[#64748B]">
                  PDF file is not available for this paper yet.
                </div>
              )}
            </div>

            <div className="mt-5 flex justify-center">
              <button
                type="button"
                onClick={handleDownloadActivePdf}
                disabled={!resolvedPdfUrl || downloadingPaperId === activePaper.id}
                className="inline-flex items-center justify-center gap-2 w-full sm:w-auto h-10 px-6 rounded-[7px] bg-[#155EEF] hover:bg-[#0E44B8] disabled:opacity-60 text-white text-[13.5px] font-[600] whitespace-nowrap transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>
                  {downloadingPaperId === activePaper.id ? 'Downloading...' : 'Download PDF'}
                </span>
              </button>
            </div>
          </section>

          {/* Concise Balanced Practice Note (Replaces FAQ) */}
          <div className="mt-6 pt-5 border-t border-[#E5ECF6] dark:border-slate-800 space-y-2">
            <p className={EDITORIAL_PARAGRAPH_CLASS}>
              Attempt this{' '}
              <strong className="font-[700] text-[#0B224D] dark:text-white">
                {activePaper.exam} {activePaper.subjectName} ({activePaper.year})
              </strong>{' '}
              question paper in one timed sitting under exam conditions before checking solutions. Reviewing difficult questions afterward with{' '}
              <Link href="/resources/ncert-solutions" className={EDITORIAL_LINK_ACCENT_CLASS}>
                NCERT Solutions
              </Link>{' '}
              and{' '}
              <Link href="/resources/notes" className={EDITORIAL_LINK_ACCENT_CLASS}>
                CBSE Notes
              </Link>{' '}
              helps improve speed, accuracy, and answer presentation.
            </p>
          </div>
        </EditorialDirectoryShell>
      </div>
    );
  }

  // ── STEP 2: SUBJECT PAPERS LIST (Class → Subject → Language → Year → Paper Type → Set → PDF) ──
  if (selectedClassSlug && selectedSubjectSlug && (activeSubjectSummary || subjectPapers.length > 0 || loadingSubject)) {
    const className = activeClassGroup?.exam || subjectPapers[0]?.exam || selectedClassSlug;
    const activeLangHeadingLabel = activeLanguage === 'hindi' ? 'Hindi' : 'English';

    const languageScopedPapers = subjectPapers;

    const availableYears = Array.from(
      new Set(languageScopedPapers.map((p) => p.year))
    )
      .filter((yr) => yr > 0)
      .sort((a, b) => b - a);

    const effectiveYear =
      selectedYear && availableYears.includes(selectedYear)
        ? selectedYear
        : availableYears[0] || null;

    const papersForSelectedYear = effectiveYear
      ? languageScopedPapers.filter((p) => p.year === effectiveYear)
      : [];

    const categoryGroups = groupPapersByCategory(papersForSelectedYear);

    const jumpLinks: EditorialJumpLink[] = [
      { id: 'pyq-year-browser', label: effectiveYear ? `${effectiveYear} PYQ` : 'Papers by Year' },
      {
        id: 'back-to-class',
        label: `All ${className} Papers`,
        onClick: () => handleSelectClass(selectedClassSlug),
      },
      {
        id: 'back-to-root',
        label: 'All PYQ Classes',
        onClick: handleResetAll,
      },
    ];

    const breadcrumbs = [
      { label: 'Home', href: '/' },
      { label: 'Previous Year Papers', onClick: handleResetAll },
      { label: className, onClick: () => handleSelectClass(selectedClassSlug) },
      { label: activeSubjectName },
    ];

    return (
      <div ref={rootRef}>
        <EditorialDirectoryShell
          navAriaLabel={`${className} ${activeSubjectName} PYQ navigation`}
          jumpLinks={jumpLinks}
          breadcrumbs={breadcrumbs}
          breadcrumbRightAction={
            <NotesChangeLanguageButton
              language={activeLanguage}
              onChange={handleLanguageChange}
              menuAriaLabel="Choose question paper language"
            />
          }
        >
          {usingSampleData && (
            <div className="mb-4 rounded-[8px] border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2 text-[12px] font-[500] text-[#92400E]">
              Preview Mode: Showing sample test papers for {className} {activeSubjectName}.
            </div>
          )}

          <h1 className={EDITORIAL_HEADING_CLASS}>
            CBSE {className} {activeSubjectName} Previous Year Question Papers
          </h1>

          <p className={cn('mt-3 sm:mt-3.5', EDITORIAL_PARAGRAPH_CLASS)}>
            Select a year below to view{' '}
            <strong className="font-[700] text-[#0B224D] dark:text-white">
              {className} {activeSubjectName}
            </strong>{' '}
            question papers in {activeLangHeadingLabel}, grouped by examination type and set.
          </p>

          {/* Compact Year Navigation (No duplicate language toggle here — Change Language sits in breadcrumb bar) */}
          <section id="pyq-year-browser" className="scroll-mt-[148px] sm:scroll-mt-[156px] mt-5 sm:mt-6">
            {loadingSubject ? (
              <div className="space-y-3 py-2 animate-pulse">
                <div className="h-9 w-56 rounded-[8px] bg-[#E6ECF5]" />
                <div className="h-44 w-full rounded-[10px] bg-[#E6ECF5]" />
              </div>
            ) : fetchError ? (
              <NotesHindiFallbackNotice message={fetchError} />
            ) : availableYears.length > 0 ? (
              <>
                <div
                  role="tablist"
                  aria-label="Select examination year"
                  className="flex items-center flex-nowrap gap-2 overflow-x-auto no-scrollbar touch-pan-x snap-x snap-proximity pb-1"
                >
                  {availableYears.map((yr) => {
                    const isActive = effectiveYear === yr;
                    return (
                      <button
                        key={yr}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => handleSelectYear(yr)}
                        className={cn(
                          'snap-start h-[36px] min-w-[68px] px-4 rounded-[8px] text-[13.5px] tabular-nums whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer border inline-flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#155EEF]/35',
                          isActive
                            ? 'bg-[#0B224D] dark:bg-blue-600 text-white border-[#0B224D] dark:border-blue-500 font-[600]'
                            : 'bg-[#F7F9FC] dark:bg-slate-800/70 text-[#1E355E] dark:text-slate-200 border-[#DCE6F5] dark:border-slate-700 font-[500] hover:bg-[#EFF5FF] hover:border-[#93B4E8] hover:text-[#0B224D]'
                        )}
                      >
                        {yr}
                      </button>
                    );
                  })}
                </div>

                {/* Single Selected Year Card with Distinct Examination Category Groups */}
                {effectiveYear && (
                  <div className="mt-4 overflow-hidden rounded-[10px] border border-[#E6ECF5] dark:border-slate-800 bg-white dark:bg-slate-900">
                    <div className="bg-[#F7F9FC] dark:bg-slate-800/55 border-b border-[#E8EEF6] dark:border-slate-700/70 px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3">
                      <h2 className="min-w-0 break-words text-[15.5px] sm:text-[16.5px] font-[700] text-[#0B224D] dark:text-white leading-[1.35]">
                        CBSE {className} {activeSubjectName} – {effectiveYear}
                      </h2>
                      <span className="text-[12px] font-[600] text-[#475E82] dark:text-slate-300 tabular-nums whitespace-nowrap shrink-0">
                        {papersForSelectedYear.length}{' '}
                        {papersForSelectedYear.length === 1 ? 'Paper' : 'Papers'}
                      </span>
                    </div>

                    <div className="divide-y divide-[#E8EEF6] dark:divide-slate-800">
                      {categoryGroups.map((group) => {
                        const isSpecialExam =
                          group.categoryKey === 'compartment' ||
                          group.categoryKey === 're-exam';
                        return (
                          <div key={group.categoryKey}>
                            {/* Compact Examination Category Sub-Header */}
                            <div className="bg-[#FBFDFE] dark:bg-slate-800/35 border-b border-[#EEF2F8] dark:border-slate-800/70 px-4 sm:px-5 py-2 flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                <span
                                  aria-hidden="true"
                                  className={cn(
                                    'w-2 h-2 rounded-full shrink-0',
                                    isSpecialExam
                                      ? 'bg-[#D97706]'
                                      : group.categoryKey === 'basic'
                                        ? 'bg-[#39247D]'
                                        : 'bg-[#155EEF]'
                                  )}
                                />
                                <h3 className="text-[12.5px] sm:text-[13px] font-[600] text-[#334155] dark:text-slate-200 leading-[1.35] break-words">
                                  {group.categoryLabel}
                                </h3>
                              </div>
                              <span className="text-[11.5px] font-[500] text-[#64748B] dark:text-slate-400 tabular-nums whitespace-nowrap shrink-0">
                                {group.papers.some((p) => Boolean(p.setLabel))
                                  ? `${group.papers.length} ${group.papers.length === 1 ? 'Set' : 'Sets'}`
                                  : `${group.papers.length} ${group.papers.length === 1 ? 'Paper' : 'Papers'}`}
                              </span>
                            </div>

                            {/* Aligned Set Rows with separate View PDF & Download PDF actions */}
                            <div className="divide-y divide-[#EEF2F8] dark:divide-slate-800/70">
                              {group.papers.map((paper) => {
                                const isDownloading = downloadingPaperId === paper.id;
                                return (
                                  <div
                                    key={paper.id}
                                    className="px-4 sm:px-5 py-3.5 hover:bg-[#F5F8FD] dark:hover:bg-slate-800/45 transition-colors flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                                  >
                                    <div className="min-w-0">
                                      <div className="text-[14.5px] sm:text-[15px] font-[600] text-[#0B224D] dark:text-white leading-[1.4] break-words [text-wrap:wrap]">
                                        {paper.setLabel || paper.displayTitle}
                                      </div>
                                      <div className="mt-0.5 text-[12px] font-[500] text-[#64748B] dark:text-slate-400 leading-[1.4] break-words">
                                        {paper.categoryLabel} · {paper.year}
                                      </div>
                                    </div>

                                    <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 shrink-0">
                                      <button
                                        type="button"
                                        onClick={() => handleSelectPaper(paper)}
                                        className="inline-flex items-center justify-center h-[34px] sm:h-[32px] sm:min-w-[92px] px-3 rounded-[7px] border border-[#C7D7F2] dark:border-slate-600 bg-white dark:bg-slate-900 text-[#155EEF] dark:text-blue-300 hover:bg-[#EFF5FF] hover:border-[#93B4E8] text-[12px] font-[600] whitespace-nowrap transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#155EEF]/35"
                                      >
                                        View PDF
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => void triggerPaperPdfDownload(paper)}
                                        disabled={!paper.pdfUrl || isDownloading}
                                        className="inline-flex items-center justify-center gap-1.5 h-[34px] sm:h-[32px] sm:min-w-[118px] px-3 rounded-[7px] bg-[#155EEF] hover:bg-[#0E44B8] disabled:opacity-60 text-white text-[12px] font-[600] whitespace-nowrap transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#155EEF]/40 focus-visible:ring-offset-1"
                                      >
                                        <Download className="w-3.5 h-3.5 shrink-0" />
                                        <span>{isDownloading ? 'Downloading...' : 'Download PDF'}</span>
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-3">
                <NotesHindiFallbackNotice
                  message={`No ${activeLangHeadingLabel} medium papers are currently available for ${className} ${activeSubjectName}.`}
                />
                <button
                  type="button"
                  onClick={() =>
                    handleLanguageChange(activeLanguage === 'hindi' ? 'english' : 'hindi')
                  }
                  className={cn('text-[13.5px] font-[500] cursor-pointer', EDITORIAL_LINK_ACCENT_CLASS)}
                >
                  Switch to {activeLanguage === 'hindi' ? 'English' : 'हिन्दी'} papers
                </button>
              </div>
            )}
          </section>
        </EditorialDirectoryShell>
      </div>
    );
  }

  // ── STEP 1: CLASS & SUBJECT DIRECTORY (Matches Notes & NCERT Solutions Step 1) ──
  const visibleGroups = activeClassGroup ? [activeClassGroup] : classGroups;

  const jumpLinks: EditorialJumpLink[] = [
    { id: 'pyq-links', label: 'Previous Year Papers by Class' },
    { id: 'importance-of-pyq', label: 'Importance of Practising PYQs' },
    { id: 'faq-pyq', label: 'Frequently Asked Questions on PYQs' },
  ];

  const breadcrumbs = [
    { label: 'Home', href: '/' },
    {
      label: 'Previous Year Papers',
      onClick: activeClassGroup ? handleResetAll : undefined,
    },
    ...(activeClassGroup ? [{ label: activeClassGroup.exam }] : []),
  ];

  return (
    <div ref={rootRef}>
      <EditorialDirectoryShell
        navAriaLabel="Previous Year Papers sections"
        jumpLinks={jumpLinks}
        breadcrumbs={breadcrumbs}
        breadcrumbRightAction={
          <NotesChangeLanguageButton
            language={activeLanguage}
            onChange={handleLanguageChange}
            menuAriaLabel="Choose question paper language"
          />
        }
      >
        {usingSampleData && (
          <div className="mb-4 rounded-[8px] border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2 text-[12px] font-[500] text-[#92400E]">
            Preview Mode: Showing temporary sample test papers for Class 10 &amp; Class 12 (live Firestore currently has 0 PYQ docs).
          </div>
        )}

        <p className={EDITORIAL_PARAGRAPH_CLASS}>
          <strong className="font-[700] text-[#0B224D] dark:text-white">
            CBSE Previous Year Question Papers (PYQ)
          </strong>{' '}
          help students understand exact board exam patterns, question difficulty, and mark distribution before final exams. Organised cleanly by class, subject, year, set, and language, these papers work seamlessly alongside{' '}
          <Link href="/resources/notes" className={EDITORIAL_LINK_ACCENT_CLASS}>
            CBSE Notes
          </Link>{' '}
          and{' '}
          <Link href="/resources/ncert-solutions" className={EDITORIAL_LINK_ACCENT_CLASS}>
            NCERT Solutions
          </Link>{' '}
          for focused board preparation.
        </p>

        {/* Distinct Indigo-Violet CBSE PYQ Hero Banner */}
        <TealEditorialGraphicBanner
          variant="pyq"
          primaryTitle="CBSE"
          badgeTitle="PYQ PAPERS"
          ariaLabel="IDL Education CBSE Previous Year Question Papers visual banner"
          primaryTitleClassName="text-[40px] sm:text-[54px]"
          badgeTitleClassName="text-[13px] sm:text-[18px] tracking-[0.04em] px-3.5 sm:px-5"
        />

        <p className={EDITORIAL_PARAGRAPH_CLASS}>
          Solving real board papers across multiple years sharpens accuracy, teaches proper answer presentation, and highlights the most frequently asked chapters. Simply select your class and subject below to filter papers by year, set, and English or Hindi medium.
        </p>

        {/* ── MAIN CLASS & SUBJECT DIRECTORY ── */}
        <section id="pyq-links" className="scroll-mt-[148px] sm:scroll-mt-[156px] mt-7 sm:mt-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h1 className={EDITORIAL_HEADING_CLASS}>
              {activeClassGroup
                ? `CBSE ${activeClassGroup.exam} Previous Year Papers`
                : 'CBSE Previous Year Question Papers'}
            </h1>

            {activeClassGroup && (
              <button
                type="button"
                onClick={handleResetAll}
                className={cn('text-[13.5px] font-[500] cursor-pointer', EDITORIAL_LINK_ACCENT_CLASS)}
              >
                View all classes
              </button>
            )}
          </div>

          {/* Class -> Subject Clean Compact Rows (Only classes with actual PYQ records appear) */}
          <div className="mt-5 sm:mt-6 space-y-6 sm:space-y-7">
            {visibleGroups.map((group) => (
              <div key={group.classSlug}>
                <h2 className="text-[16.5px] sm:text-[17.5px] font-[700] text-[#0B224D] dark:text-white leading-[1.4] tracking-[0] mb-2">
                  {group.heading}
                </h2>
                <div className="divide-y divide-[#EEF2F8] dark:divide-slate-800/70 border-y border-[#E8EEF6] dark:border-slate-800">
                  {group.subjects.map((subj) => {
                    const yearRange =
                      subj.years.length > 0
                        ? `${subj.years[subj.years.length - 1]}–${subj.years[0]}`
                        : '';
                    return (
                      <button
                        key={`${group.classSlug}-${subj.subjectSlug}`}
                        type="button"
                        onClick={() => handleSelectSubject(group.classSlug, subj.subjectSlug)}
                        className="group w-full text-left py-3 px-1 sm:px-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-4 hover:bg-[#F5F8FD] dark:hover:bg-slate-800/50 transition-colors cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[#155EEF]/30"
                      >
                        <span
                          className={cn(
                            'min-w-0 text-[14.5px] sm:text-[15px] font-[500] leading-[1.45] break-words group-hover:underline underline-offset-2',
                            EDITORIAL_LINK_ACCENT_CLASS
                          )}
                        >
                          {group.exam} {subj.subjectName} Previous Year Papers
                        </span>
                        <span className="text-[12px] sm:text-[12.5px] font-[500] leading-[1.4] text-[#64748B] dark:text-slate-400 tabular-nums whitespace-nowrap shrink-0 sm:text-right">
                          {subj.paperCount} {subj.paperCount === 1 ? 'paper' : 'papers'}
                          {yearRange ? ` • ${yearRange}` : ''}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── IMPORTANCE OF PRACTISING PYQs ── */}
        <section id="importance-of-pyq" className="scroll-mt-[148px] sm:scroll-mt-[156px] mt-8 sm:mt-9">
          <h2 className={cn('mb-3 sm:mb-3.5', EDITORIAL_HEADING_CLASS)}>
            Importance of Practising PYQs
          </h2>
          <ol className="list-decimal pl-5 sm:pl-6 space-y-2.5 text-[14.5px] sm:text-[15px] font-[500] leading-[1.66] text-[#273244] dark:text-slate-300 marker:text-[#0B224D] marker:font-[600]">
            {IMPORTANCE_POINTS.map((point, idx) => (
              <li key={idx} className="min-w-0">
                {point}
              </li>
            ))}
          </ol>
        </section>

        {/* ── FREQUENTLY ASKED QUESTIONS ── */}
        <section id="faq-pyq" className="scroll-mt-[148px] sm:scroll-mt-[156px] mt-8 sm:mt-9">
          <h2 className={cn('mb-4 sm:mb-5', EDITORIAL_HEADING_CLASS)}>
            Frequently Asked Questions on Previous Year Papers
          </h2>
          <div className="space-y-6">
            <div className="grid grid-cols-[28px_minmax(0,1fr)] gap-x-2.5 sm:gap-x-3 items-start">
              <span className="whitespace-nowrap text-[15px] sm:text-[15.5px] font-[600] leading-[1.5] tabular-nums text-[#475E82] dark:text-slate-400">
                Q1
              </span>
              <div className="min-w-0">
                <h3 className="w-full [text-wrap:wrap] text-[15px] sm:text-[15.5px] font-[600] text-[#0F2952] dark:text-white leading-[1.5] tracking-[0]">
                  How do I filter papers by year, set, and language?
                </h3>
                <p className={cn('mt-1.5 w-full', EDITORIAL_PARAGRAPH_CLASS)}>
                  Select any class and subject above to open its paper list. Use the compact Year and Medium pills to narrow down English or Hindi medium papers, then tap any paper to view or download the PDF.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-[28px_minmax(0,1fr)] gap-x-2.5 sm:gap-x-3 items-start">
              <span className="whitespace-nowrap text-[15px] sm:text-[15.5px] font-[600] leading-[1.5] tabular-nums text-[#475E82] dark:text-slate-400">
                Q2
              </span>
              <div className="min-w-0">
                <h3 className="w-full [text-wrap:wrap] text-[15px] sm:text-[15.5px] font-[600] text-[#0F2952] dark:text-white leading-[1.5] tracking-[0]">
                  Are all sets free to preview and download?
                </h3>
                <p className={cn('mt-1.5 w-full', EDITORIAL_PARAGRAPH_CLASS)}>
                  Yes, students can preview papers right on the page (desktop full-width PDF embed, mobile one-tap full-screen viewer) and download any PDF for offline practice.
                </p>
              </div>
            </div>
          </div>
        </section>
      </EditorialDirectoryShell>
    </div>
  );
}
