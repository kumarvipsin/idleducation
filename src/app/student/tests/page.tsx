'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { format } from 'date-fns';
import { ArrowRight, CalendarDays, FileCheck2 } from 'lucide-react';
import { useAuth } from '@/context/auth-context';
import { getStudentProgressReports } from '@/app/actions';
import { Skeleton } from '@/components/ui/skeleton';

interface StudentTestReportItem {
  id: string;
  month?: string;
  report?: string;
  createdAt?: string;
}

function formatCreatedAt(raw?: string): string {
  if (!raw) return '';
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return '';
  return format(parsed, 'dd MMM yyyy');
}

export default function StudentTestsPage() {
  const { user, loading: authLoading } = useAuth();
  const [reports, setReports] = useState<StudentTestReportItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    if (authLoading) return;
    if (!user?.uid) {
      setLoading(false);
      return;
    }

    const loadReports = async () => {
      setLoading(true);
      try {
        const res = await getStudentProgressReports(user.uid);
        if (!mounted) return;
        if (res?.success && Array.isArray(res.data)) {
          setReports(res.data as StudentTestReportItem[]);
        } else {
          setReports([]);
        }
      } catch {
        if (mounted) setReports([]);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void loadReports();
    return () => {
      mounted = false;
    };
  }, [user?.uid, authLoading]);

  return (
    <div className="w-full max-w-6xl mx-auto antialiased">
      <div className="bg-white border border-[#E8EDF3] rounded-xl shadow-[0_1px_2px_rgba(11,27,67,0.03)] overflow-hidden">
        <div className="px-5 py-4 sm:px-7 border-b border-[#E8EDF3] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-[15.5px] sm:text-base font-semibold tracking-tight text-[#0B1B43]">
              My Test
            </h1>
            <p className="text-[13px] text-[#64748B] mt-0.5">
              View scheduled tests, practice series, and performance evaluation reports.
            </p>
          </div>
          <Link
            href="/resources/test-series"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline shrink-0"
          >
            <span>Browse Test Series</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="p-5 sm:p-7">
          {loading ? (
            <div className="space-y-3">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : reports.length > 0 ? (
            <div className="rounded-lg border border-[#E8EDF3] divide-y divide-[#E8EDF3]">
              {reports.map((item) => {
                const dateLabel = formatCreatedAt(item.createdAt);
                return (
                  <div
                    key={item.id}
                    className="px-4 py-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-[#F8FAFC]/70 transition-colors"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="inline-flex items-center rounded-md bg-[#EEF4FF] border border-[#DBEAFE] px-2 py-0.5 text-[11px] font-semibold text-[#1D4ED8]">
                          {item.month || 'Evaluation Report'}
                        </span>
                        {dateLabel && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-[#64748B]">
                            <CalendarDays className="w-3 h-3 text-[#94A3B8]" />
                            {dateLabel}
                          </span>
                        )}
                      </div>
                      <p className="text-xs sm:text-[13px] text-[#0B1B43] leading-relaxed">
                        {item.report}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="min-h-[260px] sm:min-h-[290px] rounded-lg border border-[#E8EDF3] bg-[#F8FAFC]/55 px-6 py-10 flex flex-col items-center justify-center text-center">
              <div className="w-11 h-11 rounded-xl border border-[#DBEAFE] bg-[#EEF4FF] text-[#1D4ED8] flex items-center justify-center mb-3.5">
                <FileCheck2 className="w-5 h-5" />
              </div>
              <h2 className="text-[15px] sm:text-base font-semibold text-[#0B1B43]">
                No Test Reports Yet
              </h2>
              <p className="text-[13px] text-[#64748B] mt-1 max-w-md leading-relaxed">
                Your upcoming practice tests, chapter quizzes, and test performance evaluations will appear here.
              </p>
              <Link
                href="/resources/test-series"
                className="mt-4 h-9 px-4 rounded-lg border border-[#DBEAFE] bg-[#EEF4FF]/80 hover:bg-[#E0ECFF] text-[#1D4ED8] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <span>Explore Test Series</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
