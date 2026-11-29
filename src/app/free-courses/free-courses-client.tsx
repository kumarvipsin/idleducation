'use client';

import React from 'react';
import { CourseLibraryWorkspace } from '@/components/course-library/course-library-workspace';
import type { TFreeLibraryClass } from '@/app/actions/types';

interface FreeCoursesClientProps {
  library: TFreeLibraryClass[];
}

export function FreeCoursesClient({ library }: FreeCoursesClientProps) {
  return <CourseLibraryWorkspace mode="free" library={library} />;
}
