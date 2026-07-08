import type { LessonQuiz } from "@/types/quiz";

export const episode03Quiz: LessonQuiz = {
  lessonIdPattern: /episode-03/i,
  title: "Episode 03 — Laying the Foundation Quiz",
  subtitle: "JSX, components, and React fundamentals",
  questions: [
    {
      id: "q1",
      question: "What is JSX?",
      options: [
        { id: "a", label: "A separate templating language that browsers understand natively" },
        { id: "b", label: "A syntax extension that lets you write HTML-like markup inside JavaScript" },
        { id: "c", label: "A CSS preprocessor" },
        { id: "d", label: "A database query language" },
      ],
      correctOptionId: "b",
      explanation: "JSX stands for JavaScript XML. It allows writing markup in JS and is transpiled to React.createElement calls.",
    },
    {
      id: "q2",
      question: "What is a key superpower of JSX?",
      options: [
        { id: "a", label: "It removes the need for JavaScript entirely" },
        { id: "b", label: "Logic and markup can live together in the same component file" },
        { id: "c", label: "It automatically optimizes images" },
        { id: "d", label: "It replaces the Virtual DOM" },
      ],
      correctOptionId: "b",
      explanation: "JSX lets you combine component logic and UI markup in one .jsx file, making components easier to maintain.",
    },
    {
      id: "q3",
      question: "What does `type=\"module\"` on a script tag enable?",
      options: [
        { id: "a", label: "Inline CSS modules" },
        { id: "b", label: "ES Modules with import/export; deferred execution by default" },
        { id: "c", label: "Automatic TypeScript compilation" },
        { id: "d", label: "Synchronous blocking script load" },
      ],
      correctOptionId: "b",
      explanation: "module scripts support import/export, run in strict mode, and are deferred like defer scripts.",
    },
    {
      id: "q4",
      question: "When is `<TitleComponent />` equivalent to `<TitleComponent></TitleComponent>`?",
      options: [
        { id: "a", label: "Always, even when children are passed" },
        { id: "b", label: "Only when the component has no child elements" },
        { id: "c", label: "Never — they are always different" },
        { id: "d", label: "Only in class components" },
      ],
      correctOptionId: "b",
      explanation: "Self-closing syntax works when there are no children. With children, you need opening and closing tags.",
    },
    {
      id: "q5",
      question: "What does `{TitleComponent}` embed in JSX?",
      options: [
        { id: "a", label: "A JavaScript expression, variable, or React element — not a component invocation by itself" },
        { id: "b", label: "Always a CSS class name" },
        { id: "c", label: "A server API endpoint" },
        { id: "d", label: "A Redux action" },
      ],
      correctOptionId: "a",
      explanation: "Curly braces embed JS expressions. To render a component you use <TitleComponent /> unless TitleComponent already holds a React element.",
    },
  ],
};
