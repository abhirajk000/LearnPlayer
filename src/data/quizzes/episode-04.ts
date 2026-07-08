import type { LessonQuiz } from "@/types/quiz";

export const episode04Quiz: LessonQuiz = {
  lessonIdPattern: /episode-04/i,
  title: "Episode 04 — Talk is Cheap Quiz",
  subtitle: "JSX, Virtual DOM, reconciliation, and props",
  questions: [
    {
      id: "q1",
      question: "Is JSX mandatory for React?",
      options: [
        { id: "a", label: "Yes — React cannot work without JSX" },
        { id: "b", label: "No — anything in JSX can be written with React.createElement" },
        { id: "c", label: "Only in production builds" },
        { id: "d", label: "Only for class components" },
      ],
      correctOptionId: "b",
      explanation: "JSX is syntactic sugar over React.createElement. Plain JavaScript works, but JSX is cleaner.",
    },
    {
      id: "q2",
      question: "What is Reconciliation in React?",
      options: [
        { id: "a", label: "Merging two Git branches" },
        { id: "b", label: "Comparing Virtual DOM with Real DOM and updating only what changed" },
        { id: "c", label: "Fetching data from an API" },
        { id: "d", label: "Installing npm packages" },
      ],
      correctOptionId: "b",
      explanation: "Reconciliation uses a diffing algorithm to compute minimal DOM updates when state or props change.",
    },
    {
      id: "q3",
      question: "Why do we need keys in React lists?",
      options: [
        { id: "a", label: "To style list items differently" },
        { id: "b", label: "To give items stable identity so React can track changes efficiently" },
        { id: "c", label: "To encrypt list data" },
        { id: "d", label: "Keys are optional and never affect performance" },
      ],
      correctOptionId: "b",
      explanation: "Keys help React identify which items changed, were added, or removed during re-renders.",
    },
    {
      id: "q4",
      question: "What is React Fragment used for?",
      options: [
        { id: "a", label: "Adding extra div wrappers to the DOM" },
        { id: "b", label: "Grouping multiple children without adding extra DOM nodes" },
        { id: "c", label: "Splitting code into chunks" },
        { id: "d", label: "Caching API responses" },
      ],
      correctOptionId: "b",
      explanation: "Fragment (<></> or <React.Fragment>) returns multiple elements without an extra wrapper element in the DOM.",
    },
    {
      id: "q5",
      question: "What is Config Driven UI?",
      options: [
        { id: "a", label: "UI built dynamically from configuration/data rather than hard-coded for every case" },
        { id: "b", label: "UI that only works offline" },
        { id: "c", label: "A CSS framework" },
        { id: "d", label: "Server-side rendering only" },
      ],
      correctOptionId: "a",
      explanation: "Config driven UI uses data/config to render forms, menus, and layouts — making apps scalable and easier to update.",
    },
  ],
};
