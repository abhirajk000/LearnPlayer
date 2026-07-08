import type { LessonQuiz } from "@/types/quiz";

export const episode07Quiz: LessonQuiz = {
  lessonIdPattern: /episode-07/i,
  title: "Episode 07 — Finding the Path Quiz",
  subtitle: "Routing, SPA, and useEffect behavior",
  questions: [
    {
      id: "q1",
      question: "What is a Single Page Application (SPA)?",
      options: [
        { id: "a", label: "A site that reloads the full page on every navigation" },
        { id: "b", label: "A web app that updates content dynamically without full page reloads" },
        { id: "c", label: "A mobile-only application" },
        { id: "d", label: "A static HTML site with no JavaScript" },
      ],
      correctOptionId: "b",
      explanation: "SPAs load once and update the view client-side when the URL changes, using client-side routing.",
    },
    {
      id: "q2",
      question: "How does client-side routing differ from server-side routing?",
      options: [
        { id: "a", label: "CSR sends a new HTTP request for every URL change" },
        { id: "b", label: "CSR navigates without requesting a new page from the server after initial load" },
        { id: "c", label: "SSR never uses URLs" },
        { id: "d", label: "They are identical" },
      ],
      correctOptionId: "b",
      explanation: "In CSR, the router swaps views in the browser. SSR fetches a new page from the server on each navigation.",
    },
    {
      id: "q3",
      question: "What happens if useEffect has NO dependency array?",
      options: [
        { id: "a", label: "It runs only once on mount" },
        { id: "b", label: "It runs after every render" },
        { id: "c", label: "It never runs" },
        { id: "d", label: "It throws an error" },
      ],
      correctOptionId: "b",
      explanation: "Omitting the dependency array means the effect runs after every render and re-render.",
    },
    {
      id: "q4",
      question: "What does `console.log(useState())` return?",
      options: [
        { id: "a", label: "[undefined, function] — state and setState" },
        { id: "b", label: "null" },
        { id: "c", label: "A Promise" },
        { id: "d", label: "An error always" },
      ],
      correctOptionId: "a",
      explanation: "Calling useState without an initial value returns undefined state and the bound setState dispatch function.",
    },
    {
      id: "q5",
      question: "What is a common way to add local images in React?",
      options: [
        { id: "a", label: "Only via hard-coded full URLs" },
        { id: "b", label: "Import the image file and use it as the src value" },
        { id: "c", label: "Images cannot be used in React" },
        { id: "d", label: "Only via inline base64 in every component" },
      ],
      correctOptionId: "b",
      explanation: "Import images from your project (e.g. import logo from './logo.png') and pass to <img src={logo} />.",
    },
  ],
};
