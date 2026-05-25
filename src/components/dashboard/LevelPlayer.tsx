"use client";

import { useCallback, useEffect, useState } from "react";
import { Play, SendHorizontal } from "lucide-react";

import { CodeMonacoEditor } from "@/components/code/CodeMonacoEditor";
import { CodeStdinField } from "@/components/code/CodeStdinField";
import { CodeTerminalOutput } from "@/components/code/CodeTerminalOutput";
import { CfPanel } from "@/components/portal/CfPanel";
import { Button } from "@/components/ui/Button";
import { languageNameToJdoodle } from "@/lib/jdoodle";

type AssignmentPayload = {
  id: string;
  sortOrder: number;
  unlocked: boolean;
  title: string;
  lastPassed: boolean;
  description: string;
  starterCode?: string;
};

type LevelCompletionPayload = {
  percent: number;
  cleared: boolean;
  lessonsPercent: number;
  quizBestScore: number;
  assignmentsPercent: number;
  clearedAt: string | null;
};

type LevelPayload = {
  level: {
    id: string;
    levelNumber: number;
    category?: "BASIC" | "MEDIUM" | "ADVANCED";
    language: { name: string };
  };
  lessons: Array<{
    id: string;
    order: number;
    title: string;
    content: string;
    completed: boolean;
    unlocked: boolean;
  }>;
  quiz: { id: string; unlocked: boolean; questionCount: number; bestScore: number | null } | null;
  assignments: AssignmentPayload[];
  completion: LevelCompletionPayload | null;
};

type AssignDraft = {
  code: string;
  stdin: string;
  runPreview: string;
  result: string | null;
};

type QuizQuestion = {
  id: string;
  question: string;
  options: string[];
};

type QuizResultRow = {
  questionId: string;
  question: string;
  chosen: string;
  correctAnswer: string;
  isRight: boolean;
};

type QuizFeedback = {
  score: number;
  correct: number;
  total: number;
  results: QuizResultRow[];
};

export function LevelPlayer({ levelId }: { levelId: string }) {
  const [data, setData] = useState<LevelPayload | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[] | null>(
    null,
  );
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [quizFeedback, setQuizFeedback] = useState<QuizFeedback | null>(null);

  const [assignDraft, setAssignDraft] = useState<Record<string, AssignDraft>>({});

  const load = useCallback(async () => {
    setErr(null);
    const res = await fetch(`/api/student/level/${levelId}`);
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      setErr((json as { error?: string })?.error || "Failed to load level");
      return;
    }
    const payload = json as LevelPayload;
    const initDraft: Record<string, AssignDraft> = {};
    for (const a of payload.assignments ?? []) {
      initDraft[a.id] = {
        code: typeof a.starterCode === "string" ? a.starterCode : "",
        stdin: "",
        runPreview: "",
        result: null,
      };
    }
    setAssignDraft(initDraft);
    setData(payload);
    setQuizQuestions(null);
    setAnswers({});
    setQuizFeedback(null);
  }, [levelId]);

  useEffect(() => {
    void load();
  }, [load]);

  const quiz = data?.quiz ?? null;

  const monacoLanguage = data?.level
    ? languageNameToJdoodle(data.level.language.name).monacoLanguage
    : "c";

  const solutionFileLabel = (() => {
    const ext =
      monacoLanguage === "python"
        ? "py"
        : monacoLanguage === "cpp"
          ? "cpp"
          : monacoLanguage === "java"
            ? "java"
            : "c";
    return `solution.${ext}`;
  })();

  const openQuiz = async () => {
    if (!quiz?.unlocked) return;
    setQuizFeedback(null);
    setErr(null);
    const res = await fetch(`/api/student/quiz/${quiz.id}`);
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      setErr((json as { error?: string })?.error || "Cannot load quiz");
      return;
    }
    const qs = (json as { questions?: QuizQuestion[] }).questions ?? [];
    setQuizQuestions(qs);
    setAnswers({});
  };

  const submitQuiz = async () => {
    if (!quiz) return;
    setBusyId("quiz");
    setErr(null);
    try {
      const res = await fetch(`/api/student/quiz/${quiz.id}/attempt`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error((json as { error?: string })?.error || "Quiz failed");
      }
      const feedback = json as QuizFeedback;
      setQuizFeedback(feedback);
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Quiz failed");
    } finally {
      setBusyId(null);
    }
  };

  const runOne = async (assignmentId: string) => {
    const A = data?.assignments?.find((a) => a.id === assignmentId);
    if (!A?.unlocked || !data?.level) return;
    const d = assignDraft[assignmentId];
    if (!d) return;
    setBusyId(`run:${assignmentId}`);
    setErr(null);
    try {
      const res = await fetch("/api/jdoodle/execute", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          script: d.code,
          stdin: d.stdin,
          languageName: data.level.language.name,
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error((json as { error?: string })?.error || "Run failed");
      }
      const preview = String((json as { display?: string }).display ?? "");
      setAssignDraft((prev) => ({
        ...prev,
        [assignmentId]: { ...prev[assignmentId], runPreview: preview },
      }));
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Run failed");
    } finally {
      setBusyId(null);
    }
  };

  const submitOne = async (assignmentId: string) => {
    const A = data?.assignments?.find((a) => a.id === assignmentId);
    if (!A?.unlocked) return;
    const d = assignDraft[assignmentId];
    if (!d) return;
    setBusyId(`sub:${assignmentId}`);
    setErr(null);
    try {
      const res = await fetch(`/api/student/assignment/${assignmentId}/submit`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code: d.code, stdin: d.stdin }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error((json as { error?: string })?.error || "Submit failed");
      }
      const passed = (json as { passed?: boolean }).passed;
      setAssignDraft((prev) => ({
        ...prev,
        [assignmentId]: {
          ...prev[assignmentId],
          result: passed
            ? "Passed — stdout matches expected."
            : "Not yet — stdout does not match. Use Run to debug.",
        },
      }));
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Submit failed");
    } finally {
      setBusyId(null);
    }
  };

  function patchDraft(id: string, patch: Partial<AssignDraft>) {
    setAssignDraft((prev) => {
      const base = prev[id] ?? {
        code: "",
        stdin: "",
        runPreview: "",
        result: null,
      };
      return { ...prev, [id]: { ...base, ...patch } };
    });
  }

  async function completeLesson(lessonId: string) {
    setBusyId(lessonId);
    setErr(null);
    try {
      const res = await fetch(`/api/student/lessons/${lessonId}/complete`, {
        method: "POST",
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          (json as { error?: string })?.error || "Could not complete",
        );
      }
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not complete");
    } finally {
      setBusyId(null);
    }
  }

  if (!data) {
    return (
      <div className="text-sm font-semibold text-slate-600 dark:text-slate-300/80">
        Loading level…
      </div>
    );
  }

  const completion = data.completion;
  const categoryLabel =
    data.level.category === "MEDIUM"
      ? "Medium"
      : data.level.category === "ADVANCED"
        ? "Advanced"
        : "Basic";

  return (
    <div className="space-y-5">
      <CfPanel title="How this level works">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Finish lessons in order, then the quiz (60%+) to unlock coding labs. Each level has two small
          assignments: in-browser editor and remote runs, with server-side grading matched to expected output.
        </p>
      </CfPanel>

      {completion ? (
        <CfPanel
          title={
            completion.cleared
              ? `Level cleared · ${categoryLabel} tier`
              : `Your level score · ${categoryLabel} tier`
          }
        >
          <div className="grid gap-4 md:grid-cols-[auto_1fr] md:items-center">
            <div
              className={
                completion.cleared
                  ? "flex flex-col items-center justify-center rounded-lg border border-emerald-300 bg-emerald-50 px-6 py-4 text-emerald-900 dark:border-emerald-900/40 dark:bg-emerald-950/40 dark:text-emerald-100"
                  : "flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-slate-50 px-6 py-4 text-slate-900 dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
              }
            >
              <div className="text-3xl font-bold tabular-nums">
                {completion.percent}%
              </div>
              <div className="mt-1 text-[11px] font-bold uppercase tracking-wide">
                {completion.cleared ? "Cleared" : "In progress"}
              </div>
              {completion.clearedAt ? (
                <div className="mt-1 text-[10px] text-emerald-800/80 dark:text-emerald-200/80">
                  {new Date(completion.clearedAt).toLocaleDateString()}
                </div>
              ) : null}
            </div>
            <dl className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg bg-slate-50 py-3 dark:bg-white/5">
                <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                  Lessons
                </dt>
                <dd className="mt-1 text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                  {completion.lessonsPercent}%
                </dd>
              </div>
              <div className="rounded-lg bg-slate-50 py-3 dark:bg-white/5">
                <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                  Quiz best
                </dt>
                <dd className="mt-1 text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                  {completion.quizBestScore}%
                </dd>
              </div>
              <div className="rounded-lg bg-slate-50 py-3 dark:bg-white/5">
                <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                  Assignments
                </dt>
                <dd className="mt-1 text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                  {completion.assignmentsPercent}%
                </dd>
              </div>
            </dl>
          </div>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            Score is 30% lessons + 40% best quiz + 30% assignments and is saved to your profile.
          </p>
        </CfPanel>
      ) : null}

      {err ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 dark:border-rose-900/40 dark:bg-rose-950/40 dark:text-rose-200">
          {err}
        </div>
      ) : null}

      <CfPanel title="Lessons">
        <div className="grid gap-3">
          {data.lessons.map((l) => (
            <div
              key={l.id}
              className="rounded-md border border-slate-200/90 bg-slate-50/40 p-4 dark:border-white/10 dark:bg-white/[0.02]"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    {l.order}. {l.title}
                  </div>
                  <div className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {l.content}
                  </div>
                </div>
                <div className="flex flex-col items-stretch gap-2 sm:items-end">
                  {!l.unlocked ? (
                    <span className="rounded-md bg-slate-200/60 px-3 py-1.5 text-center text-xs font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
                      Locked
                    </span>
                  ) : l.completed ? (
                    <span className="rounded-md bg-emerald-500/15 px-3 py-1.5 text-center text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                      Completed
                    </span>
                  ) : (
                    <Button
                      type="button"
                      disabled={busyId === l.id}
                      onClick={() => completeLesson(l.id)}
                    >
                      {busyId === l.id ? "Saving…" : "Mark complete"}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </CfPanel>

      <CfPanel title="Quiz">
        {!quiz ? (
          <div className="text-sm text-slate-600 dark:text-slate-400">No quiz for this level.</div>
        ) : !quiz.unlocked ? (
          <div className="text-sm text-slate-600 dark:text-slate-400">
            Complete all lessons to unlock the quiz.
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-sm text-slate-600 dark:text-slate-400">
              Best score:{" "}
              <span className="font-semibold text-slate-900 dark:text-white">
                {quiz.bestScore ?? "—"}
              </span>
              {quiz.bestScore != null && quiz.bestScore < 60 ? (
                <span className="ml-2 text-rose-600 dark:text-rose-400">
                  Need 60%+ to unlock assignment.
                </span>
              ) : null}
            </div>

            {!quizQuestions ? (
              <Button type="button" variant="outline" onClick={openQuiz}>
                Load questions
              </Button>
            ) : (
              <div className="space-y-4">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Questions and options are shuffled freshly every time you load
                  the quiz, so no two students see the exact same paper.
                </div>
                {quizQuestions.map((q, qi) => (
                  <div
                    key={q.id}
                    className="rounded-md border border-slate-200/90 p-4 dark:border-white/10"
                  >
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      Q{qi + 1}. {q.question}
                    </div>
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      {q.options.map((text, idx) => {
                        const label = String.fromCharCode(65 + idx);
                        return (
                          <label
                            key={`${q.id}-${idx}`}
                            className="flex cursor-pointer items-center gap-2 rounded-md border border-slate-200/90 px-3 py-2 text-sm font-medium dark:border-white/10"
                          >
                            <input
                              type="radio"
                              name={q.id}
                              checked={answers[q.id] === text}
                              onChange={() =>
                                setAnswers((prev) => ({ ...prev, [q.id]: text }))
                              }
                            />
                            <span>
                              {label}) {text}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
                <Button type="button" disabled={busyId === "quiz"} onClick={submitQuiz}>
                  {busyId === "quiz" ? "Submitting…" : "Submit quiz"}
                </Button>
                {quizFeedback ? (
                  <div className="space-y-3">
                    <div className="text-sm font-semibold text-[var(--brand-1)]">
                      Score: {quizFeedback.score}% ({quizFeedback.correct}/
                      {quizFeedback.total} correct)
                    </div>
                    <div className="space-y-2">
                      {quizFeedback.results.map((r, ri) => (
                        <div
                          key={r.questionId}
                          className={`rounded-md border px-3 py-2 text-xs ${
                            r.isRight
                              ? "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900/40 dark:bg-emerald-950/40 dark:text-emerald-100"
                              : "border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900/40 dark:bg-rose-950/40 dark:text-rose-100"
                          }`}
                        >
                          <div className="font-semibold">
                            Q{ri + 1}. {r.question}
                          </div>
                          <div className="mt-1">
                            Your answer:{" "}
                            <span className="font-mono">
                              {r.chosen || "(no answer)"}
                            </span>
                          </div>
                          {!r.isRight ? (
                            <div className="mt-0.5">
                              Correct answer:{" "}
                              <span className="font-mono">
                                {r.correctAnswer}
                              </span>
                            </div>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            )}
          </div>
        )}
      </CfPanel>

      <CfPanel title="Coding assignments">
        {!data.assignments?.length ? (
          <div className="text-sm text-slate-600 dark:text-slate-400">No assignments for this level.</div>
        ) : !data.assignments[0]?.unlocked ? (
          <div className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
            <p>Pass the quiz with at least 60% to unlock both coding labs.</p>
            <ul className="list-inside list-disc space-y-1">
              {data.assignments.map((a) => (
                <li key={a.id}>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{a.title}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="space-y-10">
            {data.assignments.map((a) => {
              const d = assignDraft[a.id];
              if (!d) return null;
              const running = busyId === `run:${a.id}`;
              const submitting = busyId === `sub:${a.id}`;
              return (
                <div
                  key={a.id}
                  className="space-y-4 border-b border-slate-200/80 pb-10 last:border-b-0 last:pb-0 dark:border-white/10"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      Lab {a.sortOrder}: {a.title}
                    </div>
                    {a.lastPassed ? (
                      <span className="text-xs font-bold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
                        Passed
                      </span>
                    ) : null}
                  </div>
                  {a.description ? (
                    <div className="rounded-lg border border-slate-200/90 bg-slate-50/60 p-4 text-sm leading-relaxed text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                      {a.description}
                    </div>
                  ) : null}

                  <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_min(100%,20rem)] lg:items-start">
                    <CodeMonacoEditor
                      value={d.code}
                      onChange={(v) => patchDraft(a.id, { code: v })}
                      language={monacoLanguage}
                      height={360}
                      readOnly={a.lastPassed}
                      title="Your solution"
                      fileLabel={solutionFileLabel}
                      className="lg:sticky lg:top-4"
                    />

                    <div className="flex flex-col gap-4">
                      <CodeStdinField
                        value={d.stdin}
                        onChange={(v) => patchDraft(a.id, { stdin: v })}
                        disabled={a.lastPassed}
                      />

                      <div className="flex flex-col gap-2 sm:flex-row">
                        <Button
                          type="button"
                          variant="outline"
                          className="flex-1 border-slate-200 dark:border-white/15"
                          disabled={running || a.lastPassed}
                          onClick={() => void runOne(a.id)}
                          leftIcon={<Play className="h-4 w-4 opacity-90" aria-hidden />}
                        >
                          {running ? "Running…" : "Run"}
                        </Button>
                        <Button
                          type="button"
                          className="flex-1"
                          disabled={submitting || a.lastPassed}
                          onClick={() => void submitOne(a.id)}
                          leftIcon={<SendHorizontal className="h-4 w-4 opacity-90" aria-hidden />}
                        >
                          {submitting ? "Submitting…" : "Submit"}
                        </Button>
                      </div>

                      {d.runPreview ? (
                        <CodeTerminalOutput title="Run output" value={d.runPreview} />
                      ) : (
                        <CodeTerminalOutput
                          title="Run output"
                          value=""
                          emptyText="Run to preview program output for this lab."
                        />
                      )}
                      {d.result ? (
                        <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                          {d.result}
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CfPanel>
    </div>
  );
}
