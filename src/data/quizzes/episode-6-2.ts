import type { LessonQuiz } from "@/types/quiz";

export const episode62Quiz: LessonQuiz = {
  lessonIdPattern: /episode-6-2/i,
  title: "Episode 6.2 — CORS Quiz",
  subtitle: "Cross-origin requests and browser security",
  questions: [
    {
      id: "q1",
      question: "What does CORS stand for?",
      options: [
        { id: "a", label: "Cross-Origin Resource Sharing" },
        { id: "b", label: "Component Oriented Rendering System" },
        { id: "c", label: "CSS Object Reference Syntax" },
        { id: "d", label: "Cached Origin Request Service" },
      ],
      correctOptionId: "a",
      explanation: "CORS is an HTTP-header mechanism that controls which origins can access resources from another origin.",
    },
    {
      id: "q2",
      question: "When does a browser enforce the same-origin policy?",
      options: [
        { id: "a", label: "When JavaScript makes cross-origin HTTP requests from the browser" },
        { id: "b", label: "When writing CSS" },
        { id: "c", label: "When running Node.js scripts on the server" },
        { id: "d", label: "When importing local images" },
      ],
      correctOptionId: "a",
      explanation: "Browsers block or restrict cross-origin requests unless the server sends proper CORS headers.",
    },
    {
      id: "q3",
      question: "Who must allow CORS for a browser fetch to succeed?",
      options: [
        { id: "a", label: "The server hosting the API" },
        { id: "b", label: "The React bundler only" },
        { id: "c", label: "The user's operating system" },
        { id: "d", label: "npm registry" },
      ],
      correctOptionId: "a",
      explanation: "The API server must respond with Access-Control-Allow-Origin (and related headers) to permit cross-origin access.",
    },
    {
      id: "q4",
      question: "Why might a CORS error appear in DevTools but the API works in Postman?",
      options: [
        { id: "a", label: "Postman is not a browser and does not enforce same-origin policy" },
        { id: "b", label: "Postman blocks all APIs" },
        { id: "c", label: "React disables fetch in production" },
        { id: "d", label: "JSON is invalid in browsers only" },
      ],
      correctOptionId: "a",
      explanation: "CORS is a browser security feature. Tools like Postman make requests without origin restrictions.",
    },
    {
      id: "q5",
      question: "What is a common development workaround for CORS during local testing?",
      options: [
        { id: "a", label: "Use a proxy server or browser extension that adds CORS headers in dev" },
        { id: "b", label: "Delete package-lock.json" },
        { id: "c", label: "Remove all useEffect hooks" },
        { id: "d", label: "Disable JavaScript in the browser" },
      ],
      correctOptionId: "a",
      explanation: "Dev proxies forward requests server-side or add headers so the browser allows local API testing.",
    },
  ],
};
