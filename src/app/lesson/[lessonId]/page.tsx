import { curriculum } from '@/curriculum';
import { LessonPlayer } from '@/components/lessons/LessonPlayer';

export const dynamicParams = false;

export function generateStaticParams() {
  return [...curriculum.lessonsById.keys()].map((lessonId) => ({ lessonId }));
}

export default async function LessonPage({ params }: { params: Promise<{ lessonId: string }> }) {
  const { lessonId } = await params;
  return <LessonPlayer lessonId={lessonId} />;
}
