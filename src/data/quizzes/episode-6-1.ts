import type { LessonQuiz } from "@/types/quiz";

export const episode61Quiz: LessonQuiz = {
  lessonIdPattern: /episode-6-1/i,
  title: "Episode 6.1 — Swiggy API Quiz",
  subtitle: "API integration and fetching data in React",
  questions: [
    {
      id: "q1",
      question: "What HTTP method does fetch() use by default?",
      options: [
        { id: "a", label: "GET" },
        { id: "b", label: "POST" },
        { id: "c", label: "PUT" },
        { id: "d", label: "DELETE" },
      ],
      correctOptionId: "a",
      explanation: "fetch(url) without options defaults to a GET request.",
    },
    {
      id: "q2",
      question: "Where should API calls typically be made in a React app?",
      options: [
        { id: "a", label: "Inside useEffect or event handlers, not directly in render" },
        { id: "b", label: "Directly in the JSX return statement" },
        { id: "c", label: "Inside Redux reducers only" },
        { id: "d", label: "In CSS files" },
      ],
      correctOptionId: "a",
      explanation: "Side effects like fetching belong in useEffect or user-triggered handlers to avoid infinite re-fetch loops.",
    },
    {
      id: "q3",
      question: "What does a 404 status code mean?",
      options: [
        { id: "a", label: "Server error" },
        { id: "b", label: "Resource not found" },
        { id: "c", label: "Unauthorized" },
        { id: "d", label: "Success" },
      ],
      correctOptionId: "b",
      explanation: "404 Not Found means the requested URL or resource does not exist on the server.",
    },
    {
      id: "q4",
      question: "Why show a loading state while fetching API data?",
      options: [
        { id: "a", label: "To improve perceived UX while waiting for the network response" },
        { id: "b", label: "To disable React" },
        { id: "c", label: "To bypass CORS" },
        { id: "d", label: "To reduce bundle size" },
      ],
      correctOptionId: "a",
      explanation: "Loading indicators (shimmer, spinner) tell users data is on the way and prevent blank screens.",
    },
    {
      id: "q5",
      question: "What is JSON?",
      options: [
        { id: "a", label: "A lightweight data-interchange format used by most REST APIs" },
        { id: "b", label: "A React component type" },
        { id: "c", label: "A CSS preprocessor" },
        { id: "d", label: "A Git branch strategy" },
      ],
      correctOptionId: "a",
      explanation: "JSON (JavaScript Object Notation) is the standard format for API request/response bodies.",
    },
  ],
};
