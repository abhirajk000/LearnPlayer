import type { LessonQuiz } from "@/types/quiz";

export const episode12Quiz: LessonQuiz = {
  lessonIdPattern: /episode-12/i,
  title: "Episode 12 — Let's Build Our Store Quiz",
  subtitle: "Redux Toolkit, slices, and selectors",
  questions: [
    {
      id: "q1",
      question: "What is a key advantage of Redux Toolkit over plain Redux?",
      options: [
        { id: "a", label: "More boilerplate for every action" },
        { id: "b", label: "Less boilerplate with createSlice and configureStore" },
        { id: "c", label: "No support for DevTools" },
        { id: "d", label: "Requires class components" },
      ],
      correctOptionId: "b",
      explanation: "RTK reduces boilerplate with slices, Immer-powered reducers, and sensible store defaults.",
    },
    {
      id: "q2",
      question: "What does `dispatch` do in Redux?",
      options: [
        { id: "a", label: "Sends an action to the store to trigger a state update" },
        { id: "b", label: "Renders JSX to the DOM" },
        { id: "c", label: "Fetches npm packages" },
        { id: "d", label: "Compiles TypeScript" },
      ],
      correctOptionId: "a",
      explanation: "dispatch(action) notifies the store; reducers process the action and return new state.",
    },
    {
      id: "q3",
      question: "What must a Redux reducer be?",
      options: [
        { id: "a", label: "A pure function with no side effects" },
        { id: "b", label: "An async API caller" },
        { id: "c", label: "A React component" },
        { id: "d", label: "A CSS module" },
      ],
      correctOptionId: "a",
      explanation: "Reducers take (state, action) and return new state predictably — no API calls or mutations inside.",
    },
    {
      id: "q4",
      question: "What does createSlice return?",
      options: [
        { id: "a", label: "Auto-generated action creators and a reducer for one feature" },
        { id: "b", label: "A React hook only" },
        { id: "c", label: "A webpack config" },
        { id: "d", label: "A database connection" },
      ],
      correctOptionId: "a",
      explanation: "createSlice bundles name, initialState, reducers, and exports actions + reducer for the store.",
    },
    {
      id: "q5",
      question: "What is a selector used for?",
      options: [
        { id: "a", label: "Reading and deriving specific data from the Redux store" },
        { id: "b", label: "Dispatching actions only" },
        { id: "c", label: "Creating React elements" },
        { id: "d", label: "Parsing JSON from fetch" },
      ],
      correctOptionId: "a",
      explanation: "Selectors extract state (e.g. cart items) and can compute derived values like totals with memoization.",
    },
  ],
};
