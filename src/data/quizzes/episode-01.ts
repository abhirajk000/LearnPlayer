import type { LessonQuiz } from "@/types/quiz";

export const episode01Quiz: LessonQuiz = {
  lessonIdPattern: /episode-01/i,
  title: "Episode 01 — Inception Quiz",
  subtitle: "Test your understanding of the theory notes",
  questions: [
    {
      id: "q1",
      question: "What is Emmet used for?",
      options: [
        { id: "a", label: "Running JavaScript in the browser" },
        { id: "b", label: "Expanding shortcuts into HTML and CSS code" },
        { id: "c", label: "Bundling React applications" },
        { id: "d", label: "Managing npm packages" },
      ],
      correctOptionId: "b",
      explanation:
        "Emmet is a toolkit that lets developers type shortcuts that expand into full HTML and CSS markup.",
    },
    {
      id: "q2",
      question: "What is a CDN (Content Delivery Network)?",
      options: [
        { id: "a", label: "A React state management library" },
        { id: "b", label: "A local folder for storing videos" },
        { id: "c", label: "Geographically distributed servers that deliver content faster" },
        { id: "d", label: "A CSS preprocessor like SASS" },
      ],
      correctOptionId: "c",
      explanation:
        "A CDN is a network of servers distributed globally to provide fast delivery and high availability of web content.",
    },
    {
      id: "q3",
      question: "Why is React called \"React\"?",
      options: [
        { id: "a", label: "Because it only works with reactive databases" },
        { id: "b", label: "Because it reacts to user interactions and updates the UI efficiently" },
        { id: "c", label: "Because it was built using the ReactiveX library" },
        { id: "d", label: "Because it requires a reaction from the server on every click" },
      ],
      correctOptionId: "b",
      explanation:
        "React is called React because it reacts to changes — it efficiently updates what the user sees when they interact with the app.",
    },
    {
      id: "q4",
      question: "What is the difference between React and ReactDOM?",
      options: [
        { id: "a", label: "React builds UI components; ReactDOM renders them to the DOM" },
        { id: "b", label: "React is for mobile; ReactDOM is for web only" },
        { id: "c", label: "ReactDOM is deprecated and replaced by React 19" },
        { id: "d", label: "They are the same package with different names" },
      ],
      correctOptionId: "a",
      explanation:
        "The react package contains component APIs like createElement. react-dom contains ReactDOM.render() and other DOM-specific methods.",
    },
    {
      id: "q5",
      question: "What is the key difference between a Library and a Framework?",
      options: [
        { id: "a", label: "Libraries are only for CSS; frameworks are only for JavaScript" },
        { id: "b", label: "A library is called by your code; a framework calls your code and controls the flow" },
        { id: "c", label: "Frameworks are always smaller than libraries" },
        { id: "d", label: "There is no practical difference between them" },
      ],
      correctOptionId: "b",
      explanation:
        "React is a library (you call it). Angular is a framework (it defines the application flow and calls your code).",
    },
  ],
};
