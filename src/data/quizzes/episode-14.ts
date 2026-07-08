import type { LessonQuiz } from "@/types/quiz";

export const episode14Quiz: LessonQuiz = {
  lessonIdPattern: /episode-14/i,
  title: "Episode 14 — NetflixGPT Beginning Quiz",
  subtitle: "React project setup and core concepts review",
  questions: [
    {
      id: "q1",
      question: "What is the recommended way to create a new React app quickly?",
      options: [
        { id: "a", label: "Vite or Create React App / similar scaffolding tools" },
        { id: "b", label: "Writing React.createElement in a single HTML file only" },
        { id: "c", label: "Installing React globally with npm -g react" },
        { id: "d", label: "Using only jQuery" },
      ],
      correctOptionId: "a",
      explanation: "Modern scaffolds (Vite, CRA successors) set up bundling, HMR, and project structure out of the box.",
    },
    {
      id: "q2",
      question: "What is the entry point of a typical React application?",
      options: [
        { id: "a", label: "index.js / main.jsx that calls createRoot and renders <App />" },
        { id: "b", label: "package-lock.json" },
        { id: "c", label: ".gitignore" },
        { id: "d", label: "tailwind.config.js only" },
      ],
      correctOptionId: "a",
      explanation: "The entry file mounts the root component to a DOM node using ReactDOM.createRoot.",
    },
    {
      id: "q3",
      question: "Why split a React app into components?",
      options: [
        { id: "a", label: "Reusability, separation of concerns, and easier maintenance" },
        { id: "b", label: "To increase bundle size" },
        { id: "c", label: "To disable hooks" },
        { id: "d", label: "Browsers require exactly one file" },
      ],
      correctOptionId: "a",
      explanation: "Components break UI into composable, testable pieces — Header, Body, Footer, etc.",
    },
    {
      id: "q4",
      question: "What is environment variable usage (e.g. VITE_/REACT_APP_) for?",
      options: [
        { id: "a", label: "Storing API keys and config that differ per environment without hard-coding" },
        { id: "b", label: "Styling components" },
        { id: "c", label: "Replacing useState" },
        { id: "d", label: "Enabling CORS on the server automatically" },
      ],
      correctOptionId: "a",
      explanation: "Env vars keep secrets and config out of source code and vary between dev/staging/production.",
    },
    {
      id: "q5",
      question: "What does `npm run dev` typically do?",
      options: [
        { id: "a", label: "Starts a local development server with hot reload" },
        { id: "b", label: "Deletes node_modules" },
        { id: "c", label: "Publishes to npm registry" },
        { id: "d", label: "Runs production build only" },
      ],
      correctOptionId: "a",
      explanation: "Dev scripts start the bundler's dev server so you can develop with live updates.",
    },
  ],
};
