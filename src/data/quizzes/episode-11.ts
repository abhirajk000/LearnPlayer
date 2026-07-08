import type { LessonQuiz } from "@/types/quiz";

export const episode11Quiz: LessonQuiz = {
  lessonIdPattern: /episode-11/i,
  title: "Episode 11 — Data is the New Oil Quiz",
  subtitle: "Context API, prop drilling, and state patterns",
  questions: [
    {
      id: "q1",
      question: "What is prop drilling?",
      options: [
        { id: "a", label: "Passing props through many intermediate components to reach a deep child" },
        { id: "b", label: "Drilling holes in the DOM" },
        { id: "c", label: "A Redux middleware" },
        { id: "d", label: "Lazy loading images" },
      ],
      correctOptionId: "a",
      explanation: "Prop drilling happens when parent data must pass through components that don't need it just to reach a nested child.",
    },
    {
      id: "q2",
      question: "What is 'lifting state up'?",
      options: [
        { id: "a", label: "Moving shared state to the closest common ancestor" },
        { id: "b", label: "Deleting all component state" },
        { id: "c", label: "Storing state only in localStorage" },
        { id: "d", label: "Using only class components" },
      ],
      correctOptionId: "a",
      explanation: "Lifting state up lets sibling components share data via a parent that owns the single source of truth.",
    },
    {
      id: "q3",
      question: "What does Context.Provider do?",
      options: [
        { id: "a", label: "Supplies a value to all descendant components in the tree" },
        { id: "b", label: "Replaces the Virtual DOM" },
        { id: "c", label: "Bundles JavaScript" },
        { id: "d", label: "Validates prop types" },
      ],
      correctOptionId: "a",
      explanation: "Provider wraps part of the tree and passes a value that any nested consumer can read without prop drilling.",
    },
    {
      id: "q4",
      question: "How do functional components read context?",
      options: [
        { id: "a", label: "useContext hook" },
        { id: "b", label: "componentDidMount only" },
        { id: "c", label: "dangerouslySetInnerHTML" },
        { id: "d", label: "createRef only" },
      ],
      correctOptionId: "a",
      explanation: "useContext(MyContext) returns the current context value from the nearest Provider above.",
    },
    {
      id: "q5",
      question: "When is a context's default value used?",
      options: [
        { id: "a", label: "When no matching Provider exists, or Provider has no value prop" },
        { id: "b", label: "Always, even when Provider passes a value" },
        { id: "c", label: "Never — default values are ignored" },
        { id: "d", label: "Only in production" },
      ],
      correctOptionId: "a",
      explanation: "createContext(defaultValue) uses that default when there's no Provider or no value passed. Explicit value={undefined} is not the default.",
    },
  ],
};
