'use client';
import { useEffect } from 'react';
import type { CourseId } from '@/types/curriculum';

/** Reflete o curso ativo em `<html data-course>` (o CSS troca as cores de destaque). */
export function useCourseTheme(course: CourseId): void {
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.course = course;
    return () => {
      delete root.dataset.course;
    };
  }, [course]);
}
