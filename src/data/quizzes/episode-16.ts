import type { LessonQuiz } from "@/types/quiz";

export const episode16Quiz: LessonQuiz = {
  lessonIdPattern: /episode-16/i,
  title: "Episode 16 — NetflixGPT Wrapping Up Quiz",
  subtitle: "Firebase, auth, deployment, and production React",
  questions: [
    {
      id: "q1",
      question: "What is Firebase commonly used for in React apps?",
      options: [
        { id: "a", label: "Authentication, database, and hosting as a backend-as-a-service" },
        { id: "b", label: "Replacing React entirely" },
        { id: "c", label: "CSS preprocessing only" },
        { id: "d", label: "Bundling JavaScript only" },
      ],
      correctOptionId: "a",
      explanation: "Firebase provides auth, Firestore/Realtime DB, storage, and hosting for full-stack React projects.",
    },
    {
      id: "q2",
      question: "What is the purpose of `npm run build`?",
      options: [
        { id: "a", label: "Create an optimized production bundle for deployment" },
        { id: "b", label: "Install all devDependencies globally" },
        { id: "c", label: "Run unit tests only" },
        { id: "d", label: "Start the dev server" },
      ],
      correctOptionId: "a",
      explanation: "Production builds minify, tree-shake, and output static assets ready to deploy.",
    },
    {
      id: "q3",
      question: "Why protect API routes and keys on the server or with rules?",
      options: [
        { id: "a", label: "Client-side code is visible — secrets in the browser can be extracted" },
        { id: "b", label: "React encrypts all client code automatically" },
        { id: "c", label: "CORS makes keys unnecessary" },
        { id: "d", label: "Firebase blocks all client requests" },
      ],
      correctOptionId: "a",
      explanation: "Anything in the frontend bundle can be inspected. Sensitive operations belong server-side or behind auth rules.",
    },
    {
      id: "q4",
      question: "What is memoization with useMemo or React.memo useful for?",
      options: [
        { id: "a", label: "Avoiding expensive recalculations or unnecessary re-renders" },
        { id: "b", label: "Replacing all state management" },
        { id: "c", label: "Fixing CORS errors" },
        { id: "d", label: "Creating routes" },
      ],
      correctOptionId: "a",
      explanation: "Memoization caches results or skips re-renders when props/state haven't meaningfully changed.",
    },
    {
      id: "q5",
      question: "What should you verify before deploying a React SPA?",
      options: [
        { id: "a", label: "Production build works, env vars are set, and hosting handles client-side routes" },
        { id: "b", label: "node_modules is committed to Git" },
        { id: "c", label: "All console.logs must stay in production" },
        { id: "d", label: "Dev server must run on the live domain" },
      ],
      correctOptionId: "a",
      explanation: "Test the build locally, configure environment variables, and set up SPA fallback routing on the host.",
    },
  ],
};
