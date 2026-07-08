import type { LessonQuiz } from "@/types/quiz";

export const episode08Quiz: LessonQuiz = {
  lessonIdPattern: /episode-08/i,
  title: "Episode 08 — Let's Get Classy Quiz",
  subtitle: "Class components, lifecycle, and useEffect rules",
  questions: [
    {
      id: "q1",
      question: "Which lifecycle method runs after the component is mounted to the DOM?",
      options: [
        { id: "a", label: "constructor" },
        { id: "b", label: "componentDidMount" },
        { id: "c", label: "componentWillUnmount" },
        { id: "d", label: "render" },
      ],
      correctOptionId: "b",
      explanation: "componentDidMount runs once after the first render when the component is in the DOM — ideal for API calls.",
    },
    {
      id: "q2",
      question: "Why is componentWillUnmount important?",
      options: [
        { id: "a", label: "To fetch initial data" },
        { id: "b", label: "To clean up timers, subscriptions, and listeners before the component is removed" },
        { id: "c", label: "To update state on every render" },
        { id: "d", label: "To replace useState" },
      ],
      correctOptionId: "b",
      explanation: "Cleanup in componentWillUnmount prevents memory leaks — e.g. clearInterval for timers started in componentDidMount.",
    },
    {
      id: "q3",
      question: "Why do we call `super(props)` in a class constructor?",
      options: [
        { id: "a", label: "To import CSS modules" },
        { id: "b", label: "To initialize the parent React.Component and access `this.props`" },
        { id: "c", label: "To enable JSX" },
        { id: "d", label: "It is optional and never required" },
      ],
      correctOptionId: "b",
      explanation: "super(props) must be called before using `this` in a derived class constructor so props are available.",
    },
    {
      id: "q4",
      question: "Why can't the useEffect callback be async directly?",
      options: [
        { id: "a", label: "async functions return Promises, but useEffect expects void or a cleanup function" },
        { id: "b", label: "JavaScript does not support async" },
        { id: "c", label: "Only class components can use async" },
        { id: "d", label: "useEffect is deprecated" },
      ],
      correctOptionId: "a",
      explanation: "An async callback would return a Promise instead of a cleanup function. Use an inner async function inside useEffect instead.",
    },
    {
      id: "q5",
      question: "What is the typical order of class lifecycle calls on mount?",
      options: [
        { id: "a", label: "render → constructor → componentDidMount" },
        { id: "b", label: "constructor → render → componentDidMount" },
        { id: "c", label: "componentDidMount → render → constructor" },
        { id: "d", label: "componentWillUnmount → render" },
      ],
      correctOptionId: "b",
      explanation: "On mount: constructor initializes, render returns JSX, componentDidMount runs after the DOM update.",
    },
  ],
};
