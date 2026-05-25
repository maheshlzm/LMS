import { NextResponse } from "next/server";

import { requireStudentSession } from "@/lib/api-auth";
import {
  PLAYGROUND_LANGS,
  executeWithJdoodle,
  isJdoodleConfigured,
  languageNameToJdoodle,
  normalizeProgramOutput,
} from "@/lib/jdoodle";

type Body = {
  script?: string;
  stdin?: string;
  /** One of: c | cpp | python | embedded-c */
  playgroundLang?: keyof typeof PLAYGROUND_LANGS;
  /** Level / assignment language label from DB (e.g. "C", "Python") */
  languageName?: string;
};

export async function POST(req: Request) {
  const session = await requireStudentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => null)) as Body | null;
  const script = body?.script ?? "";
  if (!script.trim()) {
    return NextResponse.json({ error: "Code is required." }, { status: 400 });
  }

  if (!isJdoodleConfigured()) {
    return NextResponse.json(
      {
        error:
          "Code execution is not configured on this server. Ask an administrator to set runtime credentials.",
      },
      { status: 503 },
    );
  }

  let spec;
  if (body?.playgroundLang && body.playgroundLang in PLAYGROUND_LANGS) {
    spec = PLAYGROUND_LANGS[body.playgroundLang];
  } else if (body?.languageName) {
    spec = languageNameToJdoodle(body.languageName);
  } else {
    return NextResponse.json(
      { error: "Provide playgroundLang or languageName." },
      { status: 400 },
    );
  }

  const result = await executeWithJdoodle({
    script,
    stdin: body?.stdin ?? "",
    language: spec.language,
    versionIndex: spec.versionIndex,
  });

  const stdout = normalizeProgramOutput(result.stdout);
  const parts = [
    result.compileOutput.trim(),
    result.stderr.trim(),
  ].filter(Boolean);

  return NextResponse.json({
    ok: result.ok,
    stdout,
    stderr: result.stderr,
    compileOutput: result.compileOutput,
    display: [stdout, ...parts].filter(Boolean).join("\n---\n") || "(no output)",
    message: result.message,
    executionConfigured: isJdoodleConfigured(),
    raw: process.env.NODE_ENV === "development" ? result.raw : undefined,
  });
}
