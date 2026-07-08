import type { LessonQuiz } from "@/types/quiz";

export const episode13Quiz: LessonQuiz = {
  lessonIdPattern: /episode-13/i,
  title: "Episode 13 — Time for the Test Quiz",
  subtitle: "Testing types, Jest, and React Testing Library",
  questions: [
    {
      id: "q1",
      question: "What is unit testing?",
      options: [
        { id: "a", label: "Testing one component or function in isolation" },
        { id: "b", label: "Testing the entire app in a real browser only" },
        { id: "c", label: "Testing CSS colors" },
        { id: "d", label: "Testing npm registry speed" },
      ],
      correctOptionId: "a",
      explanation: "Unit tests verify a single unit of code (function, component) works correctly on its own.",
    },
    {
      id: "q2",
      question: "What does React Testing Library encourage?",
      options: [
        { id: "a", label: "Testing implementation details like internal state variables" },
        { id: "b", label: "Testing from the user's perspective — roles, labels, and visible text" },
        { id: "c", label: "Avoiding all DOM queries" },
        { id: "d", label: "Only snapshot testing" },
      ],
      correctOptionId: "b",
      explanation: "RTL focuses on how users interact with the UI, not private component internals.",
    },
    {
      id: "q3",
      question: "What is Jest?",
      options: [
        { id: "a", label: "A JavaScript testing framework with test, expect, and describe APIs" },
        { id: "b", label: "A CSS framework" },
        { id: "c", label: "A React router" },
        { id: "d", label: "A bundler replacement for Parcel" },
      ],
      correctOptionId: "a",
      explanation: "Jest is Meta's test runner used with React — provides assertions, mocking, and snapshot support.",
    },
    {
      id: "q4",
      question: "What is E2E (End-to-End) testing?",
      options: [
        { id: "a", label: "Testing a single utility function" },
        { id: "b", label: "Testing complete user flows across the real application" },
        { id: "c", label: "Testing only package.json" },
        { id: "d", label: "Testing Git commits" },
      ],
      correctOptionId: "b",
      explanation: "E2E tests simulate real user journeys (search, cart, checkout) using tools like Cypress or Playwright.",
    },
    {
      id: "q5",
      question: "Which tools are commonly used together for React component tests?",
      options: [
        { id: "a", label: "Jest + React Testing Library" },
        { id: "b", label: "Parcel + Tailwind only" },
        { id: "c", label: "Redux + MongoDB" },
        { id: "d", label: "Git + ESLint only" },
      ],
      correctOptionId: "a",
      explanation: "Jest runs tests; React Testing Library renders components and queries the DOM for assertions.",
    },
  ],
};
