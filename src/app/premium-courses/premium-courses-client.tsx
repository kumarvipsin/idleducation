'use client';

import React from 'react';
import { CourseLibraryWorkspace } from '@/components/course-library/course-library-workspace';
import type { TPremiumLibraryClass } from '@/app/actions/types';

interface PremiumCoursesClientProps {
  library: TPremiumLibraryClass[];
}

export function PremiumCoursesClient({ library }: PremiumCoursesClientProps) {
  return <CourseLibraryWorkspace mode="premium" library={library} />;
}
