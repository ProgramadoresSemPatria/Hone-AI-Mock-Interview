/** How the composer treats the draft: running prose or a block of code. */
export type AnswerMode = "text" | "code";

/** One indentation step inserted by Tab in code mode. */
export const CODE_INDENT = "  ";

/**
 * A replacement of `value.slice(start, end)` by `text`, plus where the
 * selection lands afterwards (offsets in the new value).
 */
export type TextEdit = {
  start: number;
  end: number;
  text: string;
  selectionStart: number;
  selectionEnd: number;
};

export function applyTextEdit(value: string, edit: TextEdit): string {
  return value.slice(0, edit.start) + edit.text + value.slice(edit.end);
}

const COMPLETE_FENCE = /^(`{3,}|~{3,})[^\n]*\n[\s\S]*\n\1[ \t]*$/;

/**
 * Wraps code in a fenced markdown block so the interviewer, the history and
 * the review all receive it as code. Indentation is kept: only blank lines
 * around the code and trailing whitespace are dropped. The fence is longer
 * than any backtick run inside the code, so pasted markdown cannot close it
 * early; a draft that is already one complete fenced block is sent as is.
 */
export function wrapInCodeFence(code: string): string {
  const trimmed = code.replace(/^(?:[ \t]*\r?\n)+/, "").trimEnd();
  if (!trimmed) return "";
  if (COMPLETE_FENCE.test(trimmed)) return trimmed;

  const longestRun = Math.max(
    0,
    ...(trimmed.match(/`+/g) ?? []).map((run) => run.length),
  );
  const fence = "`".repeat(Math.max(3, longestRun + 1));
  return `${fence}\n${trimmed}\n${fence}`;
}

/** The message to send for a draft, or "" when there is nothing to send. */
export function formatAnswer(draft: string, mode: AnswerMode): string {
  return mode === "code" ? wrapInCodeFence(draft) : draft.trim();
}

function lineStartOf(value: string, position: number): number {
  return position === 0 ? 0 : value.lastIndexOf("\n", position - 1) + 1;
}

function lineEndOf(value: string, position: number): number {
  const end = value.indexOf("\n", position);
  return end === -1 ? value.length : end;
}

/** The lines a selection touches, ignoring a final line it only reaches. */
function touchedLines(
  value: string,
  selectionStart: number,
  selectionEnd: number,
) {
  const lastPosition =
    selectionEnd > selectionStart && value[selectionEnd - 1] === "\n"
      ? selectionEnd - 1
      : selectionEnd;
  const start = lineStartOf(value, selectionStart);
  const end = lineEndOf(value, lastPosition);
  return { start, end, lines: value.slice(start, end).split("\n") };
}

/**
 * Tab in code mode: inserts one indent at the caret (or over a selection
 * inside one line); with a selection across lines, indents every touched,
 * non-empty line.
 */
export function indentSelection(
  value: string,
  selectionStart: number,
  selectionEnd: number,
): TextEdit {
  const selected = value.slice(selectionStart, selectionEnd);
  if (!selected.includes("\n")) {
    const caret = selectionStart + CODE_INDENT.length;
    return {
      start: selectionStart,
      end: selectionEnd,
      text: CODE_INDENT,
      selectionStart: caret,
      selectionEnd: caret,
    };
  }

  const { start, end, lines } = touchedLines(
    value,
    selectionStart,
    selectionEnd,
  );
  const added = lines.map((line) => (line ? CODE_INDENT.length : 0));
  const text = lines
    .map((line, i) => (added[i] ? CODE_INDENT + line : line))
    .join("\n");
  const totalAdded = added.reduce((sum, n) => sum + n, 0);
  const firstLineShift = selectionStart === start ? 0 : added[0];

  return {
    start,
    end,
    text,
    selectionStart: selectionStart + firstLineShift,
    selectionEnd: selectionEnd + totalAdded,
  };
}

function leadingIndentLength(line: string): number {
  if (line.startsWith("\t")) return 1;
  let count = 0;
  while (count < CODE_INDENT.length && line[count] === " ") count += 1;
  return count;
}

/**
 * Shift+Tab in code mode: removes one indent (a tab or up to two spaces)
 * from every line the selection touches, the caret's line included.
 */
export function outdentSelection(
  value: string,
  selectionStart: number,
  selectionEnd: number,
): TextEdit {
  const { start, end, lines } = touchedLines(
    value,
    selectionStart,
    selectionEnd,
  );
  const removed = lines.map(leadingIndentLength);

  // Maps an offset of the old value to the new one.
  const lineStarts: number[] = [];
  let offset = start;
  for (const line of lines) {
    lineStarts.push(offset);
    offset += line.length + 1;
  }
  const mapPosition = (position: number) => {
    let shift = 0;
    for (let i = 0; i < lines.length; i += 1) {
      if (lineStarts[i] > position) break;
      shift += Math.min(removed[i], position - lineStarts[i]);
    }
    return position - shift;
  };

  return {
    start,
    end,
    text: lines.map((line, i) => line.slice(removed[i])).join("\n"),
    selectionStart: mapPosition(selectionStart),
    selectionEnd: mapPosition(selectionEnd),
  };
}

/** Enter in code mode: a new line that keeps the current line's indent. */
export function insertNewlineWithIndent(
  value: string,
  selectionStart: number,
  selectionEnd: number,
): TextEdit {
  const lineStart = lineStartOf(value, selectionStart);
  const indent =
    value.slice(lineStart, selectionStart).match(/^[\t ]*/)?.[0] ?? "";
  const text = `\n${indent}`;
  const caret = selectionStart + text.length;
  return {
    start: selectionStart,
    end: selectionEnd,
    text,
    selectionStart: caret,
    selectionEnd: caret,
  };
}
