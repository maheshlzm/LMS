/** Remote compiler API client — server-side only (credentials from env). */

export type JdoodleLangSpec = {
  language: string;
  versionIndex: string;
  monacoLanguage: string;
};

/** Playground tab keys → remote compiler + editor language id. versionIndex from provider list (adjust if API errors). */
export const PLAYGROUND_LANGS: Record<
  "c" | "cpp" | "python" | "embedded-c",
  JdoodleLangSpec
> = {
  c: { language: "c", versionIndex: "5", monacoLanguage: "c" },
  cpp: { language: "cpp", versionIndex: "5", monacoLanguage: "cpp" },
  python: { language: "python3", versionIndex: "3", monacoLanguage: "python" },
  "embedded-c": { language: "c", versionIndex: "5", monacoLanguage: "c" },
};

export function languageNameToJdoodle(
  name: string,
): JdoodleLangSpec {
  const n = name.trim().toLowerCase();
  if (n === "c") return PLAYGROUND_LANGS.c;
  if (n === "c++" || n === "cpp") return PLAYGROUND_LANGS.cpp;
  if (n === "python") return PLAYGROUND_LANGS.python;
  if (n.includes("embedded")) return PLAYGROUND_LANGS["embedded-c"];
  if (n === "java")
    return { language: "java", versionIndex: "4", monacoLanguage: "java" };
  return PLAYGROUND_LANGS.c;
}

export type JdoodleExecuteResult = {
  ok: boolean;
  stdout: string;
  stderr: string;
  compileOutput: string;
  message: string;
  raw: unknown;
};

export function normalizeProgramOutput(s: string): string {
  return s.replace(/\r\n/g, "\n").trim();
}

export function isJdoodleConfigured(): boolean {
  return Boolean(
    process.env.JDOODLE_CLIENT_ID?.trim() &&
      process.env.JDOODLE_CLIENT_SECRET?.trim(),
  );
}

function getEnvCredentials(): { clientId: string; clientSecret: string } | null {
  const clientId = process.env.JDOODLE_CLIENT_ID?.trim();
  const clientSecret = process.env.JDOODLE_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) return null;
  return { clientId, clientSecret };
}

export async function executeWithJdoodle(input: {
  script: string;
  stdin?: string;
  language: string;
  versionIndex: string;
}): Promise<JdoodleExecuteResult> {
  const cred = getEnvCredentials();
  if (!cred) {
    return {
      ok: false,
      stdout: "",
      stderr: "",
      compileOutput: "",
      message:
        "Code execution is not configured (missing execution service credentials in server environment).",
      raw: null,
    };
  }

  const res = await fetch("https://api.jdoodle.com/v1/execute", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      clientId: cred.clientId,
      clientSecret: cred.clientSecret,
      script: input.script,
      stdin: input.stdin ?? "",
      language: input.language,
      versionIndex: input.versionIndex,
    }),
    cache: "no-store",
  });

  const json = (await res.json().catch(() => null)) as Record<string, unknown> | null;

  if (!res.ok) {
    return {
      ok: false,
      stdout: "",
      stderr: "",
      compileOutput: "",
      message:
        typeof json?.error === "string"
          ? json.error
          : `Execution service HTTP ${res.status}`,
      raw: json,
    };
  }

  const stdout = String(json?.output ?? "");
  const stderr = String(json?.error ?? "");
  const compileOutput = String(
    json?.compileOutput ?? json?.compile_output ?? "",
  );

  return {
    ok: res.ok,
    stdout,
    stderr,
    compileOutput,
    message: String(json?.message ?? ""),
    raw: json,
  };
}
