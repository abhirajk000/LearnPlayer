import type { LessonQuiz } from "@/types/quiz";
import { episode01Quiz } from "@/data/quizzes/episode-01";
import { episode02Quiz } from "@/data/quizzes/episode-02";
import { episode03Quiz } from "@/data/quizzes/episode-03";
import { episode04Quiz } from "@/data/quizzes/episode-04";
import { episode05Quiz } from "@/data/quizzes/episode-05";
import { episode06Quiz } from "@/data/quizzes/episode-06";
import { episode61Quiz } from "@/data/quizzes/episode-6-1";
import { episode62Quiz } from "@/data/quizzes/episode-6-2";
import { episode07Quiz } from "@/data/quizzes/episode-07";
import { episode08Quiz } from "@/data/quizzes/episode-08";
import { episode09Quiz } from "@/data/quizzes/episode-09";
import { episode10Quiz } from "@/data/quizzes/episode-10";
import { episode11Quiz } from "@/data/quizzes/episode-11";
import { episode12Quiz } from "@/data/quizzes/episode-12";
import { episode13Quiz } from "@/data/quizzes/episode-13";
import { episode14Quiz } from "@/data/quizzes/episode-14";
import { episode15Quiz } from "@/data/quizzes/episode-15";
import { episode16Quiz } from "@/data/quizzes/episode-16";
import { extra01Quiz, extra02Quiz, extra03Quiz } from "@/data/quizzes/extra";
import { optional01Quiz, optional02Quiz, optional03Quiz } from "@/data/quizzes/optional";

const QUIZZES: LessonQuiz[] = [
  episode01Quiz,
  episode02Quiz,
  episode03Quiz,
  episode04Quiz,
  episode05Quiz,
  episode06Quiz,
  episode61Quiz,
  episode62Quiz,
  episode07Quiz,
  episode08Quiz,
  episode09Quiz,
  episode10Quiz,
  episode11Quiz,
  episode12Quiz,
  episode13Quiz,
  episode14Quiz,
  episode15Quiz,
  episode16Quiz,
  extra01Quiz,
  extra02Quiz,
  extra03Quiz,
  optional01Quiz,
  optional02Quiz,
  optional03Quiz,
];

export function getQuizForLesson(lessonId: string | undefined): LessonQuiz | null {
  if (!lessonId) return null;
  return QUIZZES.find((quiz) => quiz.lessonIdPattern.test(lessonId)) ?? null;
}

export function hasQuizForLesson(lessonId: string | undefined): boolean {
  return getQuizForLesson(lessonId) !== null;
}

export const QUIZ_COUNT = QUIZZES.length;
