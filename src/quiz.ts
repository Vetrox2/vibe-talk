/**
 * Quiz questions (from the Kahoot quiz, only those that still match the talk).
 * `correct` lists the ids of every right option.
 */
export type QuizQuestion = { id: string; text: string; options: { id: string; text: string }[]; correct: string[]; revealImage?: string }

export const QUIZ: QuizQuestion[] = [
  {
    id: 'q1',
    text: 'Who coined the term "vibe coding"?',
    options: [
      { id: 'a', text: 'Sam Altman' },
      { id: 'b', text: 'Andrej Karpathy' },
      { id: 'c', text: 'Elon Musk' },
      { id: 'd', text: 'Bill Gates' },
    ],
    correct: ['b'],
  },
  {
    id: 'q2',
    text: 'When did the term "vibe coding" appear?',
    options: [
      { id: 'a', text: 'Early 2023' },
      { id: 'b', text: 'Mid 2024' },
      { id: 'c', text: 'Early 2025' },
      { id: 'd', text: 'Early 2026' },
    ],
    correct: ['c'],
  },
  {
    id: 'q3',
    text: 'What is the latest stage of "autocomplete → chat → …"?',
    options: [
      { id: 'a', text: 'Fully autonomous apps that need no developer' },
      { id: 'b', text: 'Voice-controlled autocomplete' },
      { id: 'c', text: 'A bigger chat window with more history' },
      { id: 'd', text: 'Agents built into the editor that edit files and run tests' },
    ],
    correct: ['d'],
  },
  {
    id: 'q4',
    text: 'Both apps A and B worked and looked similar. Where was the difference?',
    options: [
      { id: 'a', text: 'In the code structure' },
      { id: 'b', text: 'In the tax calculations' },
      { id: 'c', text: 'In the number of features' },
      { id: 'd', text: 'In the speed of loading the page' },
    ],
    correct: ['a'],
  },
  {
    id: 'q5',
    text: 'What is a skill?',
    options: [
      { id: 'a', text: 'A plugin that retrains the model' },
      { id: 'b', text: 'A folder with a SKILL.md file of instructions' },
      { id: 'c', text: 'A saved prompt that you paste into the chat' },
      { id: 'd', text: 'A setting that makes the model write cleaner code' },
    ],
    correct: ['b'],
  },
  {
    id: 'q6',
    text: 'What is a subagent?',
    options: [
      { id: 'a', text: 'A separate session with its own fresh context that returns only the result' },
      { id: 'b', text: 'A second chat tab with the same conversation' },
      { id: 'c', text: 'A smaller, cheaper model that checks the main one' },
      { id: 'd', text: 'A background process that auto-saves your code' },
    ],
    correct: ['a'],
  },
  {
    id: 'q7',
    text: 'Why do we split work between subagents?',
    options: [
      { id: 'a', text: 'Because one agent can only handle a single file' },
      { id: 'b', text: 'Because subagents never make mistakes' },
      { id: 'c', text: 'Because it is always cheaper than one long session' },
      { id: 'd', text: 'Because a fresh context keeps the requirements from getting buried' },
    ],
    correct: ['d'],
  },
  {
    id: 'q8',
    text: 'What does the tester do in the example pipeline?',
    options: [
      { id: 'a', text: 'Writes unit tests before the planner starts' },
      { id: 'b', text: 'Reads the code and looks for bugs that tests miss' },
      { id: 'c', text: "Runs the app and reports what doesn't work" },
      { id: 'd', text: 'Checks that the code follows the style guide' },
    ],
    correct: ['c'],
  },
  {
    id: 'q9',
    text: 'What is the "70% problem"?',
    options: [
      { id: 'a', text: 'AI gets you to about 70% of a product fast' },
      { id: 'b', text: "70% of developers don't trust AI tools" },
      { id: 'c', text: 'AI gets 70% of the answers wrong' },
      { id: 'd', text: 'AI can only write 70% of the languages developers use' },
    ],
    correct: ['a'],
  },
  {
    id: 'q10',
    text: 'What happens when we reach the Claude limit?',
    options: [
      { id: 'a', text: 'We all die' },
      { id: 'b', text: 'Coffee break' },
      { id: 'c', text: 'Return to Monke' },
      { id: 'd', text: 'idk' },
    ],
    correct: ['a', 'b', 'c', 'd'],
    revealImage: 'img/apes-2.gif',
  },
]

export const QUIZ_CORRECT: Record<string, string[]> = Object.fromEntries(QUIZ.map((q) => [q.id, q.correct]))
