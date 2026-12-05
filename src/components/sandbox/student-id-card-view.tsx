'use client';

import React, { useRef, useState } from 'react';
import { Dancing_Script } from 'next/font/google';
import {
  Download,
  Globe,
  Mail,
  MapPin,
  Phone,
  Printer,
  RotateCw,
  User,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  formatDateShort,
  formatDobForIdCard,
  type SandboxAdmissionRecord,
  type SandboxIdCardRecord,
} from '@/lib/sandbox-erp-store';
import {
  generateTwoSidedIdCardPdf,
  renderBackCardCanvas,
  renderFrontCardCanvas,
  type ContactIconKey,
  type StudentIdCardExportData,
} from '@/app/student-id-card/id-card-export';

const authorizedSignatureFont = Dancing_Script({
  subsets: ['latin'],
  weight: '700',
  display: 'swap',
});

export function formatIdBranchDisplay(rawBranch: string): string {
  const primary = (rawBranch || '').split(',')[0].trim();
  if (!primary) return '—';
  const cleaned = primary
    .replace(/\s*[-–—]?\s*\(?\s*branch\s*\)?\.?$/i, '')
    .trim();
  return cleaned || primary;
}

export function formatIdDisplayName(rawName: string): string {
  const trimmed = (rawName || '').trim();
  if (!trimmed) return '—';
  return trimmed
    .toLowerCase()
    .split(/\s+/)
    .map((word) => word.replace(/(^|[.\-'])([a-z])/g, (_, sep, ch) => `${sep}${ch.toUpperCase()}`))
    .join(' ');
}

export function formatIdPhoneParts(rawPhone: string): { code: string; number: string } {
  const trimmed = (rawPhone || '').trim();
  if (!trimmed) return { code: '+91', number: '—' };
  let number = trimmed;
  if (/^\+91/.test(number)) {
    number = number.replace(/^\+91[\s-]*/, '').trim();
  } else if (/^91[\s-]?\d{10}$/.test(number)) {
    number = number.replace(/^91[\s-]*/, '').trim();
  }
  return { code: '+91', number: number || '—' };
}

export const BACK_TERMS = [
  'This card must be presented for entry to offline classes and test sessions.',
  'This card is non-transferable and remains the property of IDL Education.',
  'Any misuse, alteration or unauthorized use may result in cancellation of card privileges.',
  'In case of loss, please inform the administration immediately.',
  'Students must carry this card during academic activities at the institute.',
];

export const BACK_CONTACT_ITEMS: {
  label: string;
  value: string;
  icon: typeof MapPin;
  iconKey: ContactIconKey;
}[] = [
  { label: 'Address', value: 'Y-1/6A, Budh Vihar, Phase-1, Delhi – 110086', icon: MapPin, iconKey: 'address' },
  { label: 'Landline', value: '011-45035713', icon: Phone, iconKey: 'phone' },
  { label: 'Email', value: 'info@idleducation.in', icon: Mail, iconKey: 'email' },
  { label: 'Website', value: 'idleducation.in', icon: Globe, iconKey: 'website' },
];

const CODE39_PATTERNS: Record<string, string> = {
  '0': '000110100', '1': '100100001', '2': '001100001', '3': '101100000',
  '4': '000110001', '5': '100100000', '6': '001110000', '7': '000100101',
  '8': '100100100', '9': '001100100', 'A': '100001001', 'B': '001001001',
  'C': '101001000', 'D': '000011001', 'E': '100011000', 'F': '001011000',
  'G': '000001101', 'H': '100001100', 'I': '001001100', 'J': '000011100',
  'K': '100000011', 'L': '001000011', 'M': '101000010', 'N': '000010011',
  'O': '100010010', 'P': '001010010', 'Q': '000000111', 'R': '100000110',
  'S': '001000110', 'T': '000010110', 'U': '110000001', 'V': '011000001',
  'W': '111000000', 'X': '010010001', 'Y': '110010000', 'Z': '011010000',
  '-': '010000101', '.': '110000100', ' ': '011000100', '$': '010101000',
  '/': '010100010', '+': '010001010', '%': '000101010', '*': '010010100',
};

export function generateCode39Bars(text: string) {
  const clean = '*' + (text || 'IDL2026').toUpperCase().replace(/[^0-9A-Z\-. $/+%]/g, '') + '*';
  const narrow = 1;
  const wide = 2.2;
  const gap = 1;
  let currentX = 4;
  const bars: { x: number; width: number }[] = [];

  for (let i = 0; i < clean.length; i++) {
    const pattern = CODE39_PATTERNS[clean[i]] || CODE39_PATTERNS['-'];
    for (let j = 0; j < 9; j++) {
      const isBar = j % 2 === 0;
      const width = pattern[j] === '1' ? wide : narrow;
      if (isBar) {
        bars.push({ x: currentX, width });
      }
      currentX += width;
    }
    currentX += gap;
  }
  currentX += 4;
  return { bars, totalWidth: currentX };
}

function Code39BarcodeSvg({
  bars,
  totalWidth,
  height,
  fill = '#0A225C',
}: {
  bars: { x: number; width: number }[];
  totalWidth: number;
  height: number;
  fill?: string;
}) {
  return (
    <svg
      viewBox={`0 0 ${totalWidth} ${height}`}
      width="100%"
      height={height}
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
      style={{ display: 'block' }}
    >
      {bars.map((bar, idx) => (
        <rect key={idx} x={bar.x} y={0} width={bar.width} height={height} fill={fill} />
      ))}
    </svg>
  );
}

export function resolveIdCardRecord(
  idCard?: SandboxIdCardRecord | null,
  admission?: SandboxAdmissionRecord | null
): SandboxIdCardRecord | null {
  if (idCard) {
    return {
      ...idCard,
      dob: idCard.dob || (admission ? formatDobForIdCard(admission.dob) : '—'),
      joiningDate:
        idCard.joiningDate || (admission?.joiningDate ? formatDobForIdCard(admission.joiningDate) : '—'),
      photoDataUrl: idCard.photoDataUrl || admission?.photoDataUrl || null,
    };
  }
  if (!admission) return null;
  return {
    studentUniqueId: admission.studentUniqueId,
    studentName: admission.studentName,
    fatherName: admission.fatherName,
    applyFor: admission.classDivision ? `${admission.className} (${admission.classDivision})` : admission.className,
    classCourse: `${admission.className} (${admission.batchName})`,
    branch: admission.branchName,
    dob: formatDobForIdCard(admission.dob),
    joiningDate: formatDobForIdCard(admission.joiningDate),
    phone: admission.phone || admission.fatherPhone,
    bloodGroup: admission.bloodGroup || 'O+',
    validTill: formatDateShort(admission.validTillDate),
    photoDataUrl: admission.photoDataUrl || null,
    generatedAt: admission.createdAt,
  };
}

export const CARD_SHELL_STYLE: React.CSSProperties = {
  width: 320,
  height: 510,
  borderRadius: 22,
  fontFamily: "var(--font-sans), 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
  backgroundColor: '#FFFFFF',
  border: '1px solid rgba(10, 34, 92, 0.14)',
  boxSizing: 'border-box',
  position: 'relative',
  overflow: 'hidden',
  userSelect: 'none',
};

export function IdCardFaces({
  card,
  side,
  portraitAspectRatio,
  onPhotoLoad,
}: {
  card: SandboxIdCardRecord;
  side: 'front' | 'back';
  portraitAspectRatio: number | null;
  onPhotoLoad?: (ratio: number) => void;
}) {
  const studentName = card.studentName || '';
  const studentId = card.studentUniqueId || '';
  const fatherName = card.fatherName || '';
  const applyFor = card.applyFor || '';
  const classCourse = card.classCourse || '';
  const dob = card.dob || '—';
  const joiningDate = card.joiningDate || '—';
  const phoneParts = formatIdPhoneParts(card.phone || '');
  const barcodeData = generateCode39Bars(studentId);

  const portraitInnerSize = 91;
  const portraitImgStyle: React.CSSProperties = (() => {
    if (!portraitAspectRatio || !Number.isFinite(portraitAspectRatio) || portraitAspectRatio <= 0) {
      return {
        width: portraitInnerSize,
        height: portraitInnerSize,
        objectFit: 'cover',
        objectPosition: 'center top',
        display: 'block',
      };
    }
    if (portraitAspectRatio >= 1) {
      const scaledWidth = Math.round(portraitInnerSize * portraitAspectRatio);
      return {
        position: 'absolute',
        top: 0,
        left: Math.round((portraitInnerSize - scaledWidth) / 2),
        width: scaledWidth,
        height: portraitInnerSize,
        maxWidth: 'none',
        maxHeight: 'none',
        display: 'block',
      };
    }
    const scaledHeight = Math.round(portraitInnerSize / portraitAspectRatio);
    return {
      position: 'absolute',
      left: 0,
      top: Math.round((portraitInnerSize - scaledHeight) * 0.22),
      width: portraitInnerSize,
      height: scaledHeight,
      maxWidth: 'none',
      maxHeight: 'none',
      display: 'block',
    };
  })();

  const infoFields: { label: string; value: React.ReactNode; isId?: boolean }[] = [
    { label: 'Admission No.', value: studentId || '—', isId: true },
    { label: 'Father Name', value: formatIdDisplayName(fatherName) },
    { label: 'Date of Birth', value: dob || '—' },
    { label: 'Blood Group', value: card.bloodGroup ? card.bloodGroup.toUpperCase() : '—' },
    {
      label: 'Phone No.',
      value:
        phoneParts.number === '—' ? (
          <span>—</span>
        ) : (
          <span style={{ fontVariantNumeric: 'tabular-nums' }}>
            <span>{phoneParts.code}</span>
            <span style={{ marginLeft: 5 }}>{phoneParts.number}</span>
          </span>
        ),
    },
    { label: 'Branch', value: formatIdBranchDisplay(card.branch) },
    { label: 'Join Date', value: joiningDate || '—' },
  ];

  if (side === 'back') {
    return (
      <div
        style={{
          height: '100%',
          backgroundColor: '#0A225C',
          color: '#FFFFFF',
          padding: '22px 22px 16px 22px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingBottom: 10,
            borderBottom: '1px solid rgba(255, 255, 255, 0.14)',
          }}
        >
          <img src="/idllogo-white.png" alt="IDL Education" style={{ width: 44, height: 29, display: 'block' }} />
          <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 3 }}>
            <span
              style={{
                fontSize: 10,
                fontWeight: 700,
                color: '#FFFFFF',
                letterSpacing: '0.07em',
                lineHeight: 1.15,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              2026–27
            </span>
            <span style={{ width: 22, height: 2, borderRadius: 1, backgroundColor: '#D4A024', display: 'block' }} />
          </div>
        </div>

        <div style={{ textAlign: 'left' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
            <span style={{ width: 2.5, height: 11, borderRadius: 2, backgroundColor: '#D4A024', display: 'block', flexShrink: 0 }} />
            <h4
              style={{
                margin: 0,
                fontSize: 9.5,
                fontWeight: 800,
                color: '#F2C14E',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                lineHeight: 1.25,
              }}
            >
              TERMS &amp; REGULATIONS
            </h4>
          </div>

          <div>
            {BACK_TERMS.map((term, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 6,
                  marginBottom: idx < BACK_TERMS.length - 1 ? 6 : 0,
                }}
              >
                <span
                  style={{
                    width: 12,
                    flexShrink: 0,
                    fontSize: 8.2,
                    fontWeight: 700,
                    color: '#93C5FD',
                    lineHeight: 1.45,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {idx + 1}.
                </span>
                <span style={{ flex: 1, fontSize: 8.2, color: '#FFFFFF', lineHeight: 1.45, fontWeight: 400 }}>
                  {term}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.055)',
            borderRadius: 10,
            padding: '11px 12px',
            border: '1px solid rgba(147, 197, 253, 0.2)',
            textAlign: 'left',
          }}
        >
          <p
            style={{
              margin: '0 0 8px 0',
              paddingBottom: 6,
              borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
              fontSize: 8.3,
              fontWeight: 800,
              color: '#F2C14E',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              lineHeight: 1.25,
            }}
          >
            IDL EDUCATION — CONTACT DETAILS
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 7.5 }}>
            {BACK_CONTACT_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                  <div
                    style={{
                      width: 16,
                      height: 16,
                      borderRadius: 4,
                      backgroundColor: 'rgba(242, 193, 78, 0.14)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      marginTop: 1,
                    }}
                  >
                    <Icon width={9.5} height={9.5} strokeWidth={2.2} style={{ color: '#F2C14E', display: 'block' }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <span
                      style={{
                        display: 'block',
                        fontSize: 6.8,
                        fontWeight: 700,
                        color: '#93C5FD',
                        textTransform: 'uppercase',
                        letterSpacing: '0.06em',
                        lineHeight: 1.2,
                      }}
                    >
                      {item.label}
                    </span>
                    <span
                      style={{
                        display: 'block',
                        fontSize: 8.6,
                        fontWeight: 600,
                        color: '#FFFFFF',
                        lineHeight: 1.35,
                        marginTop: 1,
                        wordBreak: 'break-word',
                      }}
                    >
                      {item.value}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.12)', paddingTop: 9, textAlign: 'center' }}>
          <p
            style={{
              margin: 0,
              fontSize: 8.3,
              fontWeight: 600,
              color: '#93C5FD',
              letterSpacing: '0.015em',
              lineHeight: 1.35,
            }}
          >
            Thank you for being a part of IDL Education.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div style={{ backgroundColor: '#FFFFFF', position: 'relative', zIndex: 10, boxSizing: 'border-box' }}>
        <div
          style={{
            margin: '0 22px',
            padding: '15px 0 4px 0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid rgba(10, 34, 92, 0.08)',
          }}
        >
          <img src="/idllogo.png" alt="IDL Education" style={{ width: 42, height: 42, display: 'block' }} />
          <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 3 }}>
            <span
              style={{
                fontSize: 10.5,
                fontWeight: 800,
                color: '#0A225C',
                letterSpacing: '0.07em',
                lineHeight: 1.15,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              2026–27
            </span>
            <span style={{ width: 24, height: 2, borderRadius: 1, backgroundColor: '#D4A024', display: 'block' }} />
          </div>
        </div>
      </div>

      <div style={{ position: 'absolute', top: 96, left: 0, right: 0, height: 92, zIndex: 5, pointerEvents: 'none' }}>
        <svg viewBox="0 0 320 92" width="100%" height="100%" preserveAspectRatio="none" style={{ display: 'block' }}>
          <path d="M-2,20 C105,46 215,46 322,20" stroke="#1D4ED8" strokeWidth="2.5" fill="none" />
          <path d="M-2,23 C105,49 215,49 322,23 L322,94 L-2,94 Z" fill="#0A225C" />
        </svg>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 68,
          left: 109,
          width: 102,
          height: 102,
          borderRadius: '50%',
          border: '3px solid #0A225C',
          padding: 2.5,
          backgroundColor: '#FFFFFF',
          boxShadow: '0 6px 16px rgba(10, 34, 92, 0.2)',
          boxSizing: 'border-box',
          zIndex: 15,
        }}
      >
        <div
          style={{
            width: 91,
            height: 91,
            borderRadius: '50%',
            overflow: 'hidden',
            backgroundColor: '#F1F5F9',
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {card.photoDataUrl ? (
            <img
              src={card.photoDataUrl}
              alt={studentName || 'Student'}
              onLoad={(e) => {
                const { naturalWidth, naturalHeight } = e.currentTarget;
                if (naturalWidth > 0 && naturalHeight > 0) {
                  onPhotoLoad?.(naturalWidth / naturalHeight);
                }
              }}
              style={portraitImgStyle}
            />
          ) : (
            <div style={{ textAlign: 'center' }}>
              <User style={{ width: 38, height: 38, color: '#94A3B8', margin: '0 auto' }} />
              <span style={{ fontSize: 7, color: '#64748B', fontWeight: 700, display: 'block', marginTop: 1 }}>
                PHOTO
              </span>
            </div>
          )}
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 178,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: '#0A225C',
          padding: '8px 22px 15px 22px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          zIndex: 10,
          boxSizing: 'border-box',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <h2
            style={{
              margin: 0,
              padding: '2px 0',
              fontSize: studentName.length > 20 ? 14 : studentName.length > 16 ? 15.5 : 17,
              fontWeight: 800,
              color: '#FFFFFF',
              textTransform: 'uppercase',
              letterSpacing: '0.035em',
              lineHeight: 1.28,
              whiteSpace: 'nowrap',
              overflowX: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {studentName || '\u00A0'}
          </h2>
          <p
            style={{
              margin: '2px 0 0 0',
              fontSize: 8.6,
              color: '#93C5FD',
              fontWeight: 600,
              letterSpacing: '0.055em',
              textTransform: 'uppercase',
              lineHeight: 1.38,
            }}
          >
            {[applyFor, classCourse].filter(Boolean).join(' • ') || '\u00A0'}
          </p>
          <div style={{ width: 36, height: 2, backgroundColor: '#D4A024', margin: '6px auto 2px auto', borderRadius: 2 }} />
        </div>

        <div style={{ width: '100%', textAlign: 'left', boxSizing: 'border-box' }}>
          {infoFields.map((field, idx) => (
            <React.Fragment key={field.label}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  minHeight: 24,
                  padding: '3px 0',
                  boxSizing: 'border-box',
                }}
              >
                <span
                  style={{
                    width: 80,
                    flexShrink: 0,
                    color: '#94A3B8',
                    fontWeight: 600,
                    fontSize: 9.2,
                    lineHeight: '15px',
                    padding: '1px 0',
                    letterSpacing: '0.02em',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {field.label}
                </span>
                <span
                  style={{
                    width: 12,
                    flexShrink: 0,
                    color: 'rgba(148, 163, 184, 0.65)',
                    fontWeight: 600,
                    fontSize: 9.2,
                    lineHeight: '15px',
                    padding: '1px 0',
                    textAlign: 'center',
                  }}
                >
                  :
                </span>
                <span
                  style={{
                    flex: 1,
                    minWidth: 0,
                    color: field.isId ? '#F2C14E' : '#FFFFFF',
                    fontWeight: field.isId ? 700 : 600,
                    fontSize: field.isId ? 10.2 : 9.6,
                    lineHeight: '15px',
                    padding: '1px 0',
                    fontFamily: field.isId
                      ? 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'
                      : 'inherit',
                    letterSpacing: field.isId ? '0.03em' : '0.01em',
                    whiteSpace: 'nowrap',
                    overflowX: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {field.value}
                </span>
              </div>
              {idx < infoFields.length - 1 && (
                <div style={{ height: 1, width: '100%', backgroundColor: 'rgba(255, 255, 255, 0.08)' }} />
              )}
            </React.Fragment>
          ))}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: 12,
            paddingTop: 10,
            borderTop: '1px solid rgba(255, 255, 255, 0.14)',
          }}
        >
          <div
            style={{
              padding: '4px 7px',
              width: 136,
              height: 32,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxSizing: 'border-box',
            }}
          >
            <Code39BarcodeSvg bars={barcodeData.bars} totalWidth={barcodeData.totalWidth} height={24} fill="#FFFFFF" />
          </div>

          <div
            style={{
              width: 118,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              flexShrink: 0,
            }}
          >
            <span
              style={{
                display: 'block',
                width: '100%',
                fontFamily: `${authorizedSignatureFont.style.fontFamily}, 'Snell Roundhand', 'Brush Script MT', cursive`,
                fontSize: 16,
                fontWeight: 700,
                color: '#34D399',
                letterSpacing: '0.02em',
                lineHeight: 1.22,
                padding: '1px 0',
                textAlign: 'center',
                whiteSpace: 'nowrap',
              }}
            >
              Amod Sharma
            </span>
            <div
              style={{
                width: 110,
                height: 1.25,
                backgroundColor: 'rgba(255, 255, 255, 0.28)',
                borderRadius: 1,
                margin: '2px auto 4px auto',
              }}
            />
            <span
              style={{
                fontSize: 6.5,
                color: '#94A3B8',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.07em',
                lineHeight: 1.1,
                display: 'block',
                textAlign: 'center',
              }}
            >
              AUTHORISED SIGNATORY
            </span>
          </div>
        </div>
      </div>
    </>
  );
}

export function buildCardExportData(
  card: SandboxIdCardRecord,
  sansFontFamily?: string
): StudentIdCardExportData {
  const barcodeData = generateCode39Bars(card.studentUniqueId);
  const phoneParts = formatIdPhoneParts(card.phone || '');
  return {
    studentName: card.studentName || '',
    studentId: card.studentUniqueId || '',
    fatherNameFormatted: formatIdDisplayName(card.fatherName || ''),
    applyFor: card.applyFor || '',
    classCourse: card.classCourse || '',
    branchFormatted: formatIdBranchDisplay(card.branch || ''),
    dob: card.dob || '—',
    joiningDate: card.joiningDate || '—',
    phoneCode: phoneParts.code,
    phoneNumber: phoneParts.number,
    bloodGroupFormatted: card.bloodGroup ? card.bloodGroup.toUpperCase() : '—',
    photoDataUrl: card.photoDataUrl,
    barcodeBars: barcodeData.bars,
    barcodeTotalWidth: barcodeData.totalWidth,
    terms: BACK_TERMS,
    contactItems: BACK_CONTACT_ITEMS.map(({ label, value, iconKey }) => ({ label, value, iconKey })),
    sansFontFamily:
      sansFontFamily || "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    signatureFontFamily: `${authorizedSignatureFont.style.fontFamily}, 'Dancing Script', cursive`,
  };
}

async function printTwoSidedIdCardFromCanvases(exportData: StudentIdCardExportData) {
  const [frontCanvas, backCanvas] = await Promise.all([
    renderFrontCardCanvas(exportData),
    renderBackCardCanvas(exportData),
  ]);
  const frontUrl = frontCanvas.toDataURL('image/png');
  const backUrl = backCanvas.toDataURL('image/png');

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    return;
  }

  doc.open();
  doc.write(`<!doctype html>
<html>
  <head>
    <title>${exportData.studentName} ID Card</title>
    <style>
      @page { size: 54mm 85.6mm; margin: 0; }
      html, body { margin: 0; padding: 0; background: #fff; }
      .page {
        width: 54mm;
        height: 85.6mm;
        display: flex;
        align-items: center;
        justify-content: center;
        page-break-after: always;
        break-after: page;
        overflow: hidden;
      }
      .page:last-child { page-break-after: auto; break-after: auto; }
      img { width: 54mm; height: 85.6mm; display: block; object-fit: contain; }
    </style>
  </head>
  <body>
    <div class="page"><img src="${frontUrl}" alt="Front" /></div>
    <div class="page"><img src="${backUrl}" alt="Back" /></div>
  </body>
</html>`);
  doc.close();

  const cleanup = () => {
    setTimeout(() => {
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    }, 500);
  };

  setTimeout(() => {
    iframe.contentWindow?.focus();
    iframe.contentWindow?.print();
    cleanup();
  }, 250);
}

/** Centered Read-Only Student ID Card Popup Dialog (Flip, Print, & 2-Page PVC PDF). */
export function StudentIdCardPopupDialog({
  card,
  open,
  onOpenChange,
}: {
  card: SandboxIdCardRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [cardSide, setCardSide] = useState<'front' | 'back'>('front');
  const [isBusy, setIsBusy] = useState(false);
  const [portraitAspectRatio, setPortraitAspectRatio] = useState<number | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setCardSide('front');
      setPortraitAspectRatio(null);
    }
    onOpenChange(nextOpen);
  };

  const resolveSansFont = () =>
    cardRef.current && typeof window !== 'undefined'
      ? window.getComputedStyle(cardRef.current).fontFamily
      : undefined;

  const handleDownloadPdf = async () => {
    if (!card) return;
    setIsBusy(true);
    try {
      const exportData = buildCardExportData(card, resolveSansFont());
      const pdf = await generateTwoSidedIdCardPdf(exportData);
      const safeFileBase = (card.studentName || 'Student').trim().replace(/\s+/g, '_');
      pdf.save(`${safeFileBase}_IDCard.pdf`);
    } finally {
      setIsBusy(false);
    }
  };

  const handlePrint = async () => {
    if (!card) return;
    setIsBusy(true);
    try {
      const exportData = buildCardExportData(card, resolveSansFont());
      await printTwoSidedIdCardFromCanvases(exportData);
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <Dialog open={open && Boolean(card)} onOpenChange={handleOpenChange}>
      <DialogContent
        hideCloseButton
        overlayClassName="z-[130]"
        className="z-[131] w-fit max-w-[95vw] rounded-2xl p-3 sm:p-4 bg-white dark:bg-slate-950 border border-slate-200/90 dark:border-slate-800 shadow-[0_25px_60px_-15px_rgba(15,23,42,0.28)] overflow-visible font-sans gap-0"
      >
        {card && (
          <div className="flex flex-col items-center gap-3">
            <DialogTitle className="sr-only">
              {card.studentName} Student ID Card
            </DialogTitle>

            {/* Centered Read-Only Card Stage */}
            <div
              style={{
                borderRadius: 22,
                boxShadow:
                  '0 18px 38px -12px rgba(10, 34, 92, 0.34), 0 4px 14px rgba(10, 34, 92, 0.14)',
              }}
            >
              <div ref={cardRef} style={CARD_SHELL_STYLE}>
                <IdCardFaces
                  card={card}
                  side={cardSide}
                  portraitAspectRatio={portraitAspectRatio}
                  onPhotoLoad={setPortraitAspectRatio}
                />
              </div>
            </div>

            {/* Right-Aligned Read-Only Actions (Flip, Print & PDF Download) */}
            <div className="w-full flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCardSide((s) => (s === 'front' ? 'back' : 'front'))}
                title={cardSide === 'front' ? 'Flip to Back' : 'Flip to Front'}
                className="h-8 px-3 rounded-full text-xs font-bold gap-1.5 cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>Flip</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isBusy}
                onClick={handlePrint}
                className="h-8 px-3 rounded-full text-xs font-bold gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print</span>
              </Button>

              <Button
                type="button"
                size="sm"
                disabled={isBusy}
                onClick={handleDownloadPdf}
                title="Download 2-Page PVC PDF"
                className="h-8 px-3.5 rounded-full text-xs font-bold gap-1.5 bg-[#0B2A6F] hover:bg-[#071d4d] text-white cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>PDF</span>
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
