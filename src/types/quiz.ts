export type QuizOption = {
  id: string;
  label: string;
};

export type QuizQuestion = {
  id: string;
  question: string;
  options: QuizOption[];
  correctOptionId: string;
  explanation: string;
};

export type LessonQuiz = {
  lessonIdPattern: RegExp;
  title: string;
  subtitle: string;
  questions: QuizQuestion[];
};
