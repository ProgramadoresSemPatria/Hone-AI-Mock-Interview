import { describe, expect, it } from "vitest";

import {
  applyTextEdit,
  formatAnswer,
  indentSelection,
  insertNewlineWithIndent,
  outdentSelection,
  wrapInCodeFence,
  type TextEdit,
} from "./code-answer";

/** Applies an edit and renders the new selection as [ and ] markers. */
function render(value: string, edit: TextEdit): string {
  const next = applyTextEdit(value, edit);
  return (
    next.slice(0, edit.selectionStart) +
    "[" +
    next.slice(edit.selectionStart, edit.selectionEnd) +
    "]" +
    next.slice(edit.selectionEnd)
  );
}

describe("wrapInCodeFence", () => {
  it("wraps code in a plain fence and keeps its indentation", () => {
    const code = "function f() {\n  if (x) {\n    return 1;\n  }\n}";

    expect(wrapInCodeFence(code)).toBe("```\n" + code + "\n```");
  });

  it("keeps the first line's indentation but drops blank lines around", () => {
    expect(wrapInCodeFence("\n\n    return x;\n  \n")).toBe(
      "```\n    return x;\n```",
    );
  });

  it("returns an empty string for blank drafts", () => {
    expect(wrapInCodeFence("  \n\t\n")).toBe("");
  });

  it("uses a longer fence when the code contains backticks", () => {
    const code = "const md = `\n```js\nx\n```\n`;";

    expect(wrapInCodeFence(code)).toBe("````\n" + code + "\n````");
  });

  it("does not double-wrap a draft that is already a fenced block", () => {
    const fenced = "```ts\nconst a = 1;\n```";

    expect(wrapInCodeFence(`\n${fenced}\n`)).toBe(fenced);
  });

  it("wraps a 20-line function line for line", () => {
    const lines = Array.from(
      { length: 20 },
      (_, i) => `${" ".repeat((i % 4) * 2)}line${i};`,
    );
    const wrapped = wrapInCodeFence(lines.join("\n"));

    expect(wrapped.split("\n")).toEqual(["```", ...lines, "```"]);
  });
});

describe("formatAnswer", () => {
  it("trims text answers", () => {
    expect(formatAnswer("  hello \n", "text")).toBe("hello");
  });

  it("fences code answers", () => {
    expect(formatAnswer("  x = 1\n", "code")).toBe("```\n  x = 1\n```");
  });
});

describe("indentSelection", () => {
  it("inserts an indent at the caret", () => {
    expect(render("ab", indentSelection("ab", 1, 1))).toBe("a  []b");
  });

  it("replaces a selection inside one line with an indent", () => {
    expect(render("abc", indentSelection("abc", 1, 2))).toBe("a  []c");
  });

  it("indents every touched non-empty line of a multi-line selection", () => {
    const value = "a\n\nb\nc";

    expect(render(value, indentSelection(value, 0, 4))).toBe("[  a\n\n  b]\nc");
  });

  it("ignores the last line when the selection ends at its start", () => {
    const value = "a\nb\nc";

    expect(render(value, indentSelection(value, 0, 4))).toBe("[  a\n  b\n]c");
  });

  it("keeps the selection start after the indent mid-line", () => {
    const value = "ab\ncd";

    expect(render(value, indentSelection(value, 1, 4))).toBe("  a[b\n  c]d");
  });
});

describe("outdentSelection", () => {
  it("removes up to one indent from the caret's line", () => {
    const value = "x\n    y";

    expect(render(value, outdentSelection(value, 7, 7))).toBe("x\n  y[]");
  });

  it("removes a single leading space or tab", () => {
    expect(render(" a", outdentSelection(" a", 2, 2))).toBe("a[]");
    expect(render("\t\ta", outdentSelection("\t\ta", 3, 3))).toBe("\ta[]");
  });

  it("outdents every touched line of a selection", () => {
    const value = "  a\n    b\nc";

    expect(render(value, outdentSelection(value, 0, 9))).toBe("[a\n  b]\nc");
  });

  it("does not move the caret before the line start", () => {
    const value = "    a";

    expect(render(value, outdentSelection(value, 1, 1))).toBe("[]  a");
  });

  it("leaves unindented lines alone", () => {
    expect(render("a", outdentSelection("a", 1, 1))).toBe("a[]");
  });
});

describe("insertNewlineWithIndent", () => {
  it("keeps the current line's indentation", () => {
    const value = "  if (x) {";

    expect(render(value, insertNewlineWithIndent(value, 10, 10))).toBe(
      "  if (x) {\n  []",
    );
  });

  it("inserts a plain newline on an unindented line", () => {
    expect(render("ab", insertNewlineWithIndent("ab", 1, 1))).toBe("a\n[]b");
  });

  it("only copies indentation before the caret", () => {
    const value = "    x";

    expect(render(value, insertNewlineWithIndent(value, 2, 2))).toBe(
      "  \n  []  x",
    );
  });
});
