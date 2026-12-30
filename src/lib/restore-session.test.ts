import { test } from "node:test";
import assert from "node:assert/strict";
import { restoreSession } from "./restore-session";
import type { QuizQuestion } from "@/types";

const q = (id: string): QuizQuestion => ({ id, question: id, type: "qcm" });
const pool = ["a", "b", "c", "d", "e"].map(q);
const ok = (questionId: string, correct = true) => ({ questionId, correct });

test("resumes the same questions, in order, on the first unanswered one", () => {
  const r = restoreSession({ questionIds: ["d", "a", "c"], answers: [ok("d"), ok("a", false)] }, pool);
  assert.deepEqual(r?.questions.map((x) => x.id), ["d", "a", "c"]);
  assert.equal(r?.nextIndex, 2);
  assert.equal(r?.score, 1);
});

test("cannot resume when a question no longer exists", () => {
  assert.equal(restoreSession({ questionIds: ["a", "gone"], answers: [ok("a")] }, pool), null);
});

test("cannot resume an empty, unanswered or finished session", () => {
  assert.equal(restoreSession(null, pool), null);
  assert.equal(restoreSession({ questionIds: ["a", "b"], answers: [] }, pool), null);
  assert.equal(restoreSession({ questionIds: ["a", "b"], answers: [ok("a"), ok("b")] }, pool), null);
});
