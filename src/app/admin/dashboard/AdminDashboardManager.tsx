"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertTriangle, Trash2, X } from "lucide-react";

import { CfPanel } from "@/components/portal/CfPanel";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

type Lang = { id: string; name: string; _count?: { levels: number } };
type LevelCategory = "BASIC" | "MEDIUM" | "ADVANCED";
type LevelRow = {
  id: string;
  levelNumber: number;
  category?: LevelCategory;
  categoryLevelNumber?: number;
};
const LEVEL_CATEGORIES: LevelCategory[] = ["BASIC", "MEDIUM", "ADVANCED"];

type QuizDraft = {
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: "A" | "B" | "C" | "D";
};

function createEmptyQuestion(): QuizDraft {
  return {
    question: "",
    optionA: "",
    optionB: "",
    optionC: "",
    optionD: "",
    correctAnswer: "A",
  };
}

type LessonDraft = {
  // Server id when this draft already exists in the database. `null` means it's
  // a new lesson that hasn't been POSTed yet.
  id: string | null;
  title: string;
  content: string;
  order: number;
};

function createEmptyLesson(order: number): LessonDraft {
  return { id: null, title: "", content: "", order };
}

type AssignmentDraft = {
  // Server id when this draft already exists. `null` means it's a new lab
  // that hasn't been POSTed yet.
  id: string | null;
  sortOrder: number;
  title: string;
  description: string;
  starterCode: string;
  expectedOutput: string;
  timeLimit: number;
  // Only meaningful for saved labs — how many student submissions exist.
  submissionCount: number;
};

function createEmptyAssignment(sortOrder: number): AssignmentDraft {
  return {
    id: null,
    sortOrder,
    title: "",
    description: "",
    starterCode: "print('hello')",
    expectedOutput: "hello",
    timeLimit: 30,
    submissionCount: 0,
  };
}

export function AdminDashboardManager() {
  const [languages, setLanguages] = useState<Lang[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const [langName, setLangName] = useState("");
  const [selLang, setSelLang] = useState<string>("");
  const [levels, setLevels] = useState<LevelRow[]>([]);
  const [levelNum, setLevelNum] = useState(1);
  const [levelCategory, setLevelCategory] = useState<LevelCategory>("BASIC");

  const [lessonLevelId, setLessonLevelId] = useState("");
  const [lessonItems, setLessonItems] = useState<LessonDraft[]>([]);
  const [lessonStatus, setLessonStatus] = useState<
    | { kind: "idle" }
    | { kind: "loading" }
    | { kind: "missing-level" }
    | { kind: "no-lessons" }
    | { kind: "loaded"; count: number }
    | { kind: "error"; message: string }
  >({ kind: "idle" });
  const [editingLessonIndex, setEditingLessonIndex] = useState<number | null>(
    null,
  );
  const [lessonBusyIndex, setLessonBusyIndex] = useState<number | null>(null);

  const [quizLevelId, setQuizLevelId] = useState("");
  const [quizReplace, setQuizReplace] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<QuizDraft[]>([
    createEmptyQuestion(),
  ]);
  const [quizStatus, setQuizStatus] = useState<
    | { kind: "idle" }
    | { kind: "loading" }
    | { kind: "missing-level" }
    | { kind: "no-quiz" }
    | { kind: "loaded"; count: number }
    | { kind: "error"; message: string }
  >({ kind: "idle" });
  const [savedCount, setSavedCount] = useState(0);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  const [asgLevelId, setAsgLevelId] = useState("");
  const [asgItems, setAsgItems] = useState<AssignmentDraft[]>([]);
  const [asgStatus, setAsgStatus] = useState<
    | { kind: "idle" }
    | { kind: "loading" }
    | { kind: "missing-level" }
    | { kind: "no-assignments" }
    | { kind: "loaded"; count: number }
    | { kind: "error"; message: string }
  >({ kind: "idle" });
  const [editingAsgIndex, setEditingAsgIndex] = useState<number | null>(null);
  const [asgBusyIndex, setAsgBusyIndex] = useState<number | null>(null);
  const [asgDeleteIdx, setAsgDeleteIdx] = useState<number | null>(null);
  const [asgDeleteConfirmText, setAsgDeleteConfirmText] = useState("");
  const [asgDeleteError, setAsgDeleteError] = useState<string | null>(null);
  const asgDeleteInputRef = useRef<HTMLInputElement>(null);

  const refreshLanguages = useCallback(async () => {
    setErr(null);
    const res = await fetch("/api/admin/languages");
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      setErr((json as { error?: string })?.error || "Failed to load languages");
      return;
    }
    setLanguages((json as { languages: Lang[] }).languages ?? []);
  }, []);

  const refreshLevels = useCallback(async (languageId: string) => {
    if (!languageId) {
      setLevels([]);
      return;
    }
    setErr(null);
    const res = await fetch(`/api/admin/languages/${languageId}`);
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      setErr((json as { error?: string })?.error || "Failed to load levels");
      return;
    }
    const lang = (json as { language?: { levels: LevelRow[] } }).language;
    setLevels(lang?.levels ?? []);
  }, []);

  useEffect(() => {
    void refreshLanguages();
  }, [refreshLanguages]);

  useEffect(() => {
    void refreshLevels(selLang);
  }, [selLang, refreshLevels]);

  async function createLanguage() {
    setMsg(null);
    setErr(null);
    const res = await fetch("/api/admin/languages", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: langName }),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      setErr((json as { error?: string })?.error || "Create failed");
      return;
    }
    setLangName("");
    setMsg("Language created.");
    await refreshLanguages();
  }

  async function createLevel() {
    setMsg(null);
    setErr(null);
    const res = await fetch("/api/admin/levels", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        languageId: selLang,
        levelNumber: levelNum,
        category: levelCategory,
      }),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      setErr((json as { error?: string })?.error || "Level create failed");
      return;
    }
    const created = (json as { level?: LevelRow }).level;
    setMsg(
      created
        ? `Level created (${created.category ?? levelCategory} #${created.categoryLevelNumber ?? "?"}).`
        : "Level created.",
    );
    await refreshLevels(selLang);
  }

  const loadExistingLessons = useCallback(async (rawLevelId: string) => {
    const levelId = rawLevelId.trim();
    if (!levelId) {
      setLessonStatus({ kind: "idle" });
      setLessonItems([]);
      setEditingLessonIndex(null);
      return;
    }
    setLessonStatus({ kind: "loading" });
    try {
      const res = await fetch(
        `/api/admin/lessons?levelId=${encodeURIComponent(levelId)}`,
      );
      if (res.status === 404) {
        setLessonStatus({ kind: "missing-level" });
        setLessonItems([]);
        setEditingLessonIndex(null);
        return;
      }
      const json = (await res.json().catch(() => null)) as
        | { lessons?: LessonDraft[]; error?: string }
        | null;
      if (!res.ok) {
        setLessonStatus({
          kind: "error",
          message: json?.error || "Failed to load lessons.",
        });
        return;
      }
      const fetched = (json?.lessons ?? []).map((l) => ({
        id: l.id,
        title: l.title,
        content: l.content,
        order: l.order,
      }));
      if (fetched.length === 0) {
        setLessonStatus({ kind: "no-lessons" });
        setLessonItems([]);
        setEditingLessonIndex(null);
        return;
      }
      setLessonItems(fetched);
      setLessonStatus({ kind: "loaded", count: fetched.length });
      setEditingLessonIndex(null);
    } catch (e) {
      setLessonStatus({
        kind: "error",
        message: e instanceof Error ? e.message : "Failed to load lessons.",
      });
    }
  }, []);

  useEffect(() => {
    const id = lessonLevelId.trim();
    if (!id) {
      setLessonStatus({ kind: "idle" });
      setLessonItems([]);
      setEditingLessonIndex(null);
      return;
    }
    const handle = setTimeout(() => {
      void loadExistingLessons(id);
    }, 350);
    return () => clearTimeout(handle);
  }, [lessonLevelId, loadExistingLessons]);

  function updateLessonDraft(idx: number, patch: Partial<LessonDraft>) {
    setLessonItems((prev) =>
      prev.map((l, i) => (i === idx ? { ...l, ...patch } : l)),
    );
  }

  function addLessonDraft() {
    setLessonItems((prev) => {
      const nextOrder =
        prev.reduce((max, l) => Math.max(max, l.order), 0) + 1 || 1;
      const next = [...prev, createEmptyLesson(nextOrder)];
      setEditingLessonIndex(next.length - 1);
      return next;
    });
  }

  async function saveLesson(idx: number) {
    const draft = lessonItems[idx];
    if (!draft) return;
    setMsg(null);
    setErr(null);

    const title = draft.title.trim();
    const content = draft.content.trim();
    const order = Number(draft.order);
    if (!title || !content || !Number.isFinite(order)) {
      setErr("Title, content, and order are all required.");
      return;
    }
    if (!draft.id && !lessonLevelId.trim()) {
      setErr("Paste a level ID first.");
      return;
    }

    setLessonBusyIndex(idx);
    try {
      if (draft.id) {
        const res = await fetch(`/api/admin/lessons/${draft.id}`, {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ title, content, order }),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok) {
          setErr(
            (json as { error?: string })?.error || "Lesson update failed",
          );
          return;
        }
        setMsg("Lesson updated.");
      } else {
        const res = await fetch("/api/admin/lessons", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            levelId: lessonLevelId.trim(),
            title,
            content,
            order,
          }),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok) {
          setErr(
            (json as { error?: string })?.error || "Lesson create failed",
          );
          return;
        }
        setMsg("Lesson created.");
      }
      await loadExistingLessons(lessonLevelId);
    } finally {
      setLessonBusyIndex(null);
    }
  }

  async function removeLesson(idx: number) {
    const draft = lessonItems[idx];
    if (!draft) return;
    setMsg(null);
    setErr(null);

    if (!draft.id) {
      setLessonItems((prev) => prev.filter((_, i) => i !== idx));
      setEditingLessonIndex((cur) => {
        if (cur === null) return null;
        if (cur === idx) return null;
        if (cur > idx) return cur - 1;
        return cur;
      });
      return;
    }

    if (typeof window !== "undefined") {
      const ok = window.confirm(
        `Delete lesson "${draft.title || "(untitled)"}"? Student progress for this lesson will also be removed.`,
      );
      if (!ok) return;
    }

    setLessonBusyIndex(idx);
    try {
      const res = await fetch(`/api/admin/lessons/${draft.id}`, {
        method: "DELETE",
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        setErr((json as { error?: string })?.error || "Lesson delete failed");
        return;
      }
      setMsg("Lesson deleted.");
      await loadExistingLessons(lessonLevelId);
    } finally {
      setLessonBusyIndex(null);
    }
  }

  const loadExistingQuiz = useCallback(async (rawLevelId: string) => {
    const levelId = rawLevelId.trim();
    if (!levelId) {
      setQuizStatus({ kind: "idle" });
      return;
    }
    setQuizStatus({ kind: "loading" });
    try {
      const res = await fetch(
        `/api/admin/quizzes/${encodeURIComponent(levelId)}`,
      );
      if (res.status === 404) {
        setQuizStatus({ kind: "missing-level" });
        return;
      }
      const json = (await res.json().catch(() => null)) as
        | { quiz?: { id: string; questions: QuizDraft[] } | null; error?: string }
        | null;
      if (!res.ok) {
        setQuizStatus({
          kind: "error",
          message: json?.error || "Failed to load quiz.",
        });
        return;
      }
      const existing = json?.quiz;
      if (!existing) {
        setQuizStatus({ kind: "no-quiz" });
        setQuizQuestions([createEmptyQuestion()]);
        setQuizReplace(false);
        setSavedCount(0);
        setEditingIndex(0);
        return;
      }
      const loaded: QuizDraft[] = existing.questions.length
        ? existing.questions.map((q) => ({
            question: q.question,
            optionA: q.optionA,
            optionB: q.optionB,
            optionC: q.optionC,
            optionD: q.optionD,
            correctAnswer: (["A", "B", "C", "D"] as const).includes(
              q.correctAnswer as QuizDraft["correctAnswer"],
            )
              ? (q.correctAnswer as QuizDraft["correctAnswer"])
              : "A",
          }))
        : [createEmptyQuestion()];
      setQuizQuestions(loaded);
      setQuizReplace(true);
      setQuizStatus({ kind: "loaded", count: existing.questions.length });
      setSavedCount(existing.questions.length);
      setEditingIndex(existing.questions.length === 0 ? 0 : null);
    } catch (e) {
      setQuizStatus({
        kind: "error",
        message: e instanceof Error ? e.message : "Failed to load quiz.",
      });
    }
  }, []);

  useEffect(() => {
    const id = quizLevelId.trim();
    if (!id) {
      setQuizStatus({ kind: "idle" });
      return;
    }
    const handle = setTimeout(() => {
      void loadExistingQuiz(id);
    }, 350);
    return () => clearTimeout(handle);
  }, [quizLevelId, loadExistingQuiz]);

  function updateQuizQuestion(idx: number, patch: Partial<QuizDraft>) {
    setQuizQuestions((prev) =>
      prev.map((q, i) => (i === idx ? { ...q, ...patch } : q)),
    );
  }

  function addQuizQuestion() {
    setQuizQuestions((prev) => {
      const next = [...prev, createEmptyQuestion()];
      setEditingIndex(next.length - 1);
      return next;
    });
  }

  function removeQuizQuestion(idx: number) {
    setQuizQuestions((prev) => {
      if (prev.length <= 1) return prev;
      const next = prev.filter((_, i) => i !== idx);
      if (idx < savedCount) {
        setSavedCount((c) => Math.max(0, c - 1));
      }
      setEditingIndex((cur) => {
        if (cur === null) return null;
        if (cur === idx) return null;
        if (cur > idx) return cur - 1;
        return cur;
      });
      return next;
    });
  }

  async function createQuiz() {
    setMsg(null);
    setErr(null);

    if (!quizLevelId.trim()) {
      setErr("Paste a level ID first.");
      return;
    }
    for (let i = 0; i < quizQuestions.length; i++) {
      const q = quizQuestions[i];
      if (
        !q.question.trim() ||
        !q.optionA.trim() ||
        !q.optionB.trim() ||
        !q.optionC.trim() ||
        !q.optionD.trim()
      ) {
        setErr(`Question ${i + 1}: fill the question and all four options.`);
        return;
      }
    }

    const res = await fetch("/api/admin/quizzes", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        levelId: quizLevelId.trim(),
        replace: quizReplace,
        questions: quizQuestions,
      }),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      setErr((json as { error?: string })?.error || "Quiz create failed");
      return;
    }
    setMsg(
      `Quiz ${quizReplace ? "replaced" : "created"} with ${quizQuestions.length} question${quizQuestions.length === 1 ? "" : "s"}.`,
    );
    setQuizStatus({ kind: "loaded", count: quizQuestions.length });
    setQuizReplace(true);
    setSavedCount(quizQuestions.length);
    setEditingIndex(null);
  }

  const loadExistingAssignments = useCallback(async (rawLevelId: string) => {
    const levelId = rawLevelId.trim();
    if (!levelId) {
      setAsgStatus({ kind: "idle" });
      setAsgItems([]);
      setEditingAsgIndex(null);
      return;
    }
    setAsgStatus({ kind: "loading" });
    try {
      const res = await fetch(
        `/api/admin/assignments?levelId=${encodeURIComponent(levelId)}`,
      );
      if (res.status === 404) {
        setAsgStatus({ kind: "missing-level" });
        setAsgItems([]);
        setEditingAsgIndex(null);
        return;
      }
      const json = (await res.json().catch(() => null)) as
        | {
            assignments?: Array<{
              id: string;
              sortOrder: number;
              title: string;
              description: string;
              starterCode: string;
              expectedOutput: string;
              timeLimit: number | null;
              submissionCount: number;
            }>;
            error?: string;
          }
        | null;
      if (!res.ok) {
        setAsgStatus({
          kind: "error",
          message: json?.error || "Failed to load assignments.",
        });
        return;
      }
      const fetched = (json?.assignments ?? []).map<AssignmentDraft>((a) => ({
        id: a.id,
        sortOrder: a.sortOrder,
        title: a.title,
        description: a.description,
        starterCode: a.starterCode,
        expectedOutput: a.expectedOutput,
        timeLimit: a.timeLimit ?? 30,
        submissionCount: a.submissionCount,
      }));
      if (fetched.length === 0) {
        setAsgStatus({ kind: "no-assignments" });
        setAsgItems([]);
        setEditingAsgIndex(null);
        return;
      }
      setAsgItems(fetched);
      setAsgStatus({ kind: "loaded", count: fetched.length });
      setEditingAsgIndex(null);
    } catch (e) {
      setAsgStatus({
        kind: "error",
        message: e instanceof Error ? e.message : "Failed to load assignments.",
      });
    }
  }, []);

  useEffect(() => {
    const id = asgLevelId.trim();
    if (!id) {
      setAsgStatus({ kind: "idle" });
      setAsgItems([]);
      setEditingAsgIndex(null);
      return;
    }
    const handle = setTimeout(() => {
      void loadExistingAssignments(id);
    }, 350);
    return () => clearTimeout(handle);
  }, [asgLevelId, loadExistingAssignments]);

  function updateAsgDraft(idx: number, patch: Partial<AssignmentDraft>) {
    setAsgItems((prev) =>
      prev.map((a, i) => (i === idx ? { ...a, ...patch } : a)),
    );
  }

  function addAsgDraft() {
    setAsgItems((prev) => {
      const nextOrder =
        prev.reduce((max, a) => Math.max(max, a.sortOrder), 0) + 1 || 1;
      const next = [...prev, createEmptyAssignment(nextOrder)];
      setEditingAsgIndex(next.length - 1);
      return next;
    });
  }

  async function saveAssignment(idx: number) {
    const draft = asgItems[idx];
    if (!draft) return;
    setMsg(null);
    setErr(null);

    const title = draft.title.trim();
    const description = draft.description.trim();
    const expectedOutput = draft.expectedOutput.trim();
    const sortOrder = Number(draft.sortOrder);
    const timeLimit = Number(draft.timeLimit);

    if (!title || !description || !expectedOutput) {
      setErr("Title, description, and expected output are required.");
      return;
    }
    if (!Number.isFinite(sortOrder) || sortOrder < 1) {
      setErr("Sort order must be 1 or greater.");
      return;
    }
    if (!draft.id && !asgLevelId.trim()) {
      setErr("Paste a level ID first.");
      return;
    }

    setAsgBusyIndex(idx);
    try {
      if (draft.id) {
        const res = await fetch(`/api/admin/assignments/${draft.id}`, {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            title,
            description,
            starterCode: draft.starterCode,
            expectedOutput,
            timeLimit: Number.isFinite(timeLimit) ? timeLimit : null,
            sortOrder,
          }),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok) {
          setErr(
            (json as { error?: string })?.error || "Assignment update failed",
          );
          return;
        }
        setMsg("Assignment updated.");
      } else {
        const res = await fetch("/api/admin/assignments", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            levelId: asgLevelId.trim(),
            title,
            description,
            starterCode: draft.starterCode,
            expectedOutput,
            timeLimit: Number.isFinite(timeLimit) ? timeLimit : null,
            sortOrder,
          }),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok) {
          setErr(
            (json as { error?: string })?.error || "Assignment create failed",
          );
          return;
        }
        setMsg("Assignment created.");
      }
      await loadExistingAssignments(asgLevelId);
    } finally {
      setAsgBusyIndex(null);
    }
  }

  function removeAssignment(idx: number) {
    const draft = asgItems[idx];
    if (!draft) return;
    setMsg(null);
    setErr(null);

    // New (unsaved) drafts can be discarded instantly — no server delete and no
    // student data at stake.
    if (!draft.id) {
      setAsgItems((prev) => prev.filter((_, i) => i !== idx));
      setEditingAsgIndex((cur) => {
        if (cur === null) return null;
        if (cur === idx) return null;
        if (cur > idx) return cur - 1;
        return cur;
      });
      return;
    }

    setAsgDeleteIdx(idx);
    setAsgDeleteConfirmText("");
    setAsgDeleteError(null);
  }

  const closeAsgDeleteModal = useCallback(() => {
    if (asgBusyIndex !== null) return;
    setAsgDeleteIdx(null);
    setAsgDeleteConfirmText("");
    setAsgDeleteError(null);
  }, [asgBusyIndex]);

  useEffect(() => {
    if (asgDeleteIdx === null) return;
    const t = window.setTimeout(
      () => asgDeleteInputRef.current?.focus(),
      30,
    );
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAsgDeleteModal();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [asgDeleteIdx, closeAsgDeleteModal]);

  async function confirmDeleteAssignment() {
    if (asgDeleteIdx === null) return;
    const draft = asgItems[asgDeleteIdx];
    if (!draft || !draft.id) return;
    if (asgDeleteConfirmText.trim() !== draft.title) return;

    setAsgBusyIndex(asgDeleteIdx);
    setAsgDeleteError(null);
    try {
      const res = await fetch(`/api/admin/assignments/${draft.id}`, {
        method: "DELETE",
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        setAsgDeleteError(
          (json as { error?: string })?.error || "Assignment delete failed",
        );
        return;
      }
      setMsg("Assignment deleted.");
      setAsgDeleteIdx(null);
      setAsgDeleteConfirmText("");
      await loadExistingAssignments(asgLevelId);
    } catch (e) {
      setAsgDeleteError(
        e instanceof Error ? e.message : "Network error. Please try again.",
      );
    } finally {
      setAsgBusyIndex(null);
    }
  }

  return (
    <div className="space-y-5">
      {msg ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-msg-title"
          onClick={() => setMsg(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/40">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="h-6 w-6 text-emerald-600 dark:text-emerald-300"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.704 5.29a1 1 0 010 1.42l-7.5 7.5a1 1 0 01-1.42 0l-3.5-3.5a1 1 0 111.42-1.42L8.5 12.08l6.79-6.79a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div>
                <div
                  id="admin-msg-title"
                  className="text-base font-extrabold text-slate-900 dark:text-white"
                >
                  Success
                </div>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  {msg}
                </p>
              </div>
            </div>
            <div className="mt-5 flex justify-end">
              <Button type="button" onClick={() => setMsg(null)}>
                OK
              </Button>
            </div>
          </div>
        </div>
      ) : null}
      {err ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-err-title"
          onClick={() => setErr(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <div
                  id="admin-err-title"
                  className="text-base font-extrabold text-slate-900 dark:text-white"
                >
                  Something went wrong
                </div>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  {err}
                </p>
              </div>
            </div>
            <div className="mt-5 flex justify-end">
              <Button type="button" onClick={() => setErr(null)}>
                OK
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      <CfPanel title="1 · Languages">
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <div className="text-xs font-extrabold text-slate-500 dark:text-slate-300/70">
              New language name
            </div>
            <Input
              className="mt-1"
              value={langName}
              onChange={(e) => setLangName(e.target.value)}
              placeholder="e.g. Rust"
            />
          </div>
          <Button type="button" onClick={createLanguage}>
            Create
          </Button>
        </div>
        <div className="mt-4 text-xs font-semibold text-slate-500 dark:text-slate-300/70">
          Existing: {languages.map((l) => l.name).join(", ") || "—"}
        </div>
      </CfPanel>

      <CfPanel title="2 · Levels">
        <div className="mt-4 grid gap-3 md:grid-cols-4">
          <label className="md:col-span-2">
            <div className="text-xs font-extrabold text-slate-500 dark:text-slate-300/70">
              Language
            </div>
            <select
              className="mt-1 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold dark:border-white/10 dark:bg-slate-950 dark:text-white"
              value={selLang}
              onChange={(e) => setSelLang(e.target.value)}
            >
              <option value="">Select…</option>
              {languages.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            <div className="text-xs font-extrabold text-slate-500 dark:text-slate-300/70">
              Category
            </div>
            <select
              className="mt-1 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold dark:border-white/10 dark:bg-slate-950 dark:text-white"
              value={levelCategory}
              onChange={(e) => setLevelCategory(e.target.value as LevelCategory)}
            >
              {LEVEL_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c.charAt(0) + c.slice(1).toLowerCase()}
                </option>
              ))}
            </select>
          </label>
          <label>
            <div className="text-xs font-extrabold text-slate-500 dark:text-slate-300/70">
              Level #
            </div>
            <Input
              className="mt-1"
              type="number"
              value={levelNum}
              onChange={(e) => setLevelNum(Number(e.target.value))}
            />
          </label>
        </div>
        <div className="mt-2 text-[11px] font-medium text-slate-500 dark:text-slate-300/70">
          The tier number inside the category (Basic #1, #2, …) is picked
          automatically. Level # is the overall ordering inside the language.
        </div>
        <div className="mt-3">
          <Button type="button" onClick={createLevel}>
            Create level
          </Button>
        </div>
        <div className="mt-3 text-xs font-semibold text-slate-500 dark:text-slate-300/70">
          Levels:{" "}
          {levels.length
            ? levels.map((l) => l.levelNumber).join(", ")
            : "—"}{" "}
          (copy a level <span className="font-mono">id</span> for forms below)
        </div>
        {levels.length ? (
          <ul className="mt-2 space-y-1 text-xs font-mono text-slate-600 dark:text-slate-300/80">
            {levels.map((l) => {
              const tier = l.category
                ? `${l.category} #${l.categoryLevelNumber ?? "?"}`
                : "—";
              return (
                <li key={l.id}>
                  L{l.levelNumber} [{tier}]: {l.id}
                </li>
              );
            })}
          </ul>
        ) : null}
      </CfPanel>

      <CfPanel title="3 · Lessons">
        <div className="mt-4 grid gap-3">
          <label>
            <div className="text-xs font-extrabold text-slate-500 dark:text-slate-300/70">
              Level ID
            </div>
            <Input
              className="mt-1 font-mono text-xs"
              value={lessonLevelId}
              onChange={(e) => setLessonLevelId(e.target.value)}
              placeholder="paste level cuid"
            />
          </label>
          {lessonStatus.kind === "loading" ? (
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
              Checking this level for existing lessons…
            </div>
          ) : null}
          {lessonStatus.kind === "missing-level" ? (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 dark:border-amber-900/40 dark:bg-amber-950/40 dark:text-amber-100">
              No level found for that ID. Double-check the cuid from section 2.
            </div>
          ) : null}
          {lessonStatus.kind === "no-lessons" ? (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900 dark:border-emerald-900/40 dark:bg-emerald-950/40 dark:text-emerald-100">
              This level has no lessons yet. Click <span className="font-semibold">+ Add another lesson</span> below to create one.
            </div>
          ) : null}
          {lessonStatus.kind === "loaded" ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-900 dark:border-sky-900/40 dark:bg-sky-950/40 dark:text-sky-100">
              <span>
                {lessonStatus.count} lesson
                {lessonStatus.count === 1 ? "" : "s"} loaded. Click{" "}
                <span className="font-semibold">Edit</span> on any card to
                update its title, paragraph, or order.
              </span>
              <button
                type="button"
                className="rounded-md border border-sky-300 px-2 py-1 text-[11px] font-bold uppercase tracking-wide text-sky-900 hover:bg-sky-100 dark:border-sky-800 dark:text-sky-100 dark:hover:bg-sky-900/40"
                onClick={() => void loadExistingLessons(lessonLevelId)}
              >
                Reload
              </button>
            </div>
          ) : null}
          {lessonStatus.kind === "error" ? (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800 dark:border-rose-900/40 dark:bg-rose-950/40 dark:text-rose-100">
              {lessonStatus.message}
            </div>
          ) : null}
        </div>

        <div className="mt-4 space-y-4">
          {lessonItems.map((l, idx) => {
            const isSaved = l.id !== null;
            const isEditing = !isSaved || editingLessonIndex === idx;
            const busy = lessonBusyIndex === idx;

            if (!isEditing) {
              const preview =
                l.content.length > 220
                  ? `${l.content.slice(0, 220)}…`
                  : l.content;
              return (
                <div
                  key={l.id ?? `new-${idx}`}
                  className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/[0.02]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-extrabold text-slate-500 dark:text-slate-300/70">
                      Lesson #{l.order}
                      <span className="ml-2 inline-flex items-center rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200">
                        Saved
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setEditingLessonIndex(idx)}
                        className="text-xs font-semibold text-sky-600 hover:underline dark:text-sky-300"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void removeLesson(idx)}
                        className="text-xs font-semibold text-rose-600 hover:underline disabled:opacity-50 dark:text-rose-300"
                      >
                        {busy ? "Removing…" : "Remove"}
                      </button>
                    </div>
                  </div>
                  <div className="mt-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {l.title || (
                      <span className="italic text-slate-400">(no title)</span>
                    )}
                  </div>
                  <div className="mt-1 whitespace-pre-wrap text-xs text-slate-600 dark:text-slate-300">
                    {preview || (
                      <span className="italic text-slate-400">(no content)</span>
                    )}
                  </div>
                </div>
              );
            }

            return (
              <div
                key={l.id ?? `new-${idx}`}
                className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-4 dark:border-white/10 dark:bg-white/[0.02]"
              >
                <div className="flex items-center justify-between">
                  <div className="text-xs font-extrabold text-slate-500 dark:text-slate-300/70">
                    Lesson #{l.order}
                    {!isSaved ? (
                      <span className="ml-2 inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-700 dark:bg-amber-900/40 dark:text-amber-200">
                        New
                      </span>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-3">
                    {isSaved ? (
                      <button
                        type="button"
                        onClick={() => setEditingLessonIndex(null)}
                        className="text-xs font-semibold text-slate-600 hover:underline dark:text-slate-300"
                      >
                        Cancel
                      </button>
                    ) : null}
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void removeLesson(idx)}
                      className="text-xs font-semibold text-rose-600 hover:underline disabled:opacity-50 dark:text-rose-300"
                    >
                      {busy ? "Removing…" : "Remove"}
                    </button>
                  </div>
                </div>

                <label className="mt-3 block">
                  <div className="text-xs font-extrabold text-slate-500 dark:text-slate-300/70">
                    Title
                  </div>
                  <Input
                    className="mt-1"
                    value={l.title}
                    onChange={(e) =>
                      updateLessonDraft(idx, { title: e.target.value })
                    }
                  />
                </label>

                <label className="mt-3 block">
                  <div className="text-xs font-extrabold text-slate-500 dark:text-slate-300/70">
                    Content (paragraph &amp; points)
                  </div>
                  <textarea
                    className="mt-1 min-h-[140px] w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-white/10 dark:bg-slate-950 dark:text-white"
                    value={l.content}
                    onChange={(e) =>
                      updateLessonDraft(idx, { content: e.target.value })
                    }
                  />
                </label>

                <label className="mt-3 block">
                  <div className="text-xs font-extrabold text-slate-500 dark:text-slate-300/70">
                    Order
                  </div>
                  <Input
                    className="mt-1"
                    type="number"
                    value={l.order}
                    onChange={(e) =>
                      updateLessonDraft(idx, {
                        order: Number(e.target.value),
                      })
                    }
                  />
                </label>

                <div className="mt-3">
                  <Button
                    type="button"
                    disabled={busy}
                    onClick={() => void saveLesson(idx)}
                  >
                    {busy
                      ? "Saving…"
                      : isSaved
                        ? "Save changes"
                        : "Save lesson"}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={addLessonDraft}
            disabled={
              !lessonLevelId.trim() || lessonStatus.kind === "missing-level"
            }
          >
            + Add another lesson
          </Button>
        </div>

      </CfPanel>

      <CfPanel title="4 · Quiz (custom questions)">
        <div className="mt-4 grid gap-3">
          <label>
            <div className="text-xs font-extrabold text-slate-500 dark:text-slate-300/70">
              Level ID
            </div>
            <Input
              className="mt-1 font-mono text-xs"
              value={quizLevelId}
              onChange={(e) => setQuizLevelId(e.target.value)}
              placeholder="paste level cuid"
            />
          </label>
          {quizStatus.kind === "loading" ? (
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
              Checking this level for an existing quiz…
            </div>
          ) : null}
          {quizStatus.kind === "missing-level" ? (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 dark:border-amber-900/40 dark:bg-amber-950/40 dark:text-amber-100">
              No level found for that ID. Double-check the cuid from section 2.
            </div>
          ) : null}
          {quizStatus.kind === "no-quiz" ? (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900 dark:border-emerald-900/40 dark:bg-emerald-950/40 dark:text-emerald-100">
              This level has no quiz yet. Add your questions below and click Create quiz.
            </div>
          ) : null}
          {quizStatus.kind === "loaded" ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-900 dark:border-sky-900/40 dark:bg-sky-950/40 dark:text-sky-100">
              <span>
                Existing quiz loaded — {quizStatus.count}{" "}
                question{quizStatus.count === 1 ? "" : "s"}. Edit any field, add
                new ones, or remove old ones. Saving replaces the old quiz and
                clears past student attempts on it.
              </span>
              <button
                type="button"
                className="rounded-md border border-sky-300 px-2 py-1 text-[11px] font-bold uppercase tracking-wide text-sky-900 hover:bg-sky-100 dark:border-sky-800 dark:text-sky-100 dark:hover:bg-sky-900/40"
                onClick={() => void loadExistingQuiz(quizLevelId)}
              >
                Reload
              </button>
            </div>
          ) : null}
          {quizStatus.kind === "error" ? (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800 dark:border-rose-900/40 dark:bg-rose-950/40 dark:text-rose-100">
              {quizStatus.message}
            </div>
          ) : null}
        </div>

        <div className="mt-4 space-y-4">
          {quizQuestions.map((q, idx) => {
            const isSaved = idx < savedCount;
            const isEditing = !isSaved || editingIndex === idx;

            if (!isEditing) {
              return (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/[0.02]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-extrabold text-slate-500 dark:text-slate-300/70">
                      Question {idx + 1}
                      <span className="ml-2 inline-flex items-center rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200">
                        Saved
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setEditingIndex(idx)}
                        className="text-xs font-semibold text-sky-600 hover:underline dark:text-sky-300"
                      >
                        Edit
                      </button>
                      {quizQuestions.length > 1 ? (
                        <button
                          type="button"
                          onClick={() => removeQuizQuestion(idx)}
                          className="text-xs font-semibold text-rose-600 hover:underline dark:text-rose-300"
                        >
                          Remove
                        </button>
                      ) : null}
                    </div>
                  </div>
                  <div className="mt-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {q.question || (
                      <span className="italic text-slate-400">
                        (no question text)
                      </span>
                    )}
                  </div>
                  <ul className="mt-2 grid gap-1 text-xs sm:grid-cols-2">
                    {(["A", "B", "C", "D"] as const).map((opt) => {
                      const key = `option${opt}` as const;
                      const isCorrect = q.correctAnswer === opt;
                      return (
                        <li
                          key={opt}
                          className={
                            isCorrect
                              ? "rounded-md bg-emerald-50 px-2 py-1 font-semibold text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-200"
                              : "rounded-md px-2 py-1 text-slate-600 dark:text-slate-300"
                          }
                        >
                          <span className="font-bold">{opt}.</span> {q[key]}
                          {isCorrect ? (
                            <span className="ml-1">(correct)</span>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            }

            return (
              <div
                key={idx}
                className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-4 dark:border-white/10 dark:bg-white/[0.02]"
              >
                <div className="flex items-center justify-between">
                  <div className="text-xs font-extrabold text-slate-500 dark:text-slate-300/70">
                    Question {idx + 1}
                    {!isSaved ? (
                      <span className="ml-2 inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-700 dark:bg-amber-900/40 dark:text-amber-200">
                        New
                      </span>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-3">
                    {isSaved ? (
                      <button
                        type="button"
                        onClick={() => setEditingIndex(null)}
                        className="text-xs font-semibold text-slate-600 hover:underline dark:text-slate-300"
                      >
                        Done editing
                      </button>
                    ) : null}
                    {quizQuestions.length > 1 ? (
                      <button
                        type="button"
                        onClick={() => removeQuizQuestion(idx)}
                        className="text-xs font-semibold text-rose-600 hover:underline dark:text-rose-300"
                      >
                        Remove
                      </button>
                    ) : null}
                  </div>
                </div>

                <textarea
                  className="mt-2 min-h-[64px] w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-white/10 dark:bg-slate-950 dark:text-white"
                  value={q.question}
                  placeholder="Question text"
                  onChange={(e) =>
                    updateQuizQuestion(idx, { question: e.target.value })
                  }
                />

                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {(["A", "B", "C", "D"] as const).map((opt) => {
                    const key = `option${opt}` as const;
                    return (
                      <label key={opt} className="text-xs font-semibold text-slate-500 dark:text-slate-300/70">
                        Option {opt}
                        <Input
                          className="mt-1"
                          value={q[key]}
                          onChange={(e) =>
                            updateQuizQuestion(idx, { [key]: e.target.value } as Partial<QuizDraft>)
                          }
                        />
                      </label>
                    );
                  })}
                </div>

                <label className="mt-3 block text-xs font-semibold text-slate-500 dark:text-slate-300/70">
                  Correct answer
                  <select
                    className="mt-1 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold dark:border-white/10 dark:bg-slate-950 dark:text-white"
                    value={q.correctAnswer}
                    onChange={(e) =>
                      updateQuizQuestion(idx, {
                        correctAnswer: e.target.value as QuizDraft["correctAnswer"],
                      })
                    }
                  >
                    {(["A", "B", "C", "D"] as const).map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button type="button" variant="outline" onClick={addQuizQuestion}>
            + Add another question
          </Button>
          <Button type="button" onClick={createQuiz}>
            {quizStatus.kind === "loaded" ? "Save changes" : "Create quiz"} (
            {quizQuestions.length} question
            {quizQuestions.length === 1 ? "" : "s"})
          </Button>
        </div>

      </CfPanel>

      <CfPanel title="5 · Coding assignment">
        <div className="mt-4 grid gap-3">
          <label>
            <div className="text-xs font-extrabold text-slate-500 dark:text-slate-300/70">
              Level ID
            </div>
            <Input
              className="mt-1 font-mono text-xs"
              value={asgLevelId}
              onChange={(e) => setAsgLevelId(e.target.value)}
              placeholder="paste level cuid"
            />
          </label>
          {asgStatus.kind === "loading" ? (
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
              Checking this level for existing assignments…
            </div>
          ) : null}
          {asgStatus.kind === "missing-level" ? (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 dark:border-amber-900/40 dark:bg-amber-950/40 dark:text-amber-100">
              No level found for that ID. Double-check the cuid from section 2.
            </div>
          ) : null}
          {asgStatus.kind === "no-assignments" ? (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900 dark:border-emerald-900/40 dark:bg-emerald-950/40 dark:text-emerald-100">
              This level has no coding labs yet. Click{" "}
              <span className="font-semibold">+ Add another assignment</span>{" "}
              below to create one.
            </div>
          ) : null}
          {asgStatus.kind === "loaded" ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-900 dark:border-sky-900/40 dark:bg-sky-950/40 dark:text-sky-100">
              <span>
                {asgStatus.count} lab{asgStatus.count === 1 ? "" : "s"} loaded.
                Click <span className="font-semibold">Edit</span> on any card
                to update title, description, starter code, expected output, or
                order.
              </span>
              <button
                type="button"
                className="rounded-md border border-sky-300 px-2 py-1 text-[11px] font-bold uppercase tracking-wide text-sky-900 hover:bg-sky-100 dark:border-sky-800 dark:text-sky-100 dark:hover:bg-sky-900/40"
                onClick={() => void loadExistingAssignments(asgLevelId)}
              >
                Reload
              </button>
            </div>
          ) : null}
          {asgStatus.kind === "error" ? (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800 dark:border-rose-900/40 dark:bg-rose-950/40 dark:text-rose-100">
              {asgStatus.message}
            </div>
          ) : null}
        </div>

        <div className="mt-4 space-y-4">
          {asgItems.map((a, idx) => {
            const isSaved = a.id !== null;
            const isEditing = !isSaved || editingAsgIndex === idx;
            const busy = asgBusyIndex === idx;

            if (!isEditing) {
              const preview =
                a.description.length > 220
                  ? `${a.description.slice(0, 220)}…`
                  : a.description;
              return (
                <div
                  key={a.id ?? `new-${idx}`}
                  className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/[0.02]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-extrabold text-slate-500 dark:text-slate-300/70">
                      Lab #{a.sortOrder}
                      <span className="ml-2 inline-flex items-center rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200">
                        Saved
                      </span>
                      {a.submissionCount > 0 ? (
                        <span className="ml-2 inline-flex items-center rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-700 dark:bg-white/10 dark:text-slate-200">
                          {a.submissionCount} submission
                          {a.submissionCount === 1 ? "" : "s"}
                        </span>
                      ) : null}
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setEditingAsgIndex(idx)}
                        className="text-xs font-semibold text-sky-600 hover:underline dark:text-sky-300"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void removeAssignment(idx)}
                        className="text-xs font-semibold text-rose-600 hover:underline disabled:opacity-50 dark:text-rose-300"
                      >
                        {busy ? "Removing…" : "Remove"}
                      </button>
                    </div>
                  </div>
                  <div className="mt-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {a.title || (
                      <span className="italic text-slate-400">(no title)</span>
                    )}
                  </div>
                  <div className="mt-1 whitespace-pre-wrap text-xs text-slate-600 dark:text-slate-300">
                    {preview || (
                      <span className="italic text-slate-400">
                        (no description)
                      </span>
                    )}
                  </div>
                  <div className="mt-2 grid gap-1 text-[11px] text-slate-500 dark:text-slate-400 sm:grid-cols-2">
                    <div>
                      <span className="font-semibold">Expected output: </span>
                      <span className="font-mono">{a.expectedOutput}</span>
                    </div>
                    <div>
                      <span className="font-semibold">Time limit: </span>
                      {a.timeLimit} min
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={a.id ?? `new-${idx}`}
                className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-4 dark:border-white/10 dark:bg-white/[0.02]"
              >
                <div className="flex items-center justify-between">
                  <div className="text-xs font-extrabold text-slate-500 dark:text-slate-300/70">
                    Lab #{a.sortOrder}
                    {!isSaved ? (
                      <span className="ml-2 inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-700 dark:bg-amber-900/40 dark:text-amber-200">
                        New
                      </span>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-3">
                    {isSaved ? (
                      <button
                        type="button"
                        onClick={() => setEditingAsgIndex(null)}
                        className="text-xs font-semibold text-slate-600 hover:underline dark:text-slate-300"
                      >
                        Cancel
                      </button>
                    ) : null}
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void removeAssignment(idx)}
                      className="text-xs font-semibold text-rose-600 hover:underline disabled:opacity-50 dark:text-rose-300"
                    >
                      {busy ? "Removing…" : "Remove"}
                    </button>
                  </div>
                </div>

                <label className="mt-3 block">
                  <div className="text-xs font-extrabold text-slate-500 dark:text-slate-300/70">
                    Title
                  </div>
                  <Input
                    className="mt-1"
                    value={a.title}
                    onChange={(e) =>
                      updateAsgDraft(idx, { title: e.target.value })
                    }
                  />
                </label>

                <label className="mt-3 block">
                  <div className="text-xs font-extrabold text-slate-500 dark:text-slate-300/70">
                    Description
                  </div>
                  <textarea
                    className="mt-1 min-h-[90px] w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-white/10 dark:bg-slate-950 dark:text-white"
                    value={a.description}
                    onChange={(e) =>
                      updateAsgDraft(idx, { description: e.target.value })
                    }
                  />
                </label>

                <label className="mt-3 block">
                  <div className="text-xs font-extrabold text-slate-500 dark:text-slate-300/70">
                    Starter code
                  </div>
                  <textarea
                    className="mt-1 min-h-[120px] w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-mono text-xs dark:border-white/10 dark:bg-slate-950 dark:text-white"
                    value={a.starterCode}
                    onChange={(e) =>
                      updateAsgDraft(idx, { starterCode: e.target.value })
                    }
                  />
                </label>

                <label className="mt-3 block">
                  <div className="text-xs font-extrabold text-slate-500 dark:text-slate-300/70">
                    Expected output (exact)
                  </div>
                  <Input
                    className="mt-1 font-mono text-xs"
                    value={a.expectedOutput}
                    onChange={(e) =>
                      updateAsgDraft(idx, { expectedOutput: e.target.value })
                    }
                  />
                </label>

                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <label>
                    <div className="text-xs font-extrabold text-slate-500 dark:text-slate-300/70">
                      Time limit (min)
                    </div>
                    <Input
                      className="mt-1"
                      type="number"
                      value={a.timeLimit}
                      onChange={(e) =>
                        updateAsgDraft(idx, {
                          timeLimit: Number(e.target.value),
                        })
                      }
                    />
                  </label>
                  <label>
                    <div className="text-xs font-extrabold text-slate-500 dark:text-slate-300/70">
                      Sort order
                    </div>
                    <Input
                      className="mt-1"
                      type="number"
                      value={a.sortOrder}
                      onChange={(e) =>
                        updateAsgDraft(idx, {
                          sortOrder: Number(e.target.value),
                        })
                      }
                    />
                  </label>
                </div>

                <div className="mt-3">
                  <Button
                    type="button"
                    disabled={busy}
                    onClick={() => void saveAssignment(idx)}
                  >
                    {busy
                      ? "Saving…"
                      : isSaved
                        ? "Save changes"
                        : "Save assignment"}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={addAsgDraft}
            disabled={
              !asgLevelId.trim() || asgStatus.kind === "missing-level"
            }
          >
            + Add another assignment
          </Button>
        </div>

        {asgDeleteIdx !== null && asgItems[asgDeleteIdx]
          ? (() => {
              const draft = asgItems[asgDeleteIdx];
              const matches =
                asgDeleteConfirmText.trim() === draft.title && !!draft.title;
              const busy = asgBusyIndex === asgDeleteIdx;
              return (
                <div
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="delete-assignment-title"
                  className="fixed inset-0 z-50 flex items-center justify-center p-4"
                >
                  <button
                    type="button"
                    aria-label="Close"
                    onClick={closeAsgDeleteModal}
                    className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
                    tabIndex={-1}
                  />

                  <div className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-slate-900">
                    <div className="flex items-start gap-3 border-b border-slate-100 bg-rose-50/60 px-5 py-4 dark:border-white/10 dark:bg-rose-500/10">
                      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300">
                        <AlertTriangle className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h2
                          id="delete-assignment-title"
                          className="text-base font-bold text-slate-900 dark:text-white"
                        >
                          Delete coding assignment
                        </h2>
                        <p className="mt-0.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                          This action is permanent and cannot be undone.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={closeAsgDeleteModal}
                        disabled={busy}
                        aria-label="Close dialog"
                        className="rounded-md p-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="space-y-4 px-5 py-5">
                      <div className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                        <p>
                          You are about to permanently delete the coding lab{" "}
                          <span className="font-semibold text-slate-900 dark:text-white">
                            &quot;{draft.title || "(untitled)"}&quot;
                          </span>
                          .
                        </p>
                        {draft.submissionCount > 0 ? (
                          <p>
                            This will also delete{" "}
                            <span className="font-semibold text-rose-700 dark:text-rose-300">
                              {draft.submissionCount} student submission
                              {draft.submissionCount === 1 ? "" : "s"}
                            </span>{" "}
                            for this lab.
                          </p>
                        ) : (
                          <p>
                            No student submissions exist for this lab yet.
                          </p>
                        )}
                      </div>

                      <div className="rounded-lg border border-rose-200 bg-rose-50/60 px-3 py-2.5 text-xs text-rose-800 dark:border-rose-400/30 dark:bg-rose-500/10 dark:text-rose-200">
                        To confirm, type{" "}
                        <code className="rounded bg-white/80 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-rose-900 dark:bg-rose-500/20 dark:text-rose-100">
                          {draft.title || "(untitled)"}
                        </code>{" "}
                        in the box below.
                      </div>

                      <div>
                        <label
                          htmlFor="delete-assignment-input"
                          className="sr-only"
                        >
                          Type {draft.title} to confirm
                        </label>
                        <input
                          ref={asgDeleteInputRef}
                          id="delete-assignment-input"
                          type="text"
                          autoComplete="off"
                          spellCheck={false}
                          value={asgDeleteConfirmText}
                          onChange={(e) =>
                            setAsgDeleteConfirmText(e.target.value)
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && matches && !busy) {
                              e.preventDefault();
                              void confirmDeleteAssignment();
                            }
                          }}
                          placeholder={draft.title}
                          disabled={busy}
                          className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-300/50 disabled:opacity-60 dark:border-white/15 dark:bg-slate-950 dark:text-white"
                        />
                      </div>

                      {asgDeleteError ? (
                        <p className="text-xs font-semibold text-rose-600 dark:text-rose-300">
                          {asgDeleteError}
                        </p>
                      ) : null}
                    </div>

                    <div className="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/60 px-5 py-3 dark:border-white/10 dark:bg-white/[0.02]">
                      <button
                        type="button"
                        onClick={closeAsgDeleteModal}
                        disabled={busy}
                        className="h-9 rounded-md px-4 text-xs font-bold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 dark:text-slate-200 dark:hover:bg-white/10"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => void confirmDeleteAssignment()}
                        disabled={!matches || busy}
                        className="inline-flex h-9 items-center gap-1.5 rounded-md bg-rose-600 px-4 text-xs font-bold uppercase tracking-wide text-white shadow transition hover:bg-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300/60 disabled:cursor-not-allowed disabled:bg-rose-300 disabled:text-white/80 dark:disabled:bg-rose-500/40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {busy ? "Deleting…" : "Delete assignment"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()
          : null}
      </CfPanel>
    </div>
  );
}
