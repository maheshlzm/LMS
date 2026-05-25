import type { Monaco } from "@monaco-editor/react";

/** Shared Monaco themes — register once in `beforeMount`. */
export function registerLmsMonacoThemes(monaco: Monaco) {
  monaco.editor.defineTheme("lms-light", {
    base: "vs",
    inherit: true,
    rules: [],
    colors: {
      "editor.background": "#f4f6fb",
      "editor.foreground": "#0f172a",
      "editorLineNumber.foreground": "#94a3b8",
      "editorLineNumber.activeForeground": "#64748b",
      "editor.selectionBackground": "#b6d4fe99",
      "editor.inactiveSelectionBackground": "#e2e8f088",
      "editor.lineHighlightBackground": "#e8ecf6",
      "editor.lineHighlightBorder": "#00000000",
      "editorCursor.foreground": "#0056d2",
      "editorWhitespace.foreground": "#cbd5e166",
      "editorIndentGuide.background": "#cbd5e14d",
      "editorIndentGuide.activeBackground": "#94a3b880",
      "scrollbarSlider.background": "#94a3b833",
      "scrollbarSlider.hoverBackground": "#94a3b866",
      "scrollbarSlider.activeBackground": "#64748b99",
    },
  });

  monaco.editor.defineTheme("lms-dark", {
    base: "vs-dark",
    inherit: true,
    rules: [],
    colors: {
      "editor.background": "#0d1118",
      "editor.foreground": "#e6edf3",
      "editorLineNumber.foreground": "#484f58",
      "editorLineNumber.activeForeground": "#8b949e",
      "editor.selectionBackground": "#264f78aa",
      "editor.inactiveSelectionBackground": "#264f7855",
      "editor.lineHighlightBackground": "#161c2499",
      "editor.lineHighlightBorder": "#00000000",
      "editorCursor.foreground": "#58a6ff",
      "editorWhitespace.foreground": "#484f5855",
      "editorIndentGuide.background": "#21262d",
      "editorIndentGuide.activeBackground": "#30363d",
      "scrollbarSlider.background": "#484f5855",
      "scrollbarSlider.hoverBackground": "#484f5888",
      "scrollbarSlider.activeBackground": "#8b949e66",
    },
  });
}

export const lmsMonacoEditorDefaults: Parameters<
  Monaco["editor"]["create"]
>[1] = {
  minimap: { enabled: false },
  fontSize: 14,
  lineHeight: 22,
  letterSpacing: 0.2,
  lineNumbers: "on",
  glyphMargin: false,
  folding: true,
  smoothScrolling: true,
  cursorBlinking: "smooth",
  cursorSmoothCaretAnimation: "on",
  renderLineHighlight: "line",
  scrollBeyondLastLine: false,
  wordWrap: "on",
  tabSize: 2,
  insertSpaces: true,
  padding: { top: 12, bottom: 12 },
  bracketPairColorization: { enabled: true },
  guides: {
    bracketPairs: true,
    indentation: true,
  },
  overviewRulerLanes: 0,
  hideCursorInOverviewRuler: true,
  scrollbar: {
    verticalScrollbarSize: 10,
    horizontalScrollbarSize: 10,
  },
  automaticLayout: true,
  fontLigatures: true,
};
