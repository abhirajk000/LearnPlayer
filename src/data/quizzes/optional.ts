import type { LessonQuiz } from "@/types/quiz";

export const optional01Quiz: LessonQuiz = {
  lessonIdPattern: /optional.*personal-branding/i,
  title: "Optional — Personal Branding Quiz",
  subtitle: "Career growth alongside React skills",
  questions: [
    {
      id: "q1",
      question: "Why is personal branding important for developers?",
      options: [
        { id: "a", label: "It helps showcase skills, projects, and credibility to employers/clients" },
        { id: "b", label: "It replaces learning React" },
        { id: "c", label: "It is only for designers" },
        { id: "d", label: "It disables the need for a portfolio" },
      ],
      correctOptionId: "a",
      explanation: "A clear brand (GitHub, blog, LinkedIn, projects) makes your React skills visible to opportunities.",
    },
    {
      id: "q2",
      question: "What should a developer portfolio highlight?",
      options: [
        { id: "a", label: "Real projects, problem-solving, and technologies like React" },
        { id: "b", label: "Only personal hobbies unrelated to coding" },
        { id: "c", label: "Copied tutorials without changes" },
        { id: "d", label: "Empty repositories" },
      ],
      correctOptionId: "a",
      explanation: "Employers want to see what you built, how you think, and what stack you know.",
    },
    {
      id: "q3",
      question: "What is open source contribution useful for?",
      options: [
        { id: "a", label: "Building reputation, collaboration skills, and public code history" },
        { id: "b", label: "Avoiding all interviews" },
        { id: "c", label: "Replacing documentation reading" },
        { id: "d", label: "Hiding your work from employers" },
      ],
      correctOptionId: "a",
      explanation: "Contributing to OSS shows real-world collaboration and code quality on public record.",
    },
    {
      id: "q4",
      question: "Why share learnings (blogs, tweets, videos) as you learn React?",
      options: [
        { id: "a", label: "Teaching reinforces knowledge and grows your professional network" },
        { id: "b", label: "It is required by React license" },
        { id: "c", label: "It slows down learning with no benefit" },
        { id: "d", label: "Only senior engineers may share content" },
      ],
      correctOptionId: "a",
      explanation: "Explaining concepts deepens understanding and positions you as an active learner in the community.",
    },
    {
      id: "q5",
      question: "What makes a GitHub profile stronger for React roles?",
      options: [
        { id: "a", label: "Pinned repos, README docs, clean commits, and deployed demos" },
        { id: "b", label: "No README files" },
        { id: "c", label: "Only forked repos with no changes" },
        { id: "d", label: "Private everything" },
      ],
      correctOptionId: "a",
      explanation: "Recruiters scan pinned projects with clear READMEs and live links to judge React ability quickly.",
    },
  ],
};

export const optional02Quiz: LessonQuiz = {
  lessonIdPattern: /optional.*linkedin/i,
  title: "Optional — LinkedIn Quiz",
  subtitle: "Professional presence for React developers",
  questions: [
    {
      id: "q1",
      question: "What should a React developer's LinkedIn headline include?",
      options: [
        { id: "a", label: "Role, key skills (React, JS), and what value you offer" },
        { id: "b", label: "Only emojis" },
        { id: "c", label: "A generic 'student' with no tech keywords" },
        { id: "d", label: "Your home address" },
      ],
      correctOptionId: "a",
      explanation: "Keywords like React, Frontend, JavaScript help recruiters find you in search.",
    },
    {
      id: "q2",
      question: "Why add project links to your LinkedIn experience section?",
      options: [
        { id: "a", label: "Proof of hands-on React work beyond course certificates" },
        { id: "b", label: "To increase profile views only with no substance" },
        { id: "c", label: "LinkedIn requires GitHub stars" },
        { id: "d", label: "Projects should never be mentioned" },
      ],
      correctOptionId: "a",
      explanation: "Live demos and repos validate that you can build, not just watch tutorials.",
    },
    {
      id: "q3",
      question: "What is networking on LinkedIn most effective for?",
      options: [
        { id: "a", label: "Learning about roles, referrals, and industry trends" },
        { id: "b", label: "Spamming recruiters with unrelated messages" },
        { id: "c", label: "Replacing all technical practice" },
        { id: "d", label: "Posting only memes" },
      ],
      correctOptionId: "a",
      explanation: "Thoughtful connections and engagement open doors to opportunities and mentorship.",
    },
    {
      id: "q4",
      question: "How often should you update LinkedIn when learning React?",
      options: [
        { id: "a", label: "When you complete meaningful projects or gain new skills" },
        { id: "b", label: "Never — set once and forget" },
        { id: "c", label: "Every hour with minor typo fixes" },
        { id: "d", label: "Only after 20 years experience" },
      ],
      correctOptionId: "a",
      explanation: "Update after certifications, shipped projects, or role changes to stay discoverable.",
    },
    {
      id: "q5",
      question: "What is a good LinkedIn post topic for a React learner?",
      options: [
        { id: "a", label: "What you built, what you learned, and a short technical insight" },
        { id: "b", label: "Copy-pasted job descriptions" },
        { id: "c", label: "Complaints only" },
        { id: "d", label: "Confidential employer code" },
      ],
      correctOptionId: "a",
      explanation: "Sharing build logs and lessons shows growth and attracts like-minded developers and recruiters.",
    },
  ],
};

export const optional03Quiz: LessonQuiz = {
  lessonIdPattern: /optional.*resume|optional.*interview|optional.*salary/i,
  title: "Optional — Interview & Career Quiz",
  subtitle: "Resume, interviews, and negotiation basics",
  questions: [
    {
      id: "q1",
      question: "What should a React developer resume emphasize?",
      options: [
        { id: "a", label: "Projects, impact, and relevant tech stack — not every unrelated job detail" },
        { id: "b", label: "A 10-page essay on childhood" },
        { id: "c", label: "Lorem ipsum filler text" },
        { id: "d", label: "Only soft skills with zero projects" },
      ],
      correctOptionId: "a",
      explanation: "Recruiters scan for React, JavaScript, tools, and proof you shipped something.",
    },
    {
      id: "q2",
      question: "In technical interviews, what is the STAR method used for?",
      options: [
        { id: "a", label: "Structuring behavioral answers: Situation, Task, Action, Result" },
        { id: "b", label: "Sorting arrays in React" },
        { id: "c", label: "Styling with Tailwind" },
        { id: "d", label: "Configuring webpack" },
      ],
      correctOptionId: "a",
      explanation: "STAR keeps behavioral answers focused and shows measurable outcomes.",
    },
    {
      id: "q3",
      question: "Before a React interview, what should you practice?",
      options: [
        { id: "a", label: "Hooks, component design, JS fundamentals, and explaining past projects" },
        { id: "b", label: "Only memorizing syntax with no projects" },
        { id: "c", label: "Avoiding all coding practice" },
        { id: "d", label: "Only CSS animations" },
      ],
      correctOptionId: "a",
      explanation: "Interviews test React patterns, JavaScript, system thinking, and how you communicate trade-offs.",
    },
    {
      id: "q4",
      question: "When negotiating salary, what helps?",
      options: [
        { id: "a", label: "Researching market rates and articulating your value with evidence" },
        { id: "b", label: "Accepting the first number with no questions always" },
        { id: "c", label: "Threatening to quit before an offer" },
        { id: "d", label: "Refusing to discuss compensation ever" },
      ],
      correctOptionId: "a",
      explanation: "Data on market rates plus your projects/skills support a fair negotiation conversation.",
    },
    {
      id: "q5",
      question: "Why prepare questions to ask the interviewer?",
      options: [
        { id: "a", label: "Shows interest and helps you evaluate if the team/role fits you" },
        { id: "b", label: "Interviewers forbid questions" },
        { id: "c", label: "It ends the interview immediately" },
        { id: "d", label: "Only the interviewer may ask questions" },
      ],
      correctOptionId: "a",
      explanation: "Asking about team, stack, and growth shows engagement and clarifies expectations.",
    },
  ],
};
