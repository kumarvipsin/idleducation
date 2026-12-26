'use client';

import React, { useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export interface PdfQuestionItem {
  number: number;
  question: string;
  solutionParagraphs: string[];
}

export interface PdfNoteBlock {
  heading: string;
  subheading?: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface PdfDocPage {
  title: string;
  pageNumber: number;
  questions?: PdfQuestionItem[];
  noteBlocks?: PdfNoteBlock[];
}

export interface ExportVectorPdfOptions {
  fileName: string;
  headerRightLabel: string;
  chapterTitle: string;
  footerLabel: string;
  pages: PdfDocPage[];
}

/**
 * Generates a crisp multi-page A4 vector PDF directly via jsPDF (best for English/Latin text).
 */
export async function exportVectorPdf({
  fileName,
  headerRightLabel,
  chapterTitle,
  footerLabel,
  pages,
}: ExportVectorPdfOptions): Promise<void> {
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const marginX = 16;
  const contentWidth = pageWidth - marginX * 2;

  pages.forEach((pageBlock, pageIndex) => {
    if (pageIndex > 0) {
      pdf.addPage();
    }

    const drawHeader = () => {
      pdf.setFillColor(11, 34, 77);
      pdf.rect(0, 0, pageWidth, 18, 'F');
      pdf.setFillColor(250, 204, 21);
      pdf.rect(0, 18, pageWidth, 1.2, 'F');

      pdf.setTextColor(255, 255, 255);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(12);
      pdf.text('IDL EDUCATION', marginX, 11.5);

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9);
      pdf.text(headerRightLabel, pageWidth - marginX, 11.5, { align: 'right' });
    };

    drawHeader();

    let cursorY = 28;

    pdf.setTextColor(11, 34, 77);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(13);
    const titleLines = pdf.splitTextToSize(chapterTitle, contentWidth);
    pdf.text(titleLines, marginX, cursorY);
    cursorY += titleLines.length * 5.8 + 1.5;

    pdf.setFontSize(11);
    pdf.setTextColor(21, 94, 239);
    pdf.text(pageBlock.title, marginX, cursorY);
    pdf.setTextColor(71, 94, 130);
    pdf.text(`Page: ${pageBlock.pageNumber}`, pageWidth - marginX, cursorY, {
      align: 'right',
    });
    cursorY += 4;

    pdf.setDrawColor(203, 213, 225);
    pdf.line(marginX, cursorY, pageWidth - marginX, cursorY);
    cursorY += 7;

    const ensureSpace = (neededMm: number) => {
      if (cursorY + neededMm > pageHeight - 20) {
        pdf.addPage();
        drawHeader();
        cursorY = 28;
      }
    };

    if (pageBlock.questions && pageBlock.questions.length > 0) {
      pageBlock.questions.forEach((item) => {
        const qLines = pdf.splitTextToSize(`${item.number}. ${item.question}`, contentWidth);
        ensureSpace(qLines.length * 5.2 + 8);
        pdf.setTextColor(15, 36, 77);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(10.5);
        pdf.text(qLines, marginX, cursorY);
        cursorY += qLines.length * 5.2 + 2;

        ensureSpace(6);
        pdf.setTextColor(21, 94, 239);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(10);
        pdf.text('Solution:', marginX, cursorY);
        cursorY += 5.5;

        item.solutionParagraphs.forEach((para) => {
          const pLines = pdf.splitTextToSize(para, contentWidth);
          ensureSpace(pLines.length * 4.8 + 2.5);
          pdf.setTextColor(39, 50, 68);
          pdf.setFont('helvetica', 'normal');
          pdf.setFontSize(10);
          pdf.text(pLines, marginX, cursorY);
          cursorY += pLines.length * 4.8 + 2.5;
        });

        cursorY += 3.5;
      });
    }

    if (pageBlock.noteBlocks && pageBlock.noteBlocks.length > 0) {
      pageBlock.noteBlocks.forEach((block) => {
        const hLines = pdf.splitTextToSize(block.heading, contentWidth);
        ensureSpace(hLines.length * 5.5 + 8);
        pdf.setTextColor(11, 34, 77);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(11);
        pdf.text(hLines, marginX, cursorY);
        cursorY += hLines.length * 5.4 + 1.5;

        if (block.subheading) {
          const sLines = pdf.splitTextToSize(block.subheading, contentWidth);
          ensureSpace(sLines.length * 4.8 + 2);
          pdf.setTextColor(21, 94, 239);
          pdf.setFont('helvetica', 'bold');
          pdf.setFontSize(9.5);
          pdf.text(sLines, marginX, cursorY);
          cursorY += sLines.length * 4.6 + 2;
        }

        if (block.paragraphs) {
          block.paragraphs.forEach((para) => {
            const pLines = pdf.splitTextToSize(para, contentWidth);
            ensureSpace(pLines.length * 4.9 + 2.5);
            pdf.setTextColor(39, 50, 68);
            pdf.setFont('helvetica', 'normal');
            pdf.setFontSize(10);
            pdf.text(pLines, marginX, cursorY);
            cursorY += pLines.length * 4.9 + 2.5;
          });
        }

        if (block.bullets) {
          block.bullets.forEach((bullet) => {
            const bLines = pdf.splitTextToSize(`• ${bullet}`, contentWidth - 4);
            ensureSpace(bLines.length * 4.8 + 2);
            pdf.setTextColor(39, 50, 68);
            pdf.setFont('helvetica', 'normal');
            pdf.setFontSize(9.8);
            pdf.text(bLines, marginX + 2, cursorY);
            cursorY += bLines.length * 4.8 + 2;
          });
        }

        cursorY += 4;
      });
    }

    pdf.setFontSize(8.5);
    pdf.setTextColor(100, 116, 139);
    pdf.text(footerLabel, pageWidth / 2, pageHeight - 10, { align: 'center' });
  });

  pdf.save(fileName);
}

/**
 * Renders DOM A4 page nodes into an A4 PDF via html2canvas (preserves Devanagari/Hindi shaping cleanly).
 */
async function exportRenderedPagesPdf(
  elements: (HTMLElement | null)[],
  fileName: string
): Promise<void> {
  const validEls = elements.filter((el): el is HTMLElement => Boolean(el));
  if (validEls.length === 0) {
    throw new Error('No PDF pages available to export');
  }

  const [{ jsPDF }, html2canvasModule] = await Promise.all([
    import('jspdf'),
    import('html2canvas'),
  ]);
  const html2canvas = html2canvasModule.default;

  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  for (let i = 0; i < validEls.length; i++) {
    const el = validEls[i];
    const canvas = await html2canvas(el, {
      scale: 2,
      backgroundColor: '#ffffff',
      useCORS: true,
      logging: false,
    });
    const imgData = canvas.toDataURL('image/png');
    const imgWidth = pageWidth;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    if (i > 0) {
      pdf.addPage();
    }

    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;

    while (heightLeft > 1) {
      position -= pageHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }
  }

  pdf.save(fileName);
}

export interface EditorialPdfDocumentViewerProps {
  sectionId?: string;
  heading?: string;
  headerRightSlot?: React.ReactNode;
  showDownloadButton?: boolean;
  downloadButtonLabel?: string;
  preparingLabel?: string;
  fileName: string;
  sheetHeaderTitle: string;
  sheetHeaderSubtitle: string;
  pdfHeaderRightLabel: string;
  pdfChapterTitle: string;
  pdfFooterLabel: string;
  pages: PdfDocPage[];
  isHindi?: boolean;
  /** Optional negative horizontal margin classes to stretch the PDF edge-to-edge inside its parent card */
  fullBleedClassName?: string;
  /** Optional ref populated with the exact PDF download handler (used by secondary Download buttons) */
  downloadTriggerRef?: React.MutableRefObject<(() => void) | null>;
  className?: string;
}

export function EditorialPdfDocumentViewer({
  sectionId,
  heading,
  headerRightSlot,
  showDownloadButton = true,
  downloadButtonLabel = 'Download PDF',
  preparingLabel = 'Preparing PDF...',
  fileName,
  sheetHeaderTitle,
  sheetHeaderSubtitle,
  pdfHeaderRightLabel,
  pdfChapterTitle,
  pdfFooterLabel,
  pages,
  isHindi = false,
  fullBleedClassName,
  downloadTriggerRef,
  className,
}: EditorialPdfDocumentViewerProps) {
  const { toast } = useToast();
  const [downloading, setDownloading] = useState(false);
  const pageRefs = useRef<(HTMLElement | null)[]>([]);

  const handleDownloadPdf = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      if (isHindi) {
        await exportRenderedPagesPdf(pageRefs.current, fileName);
      } else {
        await exportVectorPdf({
          fileName,
          headerRightLabel: pdfHeaderRightLabel,
          chapterTitle: pdfChapterTitle,
          footerLabel: pdfFooterLabel,
          pages,
        });
      }

      toast({
        title: isHindi ? 'PDF डाउनलोड हो गया' : 'PDF Downloaded',
        description: isHindi
          ? `${fileName} आपके डिवाइस में सेव हो गया है।`
          : `${fileName} saved to your device.`,
      });
    } catch (err) {
      console.error('Failed to generate PDF:', err);
      toast({
        variant: 'destructive',
        title: isHindi ? 'डाउनलोड विफल' : 'Download Failed',
        description: isHindi
          ? 'अभी PDF तैयार नहीं हो सका। कृपया पुनः प्रयास करें।'
          : 'Could not generate PDF right now. Please try again.',
      });
    } finally {
      setDownloading(false);
    }
  };

  if (downloadTriggerRef) {
    downloadTriggerRef.current = () => {
      void handleDownloadPdf();
    };
  }

  return (
    <section id={sectionId} className={cn('scroll-mt-[148px] sm:scroll-mt-[156px]', className)}>
      {heading && (
        headerRightSlot ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2
              className={cn(
                'text-[17.5px] sm:text-[19.5px] font-[700] text-[#0B224D] dark:text-white leading-[1.35] text-left',
                isHindi && 'font-hindi'
              )}
            >
              {heading}
            </h2>
            <div className="shrink-0">{headerRightSlot}</div>
          </div>
        ) : (
          <h2
            className={cn(
              'text-[19px] sm:text-[22px] font-[700] text-[#0B224D] dark:text-white leading-[1.35] text-center',
              isHindi && 'font-hindi'
            )}
          >
            {heading}
          </h2>
        )
      )}

      {showDownloadButton && (
        <div className={cn('flex justify-center', heading ? 'mt-4' : 'mt-1')}>
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={downloading}
            className={cn(
              'inline-flex items-center justify-center gap-2 h-10 px-6 rounded-[6px] bg-[#155EEF] hover:bg-[#0E44B8] disabled:opacity-65 text-white text-[14px] font-[600] shadow-sm transition-colors cursor-pointer',
              isHindi && 'font-hindi'
            )}
          >
            <span>{downloading ? preparingLabel : downloadButtonLabel}</span>
            <Download className="w-4 h-4 shrink-0" />
          </button>
        </div>
      )}

      {/* ── FULL-WIDTH EMBEDDED PDF VIEWER FRAME (Edge-to-Edge, Ultra-Thin Vertical Scroll, No Horizontal Scroll) ── */}
      <div
        className={cn(
          showDownloadButton ? 'mt-5' : 'mt-4',
          'overflow-hidden border-y border-[#CBD5E1] dark:border-slate-700 bg-[#E6ECF5] dark:bg-slate-800/80',
          fullBleedClassName ? fullBleedClassName : 'border-x rounded-[6px]'
        )}
      >
        <div className="max-h-[82vh] min-h-[500px] overflow-y-auto overflow-x-hidden pdf-thin-scroll p-0 space-y-2.5 bg-[#E6ECF5] dark:bg-slate-800/80">
          {pages.map((pageBlock, pageIdx) => (
            <article
              key={`${pageBlock.title}-${pageBlock.pageNumber}`}
              ref={(el) => {
                pageRefs.current[pageIdx] = el;
              }}
              className={cn(
                'w-full bg-white text-[#1E293B] border-b border-[#CBD5E1] last:border-b-0 overflow-hidden',
                isHindi && 'font-hindi'
              )}
            >
              {/* IDL Education Brand Accent Bar */}
              <div className="h-[5px] w-full bg-[linear-gradient(to_right,#0B224D_0%,#155EEF_65%,#FACC15_100%)]" />

              {/* Sheet Header with IDL Logo + Title */}
              <div className="px-4 sm:px-8 pt-4 pb-3 border-b border-[#E2E8F0] flex items-center justify-between gap-3 sm:gap-4">
                <div className="flex items-center gap-2.5 shrink-0">
                  <img
                    src="/idllogo.png"
                    alt="IDL Education"
                    className="h-9 sm:h-11 w-auto object-contain"
                  />
                </div>
                <div className="text-right min-w-0">
                  <div className="text-[12px] sm:text-[13.5px] font-[700] text-[#0B224D] leading-snug break-words">
                    {sheetHeaderTitle}
                  </div>
                  <div className="text-[11px] sm:text-[12.5px] font-[600] text-[#475E82] truncate">
                    {sheetHeaderSubtitle}
                  </div>
                </div>
              </div>

              {/* Section / Exercise Bar + Page Number */}
              <div className="px-4 sm:px-8 pt-4 pb-2 flex items-center justify-between gap-3 border-b border-[#F1F5F9]">
                <span className="min-w-0 break-words text-[15.5px] sm:text-[18px] font-[700] text-[#0B224D] leading-snug">
                  {pageBlock.title}
                </span>
                <span className="text-[12.5px] sm:text-[14px] font-[700] text-[#155EEF] whitespace-nowrap shrink-0">
                  {isHindi ? `पृष्ठ: ${pageBlock.pageNumber}` : `Page: ${pageBlock.pageNumber}`}
                </span>
              </div>

              {/* Questions & Solutions Content (NCERT Solutions) */}
              {pageBlock.questions && pageBlock.questions.length > 0 && (
                <div className="px-4 sm:px-8 py-4 sm:py-5 space-y-5 text-[13.5px] sm:text-[14.5px] leading-[1.68] text-[#1E293B] min-w-0 break-words">
                  {pageBlock.questions.map((qItem) => (
                    <div key={qItem.number} className="min-w-0">
                      <p className="font-[700] text-[#0B224D] leading-[1.55] break-words">
                        {qItem.number}. {qItem.question}
                      </p>
                      <p className="mt-1.5 font-[600] text-[#155EEF]">
                        Solution:
                      </p>
                      <div className="mt-1 space-y-1.5 text-[#334155] min-w-0">
                        {qItem.solutionParagraphs.map((para, pIdx) => (
                          <p key={pIdx} className="leading-[1.66] text-[#334155] font-[400] break-words">
                            {para}
                          </p>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Structured Notes Content (CBSE Notes PDF View) */}
              {pageBlock.noteBlocks && pageBlock.noteBlocks.length > 0 && (
                <div className="px-4 sm:px-8 py-4 sm:py-5 space-y-5 text-[13.5px] sm:text-[14.5px] leading-[1.68] text-[#1E293B] min-w-0 break-words">
                  {pageBlock.noteBlocks.map((block, bIdx) => (
                    <div key={`${block.heading}-${bIdx}`} className="space-y-2 min-w-0">
                      <h3 className="text-[15px] sm:text-[16.5px] font-[700] text-[#0B224D] leading-[1.4] break-words">
                        {block.heading}
                      </h3>
                      {block.subheading && (
                        <p className="text-[13px] sm:text-[13.5px] font-[600] text-[#155EEF] leading-[1.45] break-words">
                          {block.subheading}
                        </p>
                      )}
                      {block.paragraphs &&
                        block.paragraphs.map((para, pIdx) => (
                          <p key={pIdx} className="leading-[1.68] text-[#334155] font-[400] break-words">
                            {para}
                          </p>
                        ))}
                      {block.bullets && block.bullets.length > 0 && (
                        <ul className="list-disc pl-5 space-y-1.5 text-[#334155] marker:text-[#155EEF]">
                          {block.bullets.map((bullet, bulletIdx) => (
                            <li key={bulletIdx} className="leading-[1.65] font-[400] break-words">
                              {bullet}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Subtle Page Footer */}
              <div className="px-4 sm:px-8 py-3 border-t border-[#F1F5F9] text-center text-[11px] sm:text-[11.5px] text-[#64748B]">
                {pdfFooterLabel}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
