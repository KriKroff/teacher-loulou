import type { QuizQuestion } from "@/types";

interface SavedAnswers {
  questionIds: string[];
  answers: { questionId: string; correct: boolean }[];
}

/**
 * Rebuilds the questions of an interrupted quiz, in their original order.
 * Returns null when it can't be resumed: a question was removed since, nothing was
 * answered, or everything was.
 */
export function restoreSession(saved: SavedAnswers | null, pool: QuizQuestion[]) {
  if (!saved) return null;
  const byId = new Map(pool.map((q) => [q.id, q]));
  const questions = saved.questionIds.map((id) => byId.get(id)).filter((q) => q !== undefined);
  if (questions.length !== saved.questionIds.length) return null;
  const answered = new Set(saved.answers.map((a) => a.questionId));
  // The session is saved right after an answer: resume on the first unanswered question.
  const nextIndex = questions.findIndex((q) => !answered.has(q.id));
  if (answered.size === 0 || nextIndex === -1) return null;
  return {
    questions,
    nextIndex,
    answers: saved.answers,
    score: saved.answers.filter((a) => a.correct).length,
  };
}
