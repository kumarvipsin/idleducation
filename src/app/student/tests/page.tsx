'use client';

import { useAuth } from '@/context/auth-context';
import { StudentProgressReportsSection } from '@/components/student/student-progress-reports';

export default function StudentTestsPage() {
  const { user, loading: authLoading } = useAuth();

  return (
    <div className="w-full max-w-6xl mx-auto antialiased">
      <StudentProgressReportsSection
        studentId={user?.uid}
        fallbackCreatedAt={(user as any)?.createdAt}
        authLoading={authLoading}
        title="My Test & Progress Reports"
        headerActionHref="/resources/test-series"
        headerActionLabel="Browse Test Series"
        emptyBrowseHref="/resources/test-series"
        emptyBrowseLabel="Explore Test Series"
      />
    </div>
  );
}
