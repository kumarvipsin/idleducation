'use client';

import jsPDF from 'jspdf';

export const ID_CARD_WIDTH = 320;
export const ID_CARD_HEIGHT = 510;
export const ID_CARD_RADIUS = 22;
export const ID_CARD_EXPORT_SCALE = 4; // 1280 x 2040 px (~602 DPI on ISO CR80)
export const PVC_CARD_WIDTH_MM = 53.98;
export const PVC_CARD_HEIGHT_MM = 85.6;

export type ContactIconKey = 'address' | 'phone' | 'email' | 'website';

export interface StudentIdCardExportData {
  studentName: string;
  studentId: string;
  fatherNameFormatted: string;
  applyFor: string;
  classCourse: string;
  branchFormatted: string;
  dob: string;
  joiningDate: string;
  phoneCode: string;
  phoneNumber: string;
  bloodGroupFormatted: string;
  photoDataUrl?: string | null;
  barcodeBars: { x: number; width: number }[];
  barcodeTotalWidth: number;
  terms: string[];
  contactItems: { label: string; value: string; iconKey: ContactIconKey }[];
  sansFontFamily: string;
  signatureFontFamily: string;
}

const MONO_FONT_STACK = 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

async function loadImageAsset(src: string): Promise<HTMLImageElement | null> {
  if (!src) return null;
  return new Promise((resolve) => {
    const img = new Image();
    if (!src.startsWith('data:') && !src.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = async () => {
      try {
        if (typeof img.decode === 'function') {
          await img.decode();
        }
      } catch {
        // Already loaded via onload fallback
      }
      resolve(img.naturalWidth > 0 && img.naturalHeight > 0 ? img : null);
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function fitTextWithEllipsis(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string {
  const value = text || '';
  if (ctx.measureText(value).width <= maxWidth) return value;
  const ellipsis = '…';
  let lo = 0;
  let hi = value.length;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (ctx.measureText(value.slice(0, mid) + ellipsis).width <= maxWidth) {
      lo = mid;
    } else {
      hi = mid - 1;
    }
  }
  return lo > 0 ? `${value.slice(0, lo).trimEnd()}${ellipsis}` : ellipsis;
}

function wrapCanvasLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines?: number
): string[] {
  const words = (text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
      if (maxLines && lines.length === maxLines - 1) {
        const remaining = [current, ...words.slice(i + 1)].join(' ');
        lines.push(fitTextWithEllipsis(ctx, remaining, maxWidth));
        return lines;
      }
    }
  }
  lines.push(current);
  return lines;
}

function createExportCanvas(): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = ID_CARD_WIDTH * ID_CARD_EXPORT_SCALE;
  canvas.height = ID_CARD_HEIGHT * ID_CARD_EXPORT_SCALE;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not acquire 2D canvas context for ID card export.');
  }
  ctx.scale(ID_CARD_EXPORT_SCALE, ID_CARD_EXPORT_SCALE);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  return { canvas, ctx };
}

async function ensureFontsReady(data: StudentIdCardExportData) {
  if (typeof document !== 'undefined' && document.fonts) {
    await Promise.allSettled([
      document.fonts.load(`700 16px ${data.signatureFontFamily}`),
      document.fonts.load(`800 17px ${data.sansFontFamily}`),
      document.fonts.load(`600 10px ${data.sansFontFamily}`),
    ]);
    await document.fonts.ready;
  }
}

function drawContactIcon(
  ctx: CanvasRenderingContext2D,
  iconKey: ContactIconKey,
  cx: number,
  cy: number
) {
  const size = 9.5;
  const scale = size / 24;
  ctx.save();
  ctx.translate(cx - size / 2, cy - size / 2);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#F2C14E';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (typeof Path2D !== 'undefined') {
    if (iconKey === 'address') {
      ctx.stroke(
        new Path2D(
          'M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0'
        )
      );
      ctx.beginPath();
      ctx.arc(12, 10, 3, 0, Math.PI * 2);
      ctx.stroke();
    } else if (iconKey === 'phone') {
      ctx.stroke(
        new Path2D(
          'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z'
        )
      );
    } else if (iconKey === 'email') {
      ctx.stroke(new Path2D('M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z'));
      ctx.stroke(new Path2D('m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7'));
    } else if (iconKey === 'website') {
      ctx.beginPath();
      ctx.arc(12, 12, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.stroke(new Path2D('M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20'));
      ctx.beginPath();
      ctx.moveTo(2, 12);
      ctx.lineTo(22, 12);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/**
 * Renders the Front Side of the Student ID Card onto a 1280x2040 Canvas (4x scale)
 * with exact vertical centering so text never clips or overlaps horizontal separators.
 */
export async function renderFrontCardCanvas(
  data: StudentIdCardExportData
): Promise<HTMLCanvasElement> {
  await ensureFontsReady(data);
  const [logoImg, photoImg] = await Promise.all([
    loadImageAsset('/idllogo.png'),
    data.photoDataUrl ? loadImageAsset(data.photoDataUrl) : Promise.resolve(null),
  ]);

  const { canvas, ctx } = createExportCanvas();

  // Clip outer card to 22px rounded corners
  ctx.save();
  drawRoundedRectPath(ctx, 0, 0, ID_CARD_WIDTH, ID_CARD_HEIGHT, ID_CARD_RADIUS);
  ctx.clip();

  // Pure White Card Base
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, ID_CARD_WIDTH, ID_CARD_HEIGHT);

  // Header Logo (Top Left) + Academic Session (Top Right)
  if (logoImg) {
    ctx.drawImage(logoImg, 22, 15, 42, 42);
  }

  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#0A225C';
  ctx.font = `800 10.5px ${data.sansFontFamily}`;
  ctx.fillText('2026–27', 298, 33);

  ctx.fillStyle = '#D4A024';
  drawRoundedRectPath(ctx, 274, 41, 24, 2, 1);
  ctx.fill();

  // Subtle Header Divider
  ctx.fillStyle = 'rgba(10, 34, 92, 0.08)';
  ctx.fillRect(22, 61, 276, 1);

  // Architectural Wave Transition -> Deep Navy Body (matching SVG viewBox top: 96)
  ctx.beginPath();
  ctx.moveTo(-2, 119);
  ctx.bezierCurveTo(105, 145, 215, 145, 322, 119);
  ctx.lineTo(322, ID_CARD_HEIGHT + 2);
  ctx.lineTo(-2, ID_CARD_HEIGHT + 2);
  ctx.closePath();
  ctx.fillStyle = '#0A225C';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-2, 116);
  ctx.bezierCurveTo(105, 142, 215, 142, 322, 116);
  ctx.strokeStyle = '#1D4ED8';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Circular Portrait Badge (top: 68, left: 109, size: 102 -> center: 160, 119)
  const cx = 160;
  const cy = 119;
  ctx.save();
  ctx.shadowColor = 'rgba(10, 34, 92, 0.22)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, 51, 0, Math.PI * 2);
  ctx.fillStyle = '#0A225C';
  ctx.fill();
  ctx.restore();

  // White inner mat ring
  ctx.beginPath();
  ctx.arc(cx, cy, 48, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();

  // Inner circular photo clip (diameter 91 -> radius 45.5)
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 45.5, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#F1F5F9';
  ctx.fillRect(cx - 46, cy - 46, 92, 92);

  if (photoImg) {
    const ratio = photoImg.naturalWidth / photoImg.naturalHeight;
    const size = 91;
    const x0 = cx - size / 2;
    const y0 = cy - size / 2;
    if (ratio >= 1) {
      const scaledW = size * ratio;
      ctx.drawImage(photoImg, x0 + (size - scaledW) / 2, y0, scaledW, size);
    } else {
      const scaledH = size / ratio;
      ctx.drawImage(photoImg, x0, y0 + (size - scaledH) * 0.22, size, scaledH);
    }
  } else if (typeof Path2D !== 'undefined') {
    ctx.save();
    ctx.translate(cx - 19, cy - 21);
    ctx.scale(38 / 24, 38 / 24);
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke(new Path2D('M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2'));
    ctx.beginPath();
    ctx.arc(12, 7, 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#64748B';
    ctx.font = `700 7px ${data.sansFontFamily}`;
    ctx.fillText('PHOTO', cx, cy + 25);
  }
  ctx.restore();

  // Student Name & Course / Batch Header
  const upperName = (data.studentName || '').toUpperCase();
  const nameSize = upperName.length > 20 ? 14 : upperName.length > 16 ? 15.5 : 17;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 ${nameSize}px ${data.sansFontFamily}`;
  ctx.fillText(fitTextWithEllipsis(ctx, upperName, 276), 160, 196);

  const subText = [data.applyFor, data.classCourse].filter(Boolean).join(' • ').toUpperCase();
  ctx.fillStyle = '#93C5FD';
  ctx.font = `600 8.6px ${data.sansFontFamily}`;
  const subLines = wrapCanvasLines(ctx, subText, 276, 2);
  let cursorY = 214;
  for (const line of subLines) {
    ctx.fillText(line, 160, cursorY);
    cursorY += 11.5;
  }

  // Gold Accent Divider Bar
  const dividerY = subLines.length > 0 ? cursorY - 2 : 216;
  ctx.fillStyle = '#D4A024';
  drawRoundedRectPath(ctx, 142, dividerY, 36, 2, 1);
  ctx.fill();

  // Footer Coordinates (fixed from bottom to keep clean margin symmetry)
  const footerDividerY = 452;
  const rowsAreaTop = dividerY + 2;
  const rowHeight = 25;

  const detailRows: { label: string; isId?: boolean; value?: string; isPhone?: boolean }[] = [
    { label: 'Admission No.', value: data.studentId || '—', isId: true },
    { label: 'Father Name', value: data.fatherNameFormatted || '—' },
    { label: 'Date of Birth', value: data.dob || '—' },
    { label: 'Blood Group', value: data.bloodGroupFormatted || '—' },
    { label: 'Phone No.', isPhone: true },
    { label: 'Branch', value: data.branchFormatted || '—' },
    { label: 'Join Date', value: data.joiningDate || '—' },
  ];

  const totalRowsHeight = detailRows.length * rowHeight;
  const availableBand = footerDividerY - rowsAreaTop;
  const startY = rowsAreaTop + Math.max(8, Math.round((availableBand - totalRowsHeight) / 2));

  detailRows.forEach((row, idx) => {
    const rowTop = startY + idx * rowHeight;
    const rowMidY = rowTop + rowHeight / 2;

    // Label
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#94A3B8';
    ctx.font = `600 9.2px ${data.sansFontFamily}`;
    ctx.fillText(row.label, 22, rowMidY);

    // Colon aligned at exact vertical band
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.65)';
    ctx.font = `600 9.2px ${data.sansFontFamily}`;
    ctx.fillText(':', 108, rowMidY);

    // Value centered independently of separator line below
    ctx.textAlign = 'left';
    const valX = 114;
    const maxValW = 298 - valX;

    if (row.isPhone) {
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `600 9.6px ${data.sansFontFamily}`;
      ctx.fillText(data.phoneCode, valX, rowMidY);
      const codeWidth = ctx.measureText(data.phoneCode).width;
      const numX = valX + codeWidth + 5;
      ctx.fillText(fitTextWithEllipsis(ctx, data.phoneNumber, 298 - numX), numX, rowMidY);
    } else if (row.isId) {
      ctx.fillStyle = '#F2C14E';
      ctx.font = `700 10.2px ${MONO_FONT_STACK}`;
      ctx.fillText(fitTextWithEllipsis(ctx, row.value || '—', maxValW), valX, rowMidY);
    } else {
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `600 9.6px ${data.sansFontFamily}`;
      ctx.fillText(fitTextWithEllipsis(ctx, row.value || '—', maxValW), valX, rowMidY);
    }

    // Subtle row separator strictly below the row box (never collides with glyphs)
    if (idx < detailRows.length - 1) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.fillRect(22, rowTop + rowHeight - 0.5, 276, 0.75);
    }
  });

  // Footer Horizontal Divider
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.fillRect(22, footerDividerY, 276, 1);

  // White High-Contrast Code-39 Barcode Directly on Deep Navy (Bottom Left)
  const barcodeBoxX = 29;
  const barcodeBoxY = 467;
  const barcodeBoxW = 122;
  const barcodeBoxH = 24;
  ctx.fillStyle = '#FFFFFF';
  for (const bar of data.barcodeBars) {
    const bx = barcodeBoxX + (bar.x / data.barcodeTotalWidth) * barcodeBoxW;
    const bw = (bar.width / data.barcodeTotalWidth) * barcodeBoxW;
    ctx.fillRect(bx, barcodeBoxY, Math.max(0.4, bw), barcodeBoxH);
  }

  // Centered Handwritten Authorised Signature (Bottom Right)
  const sigCenterX = 239;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#34D399';
  ctx.font = `700 16px ${data.signatureFontFamily}`;
  ctx.fillText('Amod Sharma', sigCenterX, 471);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  drawRoundedRectPath(ctx, sigCenterX - 55, 483, 110, 1.25, 0.6);
  ctx.fill();

  ctx.fillStyle = '#94A3B8';
  ctx.font = `700 6.5px ${data.sansFontFamily}`;
  ctx.fillText('AUTHORISED SIGNATORY', sigCenterX, 491.5);

  ctx.restore();

  // Crisp subtle outer card edge matching screen border
  ctx.strokeStyle = 'rgba(10, 34, 92, 0.14)';
  ctx.lineWidth = 1;
  drawRoundedRectPath(ctx, 0.5, 0.5, ID_CARD_WIDTH - 1, ID_CARD_HEIGHT - 1, ID_CARD_RADIUS);
  ctx.stroke();

  return canvas;
}

/**
 * Renders the Back Side of the Student ID Card onto a 1280x2040 Canvas (4x scale)
 * with dynamic line wrapping and matched physical dimensions to the Front Side.
 */
export async function renderBackCardCanvas(
  data: StudentIdCardExportData
): Promise<HTMLCanvasElement> {
  await ensureFontsReady(data);
  const logoWhiteImg = await loadImageAsset('/idllogo-white.png');

  const { canvas, ctx } = createExportCanvas();

  ctx.save();
  drawRoundedRectPath(ctx, 0, 0, ID_CARD_WIDTH, ID_CARD_HEIGHT, ID_CARD_RADIUS);
  ctx.clip();

  // Deep Navy Background
  ctx.fillStyle = '#0A225C';
  ctx.fillRect(0, 0, ID_CARD_WIDTH, ID_CARD_HEIGHT);

  // Header
  if (logoWhiteImg) {
    ctx.drawImage(logoWhiteImg, 22, 22, 44, 29);
  }

  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 10px ${data.sansFontFamily}`;
  ctx.fillText('2026–27', 298, 32);

  ctx.fillStyle = '#D4A024';
  drawRoundedRectPath(ctx, 276, 40, 22, 2, 1);
  ctx.fill();

  const headerBottomY = 61;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.fillRect(22, headerBottomY, 276, 1);

  // Measure Terms Block Height
  ctx.font = `400 8.2px ${data.sansFontFamily}`;
  const termsLineH = 11.8;
  const wrappedTerms = data.terms.map((term, idx) => ({
    num: `${idx + 1}.`,
    lines: wrapCanvasLines(ctx, term, 258),
  }));
  const termsContentHeight =
    19 +
    wrappedTerms.reduce((acc, item, i) => {
      return acc + item.lines.length * termsLineH + (i < wrappedTerms.length - 1 ? 6 : 0);
    }, 0);

  // Measure Contact Panel Height
  const wrappedContacts = data.contactItems.map((item) => {
    ctx.font = `600 8.6px ${data.sansFontFamily}`;
    return {
      ...item,
      lines: wrapCanvasLines(ctx, item.value, 228),
    };
  });
  const panelPaddingY = 11;
  const panelHeaderH = 22;
  const contactGap = 8;
  const contactRowsHeight = wrappedContacts.reduce((acc, item, i) => {
    const textH = 9.5 + item.lines.length * 11.4;
    return acc + Math.max(20, textH) + (i < wrappedContacts.length - 1 ? contactGap : 0);
  }, 0);
  const contactPanelHeight = panelPaddingY * 2 + panelHeaderH + contactRowsHeight;

  // Footer Closing Line Bounds
  const closingDividerY = 472;
  const middleAvailable = closingDividerY - (headerBottomY + 1);
  const slack = Math.max(12, middleAvailable - termsContentHeight - contactPanelHeight);
  const gap = slack / 3;

  // 1. Draw TERMS & REGULATIONS
  const termsTop = headerBottomY + 1 + gap;
  ctx.fillStyle = '#D4A024';
  drawRoundedRectPath(ctx, 22, termsTop, 2.5, 11, 1.25);
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#F2C14E';
  ctx.font = `800 9.5px ${data.sansFontFamily}`;
  ctx.fillText('TERMS & REGULATIONS', 30.5, termsTop + 5.5);

  let termCursorY = termsTop + 19;
  wrappedTerms.forEach((item, idx) => {
    const firstLineMid = termCursorY + termsLineH / 2;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#93C5FD';
    ctx.font = `700 8.2px ${data.sansFontFamily}`;
    ctx.fillText(item.num, 22, firstLineMid);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `400 8.2px ${data.sansFontFamily}`;
    item.lines.forEach((line, lineIdx) => {
      ctx.fillText(line, 40, termCursorY + lineIdx * termsLineH + termsLineH / 2);
    });

    termCursorY += item.lines.length * termsLineH + (idx < wrappedTerms.length - 1 ? 6 : 0);
  });

  // 2. Draw Contact Details Outlined Panel
  const panelTop = termsTop + termsContentHeight + gap;
  drawRoundedRectPath(ctx, 22, panelTop, 276, contactPanelHeight, 10);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.055)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(147, 197, 253, 0.2)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#F2C14E';
  ctx.font = `800 8.3px ${data.sansFontFamily}`;
  ctx.fillText('IDL EDUCATION — CONTACT DETAILS', 34, panelTop + 16);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.fillRect(34, panelTop + 26, 252, 1);

  let contactY = panelTop + panelPaddingY + panelHeaderH;
  wrappedContacts.forEach((item, idx) => {
    // Icon Container
    drawRoundedRectPath(ctx, 34, contactY + 1, 16, 16, 4);
    ctx.fillStyle = 'rgba(242, 193, 78, 0.14)';
    ctx.fill();
    drawContactIcon(ctx, item.iconKey, 42, contactY + 9);

    // Label
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#93C5FD';
    ctx.font = `700 6.8px ${data.sansFontFamily}`;
    ctx.fillText(item.label.toUpperCase(), 58, contactY + 4.5);

    // Value lines
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `600 8.6px ${data.sansFontFamily}`;
    item.lines.forEach((line, lIdx) => {
      ctx.fillText(line, 58, contactY + 14.5 + lIdx * 11.4);
    });

    const rowH = Math.max(20, 9.5 + item.lines.length * 11.4);
    contactY += rowH + (idx < wrappedContacts.length - 1 ? contactGap : 0);
  });

  // 3. Draw Closing Message
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.fillRect(22, closingDividerY, 276, 1);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#93C5FD';
  ctx.font = `600 8.3px ${data.sansFontFamily}`;
  ctx.fillText('Thank you for being a part of IDL Education.', 160, 486);

  ctx.restore();

  // Subtle Outer Border
  ctx.strokeStyle = 'rgba(10, 34, 92, 0.14)';
  ctx.lineWidth = 1;
  drawRoundedRectPath(ctx, 0.5, 0.5, ID_CARD_WIDTH - 1, ID_CARD_HEIGHT - 1, ID_CARD_RADIUS);
  ctx.stroke();

  return canvas;
}

/**
 * Generates a real 2-page PDF (Page 1: Front Side, Page 2: Back Side) sized to exact
 * ISO CR80 PVC badge dimensions (53.98 x 85.60 mm).
 */
export async function generateTwoSidedIdCardPdf(data: StudentIdCardExportData): Promise<jsPDF> {
  const [frontCanvas, backCanvas] = await Promise.all([
    renderFrontCardCanvas(data),
    renderBackCardCanvas(data),
  ]);

  const frontImg = frontCanvas.toDataURL('image/png');
  const backImg = backCanvas.toDataURL('image/png');

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: [PVC_CARD_WIDTH_MM, PVC_CARD_HEIGHT_MM],
    compress: true,
  });

  // Page 1: Front Side
  pdf.addImage(frontImg, 'PNG', 0, 0, PVC_CARD_WIDTH_MM, PVC_CARD_HEIGHT_MM, 'id_front', 'FAST');

  // Page 2: Back Side (explicit portrait CR80 dimensions)
  pdf.addPage([PVC_CARD_WIDTH_MM, PVC_CARD_HEIGHT_MM], 'portrait');
  pdf.addImage(backImg, 'PNG', 0, 0, PVC_CARD_WIDTH_MM, PVC_CARD_HEIGHT_MM, 'id_back', 'FAST');

  return pdf;
}
