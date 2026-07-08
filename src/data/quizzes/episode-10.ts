import type { LessonQuiz } from "@/types/quiz";

export const episode10Quiz: LessonQuiz = {
  lessonIdPattern: /episode-10/i,
  title: "Episode 10 — Jo Dikhta Hai Quiz",
  subtitle: "CSS approaches and Tailwind configuration",
  questions: [
    {
      id: "q1",
      question: "Which is NOT a common way to style React apps?",
      options: [
        { id: "a", label: "CSS Modules" },
        { id: "b", label: "Tailwind CSS utility classes" },
        { id: "c", label: "SQL queries" },
        { id: "d", label: "CSS-in-JS (styled-components)" },
      ],
      correctOptionId: "c",
      explanation: "React apps use CSS files, inline styles, preprocessors, frameworks, CSS Modules, and CSS-in-JS — not SQL for styling.",
    },
    {
      id: "q2",
      question: "What does the `content` key in tailwind.config.js specify?",
      options: [
        { id: "a", label: "Files Tailwind scans for class names to include in the build" },
        { id: "b", label: "The app's package.json name" },
        { id: "c", label: "API endpoints" },
        { id: "d", label: "Font files only" },
      ],
      correctOptionId: "a",
      explanation: "content paths tell Tailwind which files to scan so only used utility classes end up in the final CSS.",
    },
    {
      id: "q3",
      question: "What is the purpose of `theme.extend` in Tailwind?",
      options: [
        { id: "a", label: "Replace all default Tailwind tokens" },
        { id: "b", label: "Add custom design tokens without removing Tailwind defaults" },
        { id: "c", label: "Delete unused CSS" },
        { id: "d", label: "Configure PostCSS only" },
      ],
      correctOptionId: "b",
      explanation: "extend adds new colors, spacing, etc. while keeping the default theme intact.",
    },
    {
      id: "q4",
      question: "Why do we need a `.postcssrc` file with Tailwind?",
      options: [
        { id: "a", label: "To run PostCSS plugins like tailwindcss that process @tailwind directives" },
        { id: "b", label: "To store React components" },
        { id: "c", label: "To configure Jest" },
        { id: "d", label: "To enable TypeScript" },
      ],
      correctOptionId: "a",
      explanation: "PostCSS runs Tailwind and autoprefixer so @tailwind base/components/utilities compile into real CSS.",
    },
    {
      id: "q5",
      question: "What advantage do CSS Modules provide?",
      options: [
        { id: "a", label: "Globally scoped class names everywhere" },
        { id: "b", label: "Locally scoped class names with unique hashes per component" },
        { id: "c", label: "Automatic API fetching" },
        { id: "d", label: "Built-in Redux support" },
      ],
      correctOptionId: "b",
      explanation: "CSS Modules scope styles to components, avoiding global class name collisions.",
    },
  ],
};
