import type { LessonQuiz } from "@/types/quiz";

export const episode02Quiz: LessonQuiz = {
  lessonIdPattern: /episode-02/i,
  title: "Episode 02 — Igniting Our App Quiz",
  subtitle: "npm, Parcel, bundlers, and project setup",
  questions: [
    {
      id: "q1",
      question: "What is npm primarily used for?",
      options: [
        { id: "a", label: "Rendering React components to the DOM" },
        { id: "b", label: "Managing and sharing JavaScript packages" },
        { id: "c", label: "Compiling TypeScript to JavaScript only" },
        { id: "d", label: "Hosting production websites" },
      ],
      correctOptionId: "b",
      explanation: "npm is the package manager for Node.js and the world's largest software registry for sharing JavaScript packages.",
    },
    {
      id: "q2",
      question: "Why do we use bundlers like Parcel or Webpack?",
      options: [
        { id: "a", label: "To replace React with vanilla JavaScript" },
        { id: "b", label: "To bundle, minify, and optimize many files into fewer production assets" },
        { id: "c", label: "To store node_modules on a CDN" },
        { id: "d", label: "To disable Hot Module Replacement" },
      ],
      correctOptionId: "b",
      explanation: "Bundlers combine modules, remove dead code, minify output, and make apps faster to load in production.",
    },
    {
      id: "q3",
      question: "What does `npx` do?",
      options: [
        { id: "a", label: "Deletes unused npm packages" },
        { id: "b", label: "Runs npm packages without globally installing them" },
        { id: "c", label: "Locks dependency versions in package-lock.json" },
        { id: "d", label: "Creates a new Git repository" },
      ],
      correctOptionId: "b",
      explanation: "npx (Node Package Execute) runs CLI tools from npm without requiring a global install.",
    },
    {
      id: "q4",
      question: "What is the difference between dependencies and devDependencies?",
      options: [
        { id: "a", label: "dependencies are for production; devDependencies are for development/testing only" },
        { id: "b", label: "devDependencies ship to users in production builds" },
        { id: "c", label: "There is no difference — they are interchangeable" },
        { id: "d", label: "dependencies cannot be updated; devDependencies can" },
      ],
      correctOptionId: "a",
      explanation: "dependencies are required at runtime in production. devDependencies are tools like bundlers and test runners used during development.",
    },
    {
      id: "q5",
      question: "What does the caret (^) in `\"react\": \"^18.2.0\"` allow?",
      options: [
        { id: "a", label: "Only patch updates within 18.2.x" },
        { id: "b", label: "Compatible minor and patch updates within the same major version" },
        { id: "c", label: "Any major version including 19.x" },
        { id: "d", label: "No updates ever" },
      ],
      correctOptionId: "b",
      explanation: "Caret (^) allows updates that do not change the leftmost non-zero digit — for 18.2.0 that means any 18.x.x version.",
    },
  ],
};
