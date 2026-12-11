import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getJourney, getLesson, getProfile } from "@/lib/data";
import { LessonPlayer } from "@/components/lesson/LessonPlayer";

export async function generateMetadata({ params }: PageProps<"/lesson/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const lesson = await getLesson(slug);
  return { title: lesson?.title ?? "Lesson" };
}

export default async function LessonPage({ params }: PageProps<"/lesson/[slug]">) {
  const { slug } = await params;
  const [lesson, profile] = await Promise.all([getLesson(slug), getProfile()]);
  if (!lesson) notFound();
  // Lessons belong to a journey; use that journey even if it isn't the current one.
  const journey = await getJourney(lesson.path_slug);
  if (!journey) notFound();

  const index = journey.allLessons.findIndex((l) => l.id === lesson.id);
  const summary = journey.allLessons[index];
  if (!summary || summary.status === "locked") redirect("/");

  const course = journey.courses.find((c) => c.chapters.some((ch) => ch.id === lesson.chapter_id))!;
  const chapter = course.chapters.find((ch) => ch.id === lesson.chapter_id)!;
  const next = journey.allLessons[index + 1];

  return (
    <LessonPlayer
      key={lesson.slug}
      lesson={lesson}
      completed={summary.status === "completed"}
      chapterTitle={chapter.title}
      chapterLessons={chapter.lessons.map((l) => ({ id: l.id, status: l.status }))}
      nextSlug={next?.slug ?? null}
      energy={profile.energy}
    />
  );
}
