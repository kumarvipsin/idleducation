'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Download, ExternalLink, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PdfCanvasViewerProps {
  url: string;
  title: string;
  onDownload?: () => void;
  className?: string;
}

/**
 * Renders any PDF URL onto centered, full-width Retina `<canvas>` pages on a
 * clean light backdrop — avoiding Chrome's dark side bars, off-center iframe
 * zoom bugs, and broken mobile PDF iframes. Matches the Notes & NCERT Solutions
 * embedded PDF visual style with `.pdf-thin-scroll`.
 */
export function PdfCanvasViewer({
  url,
  title,
  onDownload,
  className,
}: PdfCanvasViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [pageCount, setPageCount] = useState<number>(0);
  const [containerWidth, setContainerWidth] = useState<number>(0);

  // Measure actual inner container width cleanly (centered & edge-to-edge)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateWidth = () => {
      const next = Math.floor(el.clientWidth);
      if (next > 0) setContainerWidth(next);
    };

    updateWidth();

    let timer: ReturnType<typeof setTimeout> | null = null;
    const ro = new ResizeObserver(() => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(updateWidth, 120);
    });
    ro.observe(el);

    return () => {
      if (timer) clearTimeout(timer);
      ro.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!url || !containerWidth) return;
    let cancelled = false;
    let loadingTask: { destroy: () => Promise<void> } | null = null;

    const renderPdf = async () => {
      setStatus('loading');
      setPageCount(0);

      const host = canvasHostRef.current;
      if (host) {
        host.innerHTML = '';
      }

      try {
        const pdfjsLib = await import('pdfjs-dist');
        pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

        const task = pdfjsLib.getDocument({ url, withCredentials: false });
        loadingTask = task;
        const pdfDoc = await task.promise;
        if (cancelled) {
          await pdfDoc.destroy();
          return;
        }

        const total = pdfDoc.numPages;
        setPageCount(total);

        const targetDisplayWidth = Math.max(280, containerWidth);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        const fragment = document.createDocumentFragment();

        for (let pageNum = 1; pageNum <= total; pageNum++) {
          if (cancelled) break;
          const page = await pdfDoc.getPage(pageNum);
          const unscaledViewport = page.getViewport({ scale: 1 });
          const cssScale = targetDisplayWidth / unscaledViewport.width;
          const renderViewport = page.getViewport({ scale: cssScale * dpr });

          const wrapper = document.createElement('div');
          wrapper.className =
            'w-full bg-white flex items-center justify-center border-b border-[#CBD5E1] last:border-b-0 overflow-hidden';

          const canvas = document.createElement('canvas');
          canvas.width = Math.floor(renderViewport.width);
          canvas.height = Math.floor(renderViewport.height);
          canvas.style.width = `${targetDisplayWidth}px`;
          canvas.style.height = `${Math.floor(unscaledViewport.height * cssScale)}px`;
          canvas.style.display = 'block';
          canvas.style.margin = '0 auto';
          canvas.setAttribute('aria-label', `${title} — Page ${pageNum}`);

          wrapper.appendChild(canvas);
          fragment.appendChild(wrapper);

          await page.render({
            canvas,
            viewport: renderViewport,
          }).promise;
        }

        if (!cancelled && canvasHostRef.current) {
          canvasHostRef.current.innerHTML = '';
          canvasHostRef.current.appendChild(fragment);
          setStatus('ready');
        }
      } catch (err) {
        if (!cancelled) {
          console.error('PDF canvas render error:', err);
          setStatus('error');
        }
      }
    };

    renderPdf();

    return () => {
      cancelled = true;
      if (loadingTask) {
        loadingTask.destroy().catch(() => {});
      }
    };
  }, [url, title, containerWidth]);

  return (
    <div
      ref={containerRef}
      className={cn(
        'w-full overflow-hidden border-y border-[#CBD5E1] dark:border-slate-700 bg-[#E6ECF5] dark:bg-slate-800/80',
        className
      )}
    >
      {status === 'loading' && (
        <div className="min-h-[420px] sm:min-h-[540px] flex flex-col items-center justify-center gap-3 bg-white dark:bg-slate-900 px-4">
          <div className="w-7 h-7 rounded-full border-2 border-[#39247D] border-t-transparent animate-spin" />
          <p className="text-[13px] font-[500] text-[#475E82] dark:text-slate-400">
            Loading question paper preview...
          </p>
        </div>
      )}

      {status === 'error' && (
        <div className="min-h-[300px] bg-white dark:bg-slate-900 px-6 py-10 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EDE9FE] text-[#39247D]">
            <FileText className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <p className="text-[14.5px] font-[600] text-[#0B224D] dark:text-white">
              Preview unavailable directly inside the page
            </p>
            <p className="text-[12.5px] text-[#64748B]">
              You can still open or download the PDF file directly below.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-[6px] border border-[#DCE6F5] bg-[#F4F8FF] text-[#155EEF] text-[12.5px] font-[600]"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Open PDF</span>
            </a>
            {onDownload && (
              <button
                type="button"
                onClick={onDownload}
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-[6px] bg-[#155EEF] text-white text-[12.5px] font-[600] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download PDF</span>
              </button>
            )}
          </div>
        </div>
      )}

      <div
        className={cn(
          'max-h-[82vh] overflow-y-auto overflow-x-hidden pdf-thin-scroll bg-[#E6ECF5] dark:bg-slate-800/80',
          status !== 'ready' && 'hidden'
        )}
      >
        <div
          ref={canvasHostRef}
          data-pdf-page-count={pageCount}
          className="w-full flex flex-col items-center space-y-2.5"
        />
      </div>
    </div>
  );
}
