import type { LessonQuiz } from "@/types/quiz";

export const episode15Quiz: LessonQuiz = {
  lessonIdPattern: /episode-15/i,
  title: "Episode 15 — NetflixGPT Core Quiz",
  subtitle: "Hooks, routing, forms, and API integration",
  questions: [
    {
      id: "q1",
      question: "Which hook manages form input state in functional components?",
      options: [
        { id: "a", label: "useState" },
        { id: "b", label: "useMemo only" },
        { id: "c", label: "useLayoutEffect only" },
        { id: "d", label: "useId for all inputs" },
      ],
      correctOptionId: "a",
      explanation: "useState holds controlled input values; onChange updates state on each keystroke.",
    },
    {
      id: "q2",
      question: "What is React Router used for?",
      options: [
        { id: "a", label: "Client-side navigation and route-based UI in SPAs" },
        { id: "b", label: "Database queries" },
        { id: "c", label: "CSS bundling" },
        { id: "d", label: "Unit testing" },
      ],
      correctOptionId: "a",
      explanation: "React Router maps URLs to components without full page reloads in single-page apps.",
    },
    {
      id: "q3",
      question: "What is a controlled component?",
      options: [
        { id: "a", label: "Form element whose value is driven by React state" },
        { id: "b", label: "A component that cannot receive props" },
        { id: "c", label: "A server-rendered only component" },
        { id: "d", label: "A lazy-loaded route" },
      ],
      correctOptionId: "a",
      explanation: "In controlled inputs, React state is the single source of truth for the input value.",
    },
    {
      id: "q4",
      question: "Why debounce search input when calling an API?",
      options: [
        { id: "a", label: "To reduce excessive API calls while the user is still typing" },
        { id: "b", label: "To disable React rendering" },
        { id: "c", label: "To fix CORS permanently" },
        { id: "d", label: "To replace useEffect" },
      ],
      correctOptionId: "a",
      explanation: "Debouncing waits until the user pauses typing before firing the search request.",
    },
    {
      id: "q5",
      question: "What does useRef persist across renders without causing re-renders?",
      options: [
        { id: "a", label: "A mutable .current value (DOM refs, timers, previous values)" },
        { id: "b", label: "Global Redux state" },
        { id: "c", label: "CSS class names" },
        { id: "d", label: "Route parameters only" },
      ],
      correctOptionId: "a",
      explanation: "useRef holds a stable object; updating .current does not trigger a re-render.",
    },
  ],
};
