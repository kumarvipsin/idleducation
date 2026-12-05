'use client';

export function StudentEmptyState({ title = 'No Data Found' }: { title?: string }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center py-16 text-center select-none">
      <div className="w-40 h-40 rounded-full bg-gradient-to-b from-[#EDEFFE] via-[#F5F7FE] to-transparent flex items-center justify-center">
        <svg
          width="116"
          height="104"
          viewBox="0 0 116 104"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Soft horizontal skeleton stripes behind folder */}
          <rect x="20" y="10" width="76" height="12" rx="6" fill="#DCE2EF" opacity="0.7" />
          <rect x="16" y="42" width="84" height="12" rx="6" fill="#DCE2EF" opacity="0.65" />
          <rect x="20" y="74" width="76" height="12" rx="6" fill="#DCE2EF" opacity="0.7" />

          {/* Back folder plate */}
          <path
            d="M27 25C27 22.7909 28.7909 21 31 21H52.5C54.2 21 55.7 21.9 56.5 23.3L59 27.5H85C87.2091 27.5 89 29.2909 89 31.5V66.5C89 68.7091 87.2091 70.5 85 70.5H31C28.7909 70.5 27 68.7091 27 66.5V25Z"
            fill="#8E96A8"
          />

          {/* Tilted white note inside folder */}
          <path
            d="M34 31.5L78 27L82 54L36 58L34 31.5Z"
            fill="#F8FAFC"
            stroke="#64748B"
            strokeWidth="1.2"
          />

          {/* Front folder flap */}
          <path
            d="M28.5 34.5C28.5 32.8431 29.8431 31.5 31.5 31.5H81.5C83.1569 31.5 84.5 32.8431 84.5 34.5L79.5 67.5C79.22 69.22 77.74 70.5 76 70.5H32C30.067 70.5 28.5 68.933 28.5 67V34.5Z"
            fill="#A6AEBF"
            stroke="#5E687D"
            strokeWidth="1.3"
          />

          {/* Small tab badge on folder */}
          <rect x="65" y="42" width="12" height="5" rx="1.5" fill="#6D778D" />

          {/* Floating document / slips */}
          <path d="M35 66L44 63L47 76L38 78L35 66Z" fill="#B6BED0" stroke="#64748B" strokeWidth="1" />
          <path d="M51 67H64L62 79H49L51 67Z" fill="#CBD2E1" stroke="#64748B" strokeWidth="1" />

          {/* Dotted trail & magnifier */}
          <path
            d="M65 76C71 79 77 77 80 71"
            stroke="#64748B"
            strokeWidth="1.2"
            strokeDasharray="2.5 2.5"
            strokeLinecap="round"
          />
          <circle cx="82" cy="64" r="6" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.2" />
          <path d="M86.5 68.5L92 74" stroke="#64748B" strokeWidth="1.8" strokeLinecap="round" />

          {/* Question mark accent */}
          <text
            x="16"
            y="68"
            fill="#94A3B8"
            fontSize="12"
            fontWeight="700"
            fontFamily="sans-serif"
          >
            ?
          </text>
        </svg>
      </div>
      <p className="mt-2 text-[13.5px] font-semibold text-[#111827]">{title}</p>
    </div>
  );
}
