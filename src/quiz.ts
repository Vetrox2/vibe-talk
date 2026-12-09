/**
 * Quiz questions. PLACEHOLDERS: Vetrox will send the real questions and answers.
 * `correct` is the id of the right option. Keep 2–4 options per question.
 */
export type QuizQuestion = { id: string; text: string; options: { id: string; text: string }[]; correct: string }

export const QUIZ: QuizQuestion[] = [
  {
    id: 'q1',
    text: 'Who coined the term "vibe coding"?',
    options: [
      { id: 'a', text: 'Andrej Karpathy' },
      { id: 'b', text: 'Sundar Pichai' },
      { id: 'c', text: 'Linus Torvalds' },
      { id: 'd', text: 'Sam Altman' },
    ],
    correct: 'a',
  },
  {
    id: 'q2',
    text: 'Where did versions A and B really differ?',
    options: [
      { id: 'a', text: 'How the app looked' },
      { id: 'b', text: 'Number of bugs' },
      { id: 'c', text: 'Structure of the code' },
      { id: 'd', text: 'Speed of the app' },
    ],
    correct: 'c',
  },
  {
    id: 'q3',
    text: 'What does MCP give an AI agent?',
    options: [
      { id: 'a', text: 'A bigger context window' },
      { id: 'b', text: 'One standard way to use tools' },
      { id: 'c', text: 'A faster model' },
      { id: 'd', text: 'Free tokens' },
    ],
    correct: 'b',
  },
]

export const QUIZ_CORRECT: Record<string, string> = Object.fromEntries(QUIZ.map((q) => [q.id, q.correct]))
