'use client';

import { useEffect, useState } from 'react';
import { getPublicCourseOfferingsAction } from '@/app/actions/course-offerings';
import {
  buildDefaultCourseOfferingsCatalog,
  type CourseOfferingsCatalog,
} from '@/lib/course-offerings-config';

const CATALOG_EVENT = 'idl-course-offerings-updated';

let cachedCatalog: CourseOfferingsCatalog | null = null;
let cachedAt = 0;
let inFlightPromise: Promise<CourseOfferingsCatalog> | null = null;
const CACHE_TTL_MS = 15_000;

export function notifyCourseOfferingsUpdated(nextCatalog?: CourseOfferingsCatalog) {
  if (nextCatalog) {
    cachedCatalog = nextCatalog;
    cachedAt = Date.now();
  } else {
    cachedAt = 0;
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(CATALOG_EVENT));
  }
}

async function fetchCatalogCached(force = false): Promise<CourseOfferingsCatalog> {
  if (!force && cachedCatalog && Date.now() - cachedAt < CACHE_TTL_MS) {
    return cachedCatalog;
  }
  if (!force && inFlightPromise) {
    return inFlightPromise;
  }
  inFlightPromise = getPublicCourseOfferingsAction()
    .then((res) => {
      if (res.success && res.data) {
        cachedCatalog = res.data;
        cachedAt = Date.now();
        return res.data;
      }
      return buildDefaultCourseOfferingsCatalog();
    })
    .catch(() => buildDefaultCourseOfferingsCatalog())
    .finally(() => {
      inFlightPromise = null;
    });
  return inFlightPromise;
}

export function useCourseOfferingsCatalog(initialCatalog?: CourseOfferingsCatalog) {
  const [catalog, setCatalog] = useState<CourseOfferingsCatalog>(
    () => initialCatalog || cachedCatalog || buildDefaultCourseOfferingsCatalog()
  );

  useEffect(() => {
    if (initialCatalog) {
      cachedCatalog = initialCatalog;
      cachedAt = Date.now();
      setCatalog(initialCatalog);
      return;
    }

    let mounted = true;
    fetchCatalogCached().then((data) => {
      if (mounted) setCatalog(data);
    });

    const handleUpdate = () => {
      fetchCatalogCached(true).then((data) => {
        if (mounted) setCatalog(data);
      });
    };

    window.addEventListener(CATALOG_EVENT, handleUpdate);
    return () => {
      mounted = false;
      window.removeEventListener(CATALOG_EVENT, handleUpdate);
    };
  }, [initialCatalog]);

  return catalog;
}
