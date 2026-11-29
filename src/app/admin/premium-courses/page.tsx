'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { getPremiumCourseLibrary } from '@/app/actions/premium-courses';
import type { TPremiumLibraryClass } from '@/app/actions/types';
import { useToast } from '@/hooks/use-toast';
import { LibraryBuilder } from '@/app/admin/free-courses/library-builder';

export default function AdminPremiumCoursesPage() {
  const [library, setLibrary] = useState<TPremiumLibraryClass[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchLibrary = useCallback(async () => {
    setLoading(true);
    const res = await getPremiumCourseLibrary();
    if (res.success && res.data) {
      setLibrary(res.data);
    } else {
      toast({
        variant: 'destructive',
        title: 'Error loading classes',
        description: res.message || 'Could not load premium course library.',
      });
    }
    setLoading(false);
  }, [toast]);

  useEffect(() => {
    fetchLibrary();
  }, [fetchLibrary]);

  return (
    <div className="pb-12 max-w-6xl mx-auto">
      <LibraryBuilder
        mode="premium"
        library={library}
        loading={loading}
        onRefresh={fetchLibrary}
      />
    </div>
  );
}
