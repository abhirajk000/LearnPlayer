import type { LessonQuiz } from "@/types/quiz";

export const episode06Quiz: LessonQuiz = {
  lessonIdPattern: /episode-06(?!\.)/i,
  title: "Episode 06 — Exploring the World Quiz",
  subtitle: "Architecture, useEffect, CORS, and async JavaScript",
  questions: [
    {
      id: "q1",
      question: "What is a key benefit of microservices architecture?",
      options: [
        { id: "a", label: "All code must live in one monolithic file" },
        { id: "b", label: "Services are small, independent, and can scale/deploy separately" },
        { id: "c", label: "No APIs are needed between services" },
        { id: "d", label: "It eliminates the need for databases" },
      ],
      correctOptionId: "b",
      explanation: "Microservices split an app into independent services that communicate via APIs, enabling flexible scaling.",
    },
    {
      id: "q2",
      question: "What is CORS?",
      options: [
        { id: "a", label: "A React hook for routing" },
        { id: "b", label: "A browser mechanism controlling cross-origin HTTP requests" },
        { id: "c", label: "A CSS preprocessor" },
        { id: "d", label: "A npm package manager" },
      ],
      correctOptionId: "b",
      explanation: "Cross-Origin Resource Sharing lets servers specify which origins may access their resources from the browser.",
    },
    {
      id: "q3",
      question: "What is Optional Chaining (`?.`) used for?",
      options: [
        { id: "a", label: "Creating new React components" },
        { id: "b", label: "Safely accessing nested properties without throwing if intermediate values are null/undefined" },
        { id: "c", label: "Bundling JavaScript files" },
        { id: "d", label: "Lazy loading routes" },
      ],
      correctOptionId: "b",
      explanation: "Optional chaining returns undefined instead of crashing when accessing properties on null or undefined.",
    },
    {
      id: "q4",
      question: "What is a Shimmer UI?",
      options: [
        { id: "a", label: "A loading placeholder that mimics the page layout while content loads" },
        { id: "b", label: "A dark mode theme" },
        { id: "c", label: "An error boundary component" },
        { id: "d", label: "A Redux middleware" },
      ],
      correctOptionId: "a",
      explanation: "Shimmer/skeleton UI improves perceived performance by showing a content-shaped placeholder during loading.",
    },
    {
      id: "q5",
      question: "Why use `await data.json()` after fetch?",
      options: [
        { id: "a", label: "To compress the response" },
        { id: "b", label: "To parse the Response body into a JavaScript object" },
        { id: "c", label: "To cancel the request" },
        { id: "d", label: "To enable CORS automatically" },
      ],
      correctOptionId: "b",
      explanation: "fetch returns a Response object. .json() parses the body as JSON and returns a Promise resolving to the parsed data.",
    },
  ],
};
