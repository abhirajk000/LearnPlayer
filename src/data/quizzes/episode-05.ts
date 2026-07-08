import type { LessonQuiz } from "@/types/quiz";

export const episode05Quiz: LessonQuiz = {
  lessonIdPattern: /episode-05/i,
  title: "Episode 05 — Let's Get Hooked Quiz",
  subtitle: "Exports, hooks, and useState",
  questions: [
    {
      id: "q1",
      question: "How many default exports can a file have?",
      options: [
        { id: "a", label: "Unlimited" },
        { id: "b", label: "One" },
        { id: "c", label: "Two" },
        { id: "d", label: "None — only named exports exist" },
      ],
      correctOptionId: "b",
      explanation: "A module can have only one default export, but multiple named exports.",
    },
    {
      id: "q2",
      question: "What does `import * as Main from './Main'` do?",
      options: [
        { id: "a", label: "Imports only the default export" },
        { id: "b", label: "Imports all named exports as properties of the Main object" },
        { id: "c", label: "Deletes unused exports" },
        { id: "d", label: "Imports CSS only" },
      ],
      correctOptionId: "b",
      explanation: "Namespace import bundles all exports into one object: Main.ComponentA, Main.ComponentB, etc.",
    },
    {
      id: "q3",
      question: "What are React Hooks?",
      options: [
        { id: "a", label: "Class-only lifecycle methods" },
        { id: "b", label: "Functions that let functional components use state and other React features" },
        { id: "c", label: "CSS animation utilities" },
        { id: "d", label: "npm scripts for testing" },
      ],
      correctOptionId: "b",
      explanation: "Hooks (introduced in React 16.8) let functional components manage state, side effects, refs, and more.",
    },
    {
      id: "q4",
      question: "What does useState return?",
      options: [
        { id: "a", label: "A single state value" },
        { id: "b", label: "An array with current state and a setter function" },
        { id: "c", label: "A Promise" },
        { id: "d", label: "A Redux store" },
      ],
      correctOptionId: "b",
      explanation: "useState returns [state, setState]. Destructure it: const [count, setCount] = useState(0).",
    },
    {
      id: "q5",
      question: "Which hook is used to manage side effects like API calls?",
      options: [
        { id: "a", label: "useMemo" },
        { id: "b", label: "useEffect" },
        { id: "c", label: "useRef" },
        { id: "d", label: "useContext" },
      ],
      correctOptionId: "b",
      explanation: "useEffect runs side effects after render — fetching data, subscriptions, DOM updates, etc.",
    },
  ],
};
