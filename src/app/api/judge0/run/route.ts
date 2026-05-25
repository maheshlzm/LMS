import { NextResponse } from "next/server";

type ReqBody = {
  language?: "cpp" | "c" | "java";
  code?: string;
  stdin?: string;
};

function judge0LanguageId(lang: NonNullable<ReqBody["language"]>) {
  // Judge0 CE language IDs (commonly used):
  // - C++ (GCC 12.2.0) = 54
  // - C (GCC 12.2.0)   = 50
  // - Java (OpenJDK)   = 62
  switch (lang) {
    case "c":
      return 50;
    case "java":
      return 62;
    case "cpp":
    default:
      return 54;
  }
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as ReqBody | null;
  const language = body?.language ?? "cpp";
  const source_code = body?.code ?? "";
  const stdin = body?.stdin ?? "";

  if (!source_code.trim()) {
    return NextResponse.json({ error: "Code is required." }, { status: 400 });
  }

  const base = process.env.JUDGE0_BASE_URL || "https://ce.judge0.com";
  const url = `${base}/submissions?base64_encoded=false&wait=true`;

  const judgeRes = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      language_id: judge0LanguageId(language),
      source_code,
      stdin,
    }),
    // keep this server-side only
    cache: "no-store",
  });

  const json = await judgeRes.json().catch(() => null);
  if (!judgeRes.ok) {
    return NextResponse.json(
      { error: "Judge0 error", details: json },
      { status: 502 },
    );
  }

  return NextResponse.json({
    ok: true,
    status: json?.status?.description || "Done",
    stdout: json?.stdout || "",
    stderr: json?.stderr || "",
    compile_output: json?.compile_output || "",
    message: json?.message || "",
  });
}

