import type { LessonQuiz } from "@/types/quiz";

export const extra01Quiz: LessonQuiz = {
  lessonIdPattern: /extra-1/i,
  title: "Extra 01 — Machine Coding Quiz",
  subtitle: "React patterns for interviews and live coding",
  questions: [
    {
      id: "q1",
      question: "In machine coding rounds, what is often evaluated besides correctness?",
      options: [
        { id: "a", label: "Component structure, readability, edge cases, and UX" },
        { id: "b", label: "Only typing speed" },
        { id: "c", label: "Git commit message length" },
        { id: "d", label: "Number of npm packages used" },
      ],
      correctOptionId: "a",
      explanation: "Interviewers look at clean architecture, naming, handling loading/empty states, and working features.",
    },
    {
      id: "q2",
      question: "What is a good first step when building a UI from a mockup?",
      options: [
        { id: "a", label: "Break the screen into reusable components" },
        { id: "b", label: "Write all CSS first without JSX" },
        { id: "c", label: "Install every library available" },
        { id: "d", label: "Skip planning and code randomly" },
      ],
      correctOptionId: "a",
      explanation: "Component breakdown (Header, List, Card, Modal) keeps machine coding manageable in time limits.",
    },
    {
      id: "q3",
      question: "Why use keys when rendering a dynamic list in interviews?",
      options: [
        { id: "a", label: "Helps React reconcile list updates correctly" },
        { id: "b", label: "Required for CSS to work" },
        { id: "c", label: "Replaces useState" },
        { id: "d", label: "Only for class components" },
      ],
      correctOptionId: "a",
      explanation: "Stable unique keys prevent bugs when items are reordered, added, or removed.",
    },
    {
      id: "q4",
      question: "What is debouncing useful for in a search feature?",
      options: [
        { id: "a", label: "Limiting how often a filter/API runs while typing" },
        { id: "b", label: "Increasing bundle size" },
        { id: "c", label: "Disabling keyboard input" },
        { id: "d", label: "Replacing React Router" },
      ],
      correctOptionId: "a",
      explanation: "Debounce waits for a pause in input before running expensive filter logic.",
    },
    {
      id: "q5",
      question: "What does lifting state up help with?",
      options: [
        { id: "a", label: "Sharing state between sibling components via a common parent" },
        { id: "b", label: "Deleting props" },
        { id: "c", label: "Avoiding all re-renders forever" },
        { id: "d", label: "Running SQL queries" },
      ],
      correctOptionId: "a",
      explanation: "When two siblings need the same data, move state to their closest shared ancestor.",
    },
  ],
};

export const extra02Quiz: LessonQuiz = {
  lessonIdPattern: /extra-2/i,
  title: "Extra 02 — Advanced YouTube Features Quiz",
  subtitle: "Performance, infinite scroll, and advanced React",
  questions: [
    {
      id: "q1",
      question: "What is virtualized/infinite scrolling used for?",
      options: [
        { id: "a", label: "Rendering only visible list items for better performance with large datasets" },
        { id: "b", label: "Disabling scroll on the page" },
        { id: "c", label: "Replacing fetch API" },
        { id: "d", label: "CSS animation only" },
      ],
      correctOptionId: "a",
      explanation: "Windowing renders items in the viewport plus a buffer, keeping DOM nodes manageable.",
    },
    {
      id: "q2",
      question: "When should you use useCallback?",
      options: [
        { id: "a", label: "When passing callbacks to memoized child components to avoid unnecessary re-renders" },
        { id: "b", label: "On every function in every component always" },
        { id: "c", label: "Instead of useState" },
        { id: "d", label: "To fetch APIs" },
      ],
      correctOptionId: "a",
      explanation: "useCallback memoizes functions so child components wrapped in React.memo don't re-render unnecessarily.",
    },
    {
      id: "q3",
      question: "What is an Error Boundary in React?",
      options: [
        { id: "a", label: "A component that catches JS errors in its child tree and shows fallback UI" },
        { id: "b", label: "A CORS proxy" },
        { id: "c", label: "A Redux slice" },
        { id: "d", label: "A Tailwind plugin" },
      ],
      correctOptionId: "a",
      explanation: "Error boundaries (class components or react-error-boundary) prevent the whole app from crashing on one error.",
    },
    {
      id: "q4",
      question: "What does React.memo do?",
      options: [
        { id: "a", label: "Skips re-rendering if props are unchanged (shallow compare)" },
        { id: "b", label: "Stores state in localStorage" },
        { id: "c", label: "Lazy loads routes" },
        { id: "d", label: "Replaces useEffect" },
      ],
      correctOptionId: "a",
      explanation: "React.memo wraps a component to avoid re-renders when props haven't changed.",
    },
    {
      id: "q5",
      question: "Why paginate or cursor-fetch API data for long feeds?",
      options: [
        { id: "a", label: "Reduces initial payload and improves load time" },
        { id: "b", label: "Increases CORS errors" },
        { id: "c", label: "Disables React hooks" },
        { id: "d", label: "Required by JSX syntax" },
      ],
      correctOptionId: "a",
      explanation: "Fetching data in pages/chunks keeps responses smaller and UI responsive.",
    },
  ],
};

export const extra03Quiz: LessonQuiz = {
  lessonIdPattern: /extra-3/i,
  title: "Extra 03 — YouTube Project Wrap-up Quiz",
  subtitle: "Production polish and React best practices",
  questions: [
    {
      id: "q1",
      question: "What is code splitting in a large React app?",
      options: [
        { id: "a", label: "Loading parts of the app on demand to reduce initial bundle size" },
        { id: "b", label: "Splitting CSS into RGB values" },
        { id: "c", label: "Deleting unused components from Git" },
        { id: "d", label: "Using only one route" },
      ],
      correctOptionId: "a",
      explanation: "Route-based or component-based splitting loads code when users need specific features.",
    },
    {
      id: "q2",
      question: "Why add loading and error states to data-fetching UI?",
      options: [
        { id: "a", label: "Users need feedback when data is loading or requests fail" },
        { id: "b", label: "To disable React Strict Mode" },
        { id: "c", label: "To remove need for keys" },
        { id: "d", label: "Browsers require it for JSX" },
      ],
      correctOptionId: "a",
      explanation: "Good UX handles loading, empty, and error cases — not just the happy path.",
    },
    {
      id: "q3",
      question: "What is the benefit of custom hooks?",
      options: [
        { id: "a", label: "Reuse stateful logic across components" },
        { id: "b", label: "Replace all Redux usage always" },
        { id: "c", label: "Compile CSS automatically" },
        { id: "d", label: "Enable server-side routing" },
      ],
      correctOptionId: "a",
      explanation: "Custom hooks (useFetch, useDebounce) extract and share logic without duplicating code.",
    },
    {
      id: "q4",
      question: "What does React Strict Mode do in development?",
      options: [
        { id: "a", label: "Highlights potential problems like unsafe lifecycles and double-invokes effects" },
        { id: "b", label: "Disables all warnings" },
        { id: "c", label: "Runs production optimizations" },
        { id: "d", label: "Removes the Virtual DOM" },
      ],
      correctOptionId: "a",
      explanation: "Strict Mode helps catch side-effect bugs early by intentionally double-running some logic in dev.",
    },
    {
      id: "q5",
      question: "Before shipping, why run Lighthouse or performance audits?",
      options: [
        { id: "a", label: "To measure load time, accessibility, and find optimization opportunities" },
        { id: "b", label: "To replace unit tests" },
        { id: "c", label: "To install npm packages" },
        { id: "d", label: "To enable CORS" },
      ],
      correctOptionId: "a",
      explanation: "Performance audits highlight bundle size, render blocking, and a11y issues before users hit them.",
    },
  ],
};
