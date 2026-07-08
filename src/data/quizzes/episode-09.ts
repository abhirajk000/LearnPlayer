import type { LessonQuiz } from "@/types/quiz";

export const episode09Quiz: LessonQuiz = {
  lessonIdPattern: /episode-09/i,
  title: "Episode 09 — Optimising Our App Quiz",
  subtitle: "Lazy loading, Suspense, and code splitting",
  questions: [
    {
      id: "q1",
      question: "Why use React.lazy()?",
      options: [
        { id: "a", label: "To load components only when needed, reducing initial bundle size" },
        { id: "b", label: "To replace useState" },
        { id: "c", label: "To disable React DevTools" },
        { id: "d", label: "To convert class components to functions automatically" },
      ],
      correctOptionId: "a",
      explanation: "lazy() dynamically imports components on demand, improving initial load time and memory usage.",
    },
    {
      id: "q2",
      question: "What does the Suspense `fallback` prop do?",
      options: [
        { id: "a", label: "Shows UI while lazy-loaded content is loading" },
        { id: "b", label: "Catches JavaScript errors in children" },
        { id: "c", label: "Replaces Redux store" },
        { id: "d", label: "Enables server-side rendering only" },
      ],
      correctOptionId: "a",
      explanation: "Suspense displays the fallback (spinner, shimmer, etc.) until the lazy component's import promise resolves.",
    },
    {
      id: "q3",
      question: "What is code splitting?",
      options: [
        { id: "a", label: "Dividing CSS into multiple files only" },
        { id: "b", label: "Breaking the JS bundle into smaller chunks loaded on demand" },
        { id: "c", label: "Splitting React into two frameworks" },
        { id: "d", label: "Deleting unused npm packages" },
      ],
      correctOptionId: "b",
      explanation: "Code splitting loads only essential code upfront and fetches other chunks when routes or features need them.",
    },
    {
      id: "q4",
      question: "What is a disadvantage of code splitting?",
      options: [
        { id: "a", label: "Faster initial load" },
        { id: "b", label: "More network requests and added complexity" },
        { id: "c", label: "Smaller bundles" },
        { id: "d", label: "Better user experience on fast networks only" },
      ],
      correctOptionId: "b",
      explanation: "Splitting adds complexity and extra HTTP requests, which can hurt performance on slow connections.",
    },
    {
      id: "q5",
      question: "When might you use `startTransition` with Suspense?",
      options: [
        { id: "a", label: "To keep the current UI visible while a lazy update prepares in the background" },
        { id: "b", label: "To force synchronous rendering" },
        { id: "c", label: "To disable lazy loading" },
        { id: "d", label: "To replace useEffect" },
      ],
      correctOptionId: "a",
      explanation: "startTransition marks updates as non-urgent so React can show fallback without abruptly replacing interactive UI.",
    },
  ],
};
