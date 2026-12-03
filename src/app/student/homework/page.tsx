'use client';

import Link from 'next/link';
import { ArrowRight, NotebookPen } from 'lucide-react';

export default function StudentHomeworkPage() {
  return (
    <div className="w-full max-w-6xl mx-auto antialiased">
      <div className="bg-white border border-[#E8EDF3] rounded-xl shadow-[0_1px_2px_rgba(11,27,67,0.03)] overflow-hidden">
        <div className="px-5 py-4 sm:px-7 border-b border-[#E8EDF3]">
          <div className="min-w-0">
            <h1 className="text-[15.5px] sm:text-base font-semibold tracking-tight text-[#0B1B43]">
              My Homework
            </h1>
            <p className="text-[13px] text-[#64748B] mt-0.5">
              View assigned homework, practice sheets, and submission updates.
            </p>
          </div>
        </div>

        <div className="p-5 sm:p-7">
          <div className="min-h-[260px] sm:min-h-[290px] rounded-lg border border-[#E8EDF3] bg-[#F8FAFC]/55 px-6 py-10 flex flex-col items-center justify-center text-center">
            <div className="w-11 h-11 rounded-xl border border-[#DBEAFE] bg-[#EEF4FF] text-[#1D4ED8] flex items-center justify-center mb-3.5">
              <NotebookPen className="w-5 h-5" />
            </div>
            <h2 className="text-[15px] sm:text-base font-semibold text-[#0B1B43]">
              No Homework Assigned Yet
            </h2>
            <p className="text-[13px] text-[#64748B] mt-1 max-w-md leading-relaxed">
              Your class homework assignments and practice sheets will appear here once assigned.
            </p>
            <Link
              href="/student/study-plan"
              className="mt-4 h-9 px-4 rounded-lg border border-[#DBEAFE] bg-[#EEF4FF]/80 hover:bg-[#E0ECFF] text-[#1D4ED8] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <span>Go to My Studyplan</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
