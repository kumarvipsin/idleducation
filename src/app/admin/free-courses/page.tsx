'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { getFreeCourseLibrary } from '@/app/actions/free-courses';
import type { TFreeLibraryClass } from '@/app/actions/types';
import { useToast } from '@/hooks/use-toast';
import { LibraryBuilder } from './library-builder';

export default function AdminFreeCoursesPage() {
  const [library, setLibrary] = useState<TFreeLibraryClass[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchLibrary = useCallback(async () => {
    setLoading(true);
    const res = await getFreeCourseLibrary();
    if (res.success && res.data) {
      setLibrary(res.data);
    } else {
      toast({
        variant: 'destructive',
        title: 'Error loading classes',
        description: res.message || 'Could not load free course library.',
      });
    }
    setLoading(false);
  }, [toast]);

  useEffect(() => {
    fetchLibrary();
  }, [fetchLibrary]);

  return (
    <div className="pb-12 max-w-6xl mx-auto">
      <LibraryBuilder library={library} loading={loading} onRefresh={fetchLibrary} />
    </div>
  );
}
