import { useId, useLayoutEffect, useRef, useState } from "react";
import { CodeXml } from "lucide-react";

import { InterviewMicControl } from "@/features/interview/interview-mic-control";
import {
  applyTextEdit,
  formatAnswer,
  indentSelection,
  insertNewlineWithIndent,
  outdentSelection,
  type AnswerMode,
  type TextEdit,
} from "@/features/interview/lib/code-answer";
import { cn } from "@/lib/utils";

type InterviewChatInputProps = {
  draft: string;
  onDraftChange: (value: string) => void;
  /** Receives the message to send: trimmed text, or the fenced code block. */
  onSubmit: (content: string) => void;
  canSend: boolean;
  isStreaming: boolean;
  isFinished: boolean;
  locale?: "en" | "pt";
  getAccessToken?: () => Promise<string | null>;
  onTranscript?: (text: string) => void;
  sttBlocked?: boolean;
};

export function InterviewChatInput({
  draft,
  onDraftChange,
  onSubmit,
  canSend,
  isStreaming,
  isFinished,
  locale,
  getAccessToken,
  onTranscript,
  sttBlocked = false,
}: InterviewChatInputProps) {
  const inputId = useId();
  const hintId = useId();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const pendingSelectionRef = useRef<[number, number] | null>(null);
  // Esc then Tab leaves the field: Tab indents in code mode, so keyboard
  // users need a way out.
  const tabReleasedRef = useRef(false);
  const [mode, setMode] = useState<AnswerMode>("text");
  const [isSttBusy, setIsSttBusy] = useState(false);
  const isCode = mode === "code";
  const hasSpeechToText = Boolean(locale && getAccessToken && onTranscript);
  const isInputDisabled = !canSend || isSttBusy || sttBlocked;
  const placeholder = canSend
    ? isCode
      ? "Paste or write your code…"
      : "Type your answer…"
    : isFinished
      ? "Interview finished"
      : isStreaming
        ? "AI is responding…"
        : "Cannot send right now";

  // Grow with the content; CSS max-height caps it and the rest scrolls.
  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = `${el.scrollHeight}px`;

    const selection = pendingSelectionRef.current;
    if (selection) {
      pendingSelectionRef.current = null;
      el.setSelectionRange(selection[0], selection[1]);
    }
  }, [draft, mode]);

  function submit() {
    const content = formatAnswer(draft, mode);
    if (isInputDisabled || !content) return;
    onSubmit(content);
  }

  /**
   * Applies an editing shortcut through the browser's own text insertion so
   * Ctrl+Z still undoes it; falls back to a controlled update elsewhere.
   */
  function applyEdit(el: HTMLTextAreaElement, edit: TextEdit) {
    const expected = applyTextEdit(el.value, edit);
    if (expected === el.value) {
      // Nothing to change (e.g. Shift+Tab on an unindented line): keep the
      // undo history clean and only move the caret.
      el.setSelectionRange(edit.selectionStart, edit.selectionEnd);
      return;
    }
    el.setSelectionRange(edit.start, edit.end);
    const inserted =
      typeof document.execCommand === "function" &&
      document.execCommand("insertText", false, edit.text);
    if (inserted && el.value === expected) {
      el.setSelectionRange(edit.selectionStart, edit.selectionEnd);
      return;
    }
    pendingSelectionRef.current = [edit.selectionStart, edit.selectionEnd];
    onDraftChange(expected);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    // Keys that confirm an IME composition (e.g. Enter picking a Japanese or
    // Chinese candidate) belong to the IME: never send or edit on them.
    // Safari reports the confirming Enter with isComposing false but
    // keyCode 229.
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;

    const el = event.currentTarget;
    const tabReleased = tabReleasedRef.current;
    tabReleasedRef.current = false;

    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      submit();
      return;
    }

    if (!isCode) {
      if (event.key !== "Enter" || event.shiftKey) return;
      event.preventDefault();
      submit();
      return;
    }

    if (event.key === "Escape") {
      tabReleasedRef.current = true;
      return;
    }

    if (event.key === "Tab" && !tabReleased && !event.altKey) {
      event.preventDefault();
      const { selectionStart, selectionEnd, value } = el;
      applyEdit(
        el,
        event.shiftKey
          ? outdentSelection(value, selectionStart, selectionEnd)
          : indentSelection(value, selectionStart, selectionEnd),
      );
      return;
    }

    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      applyEdit(
        el,
        insertNewlineWithIndent(el.value, el.selectionStart, el.selectionEnd),
      );
    }
  }

  function toggleMode() {
    setMode((prev) => (prev === "code" ? "text" : "code"));
    textareaRef.current?.focus();
  }

  return (
    // A finished interview's composer is permanently disabled; on phones it
    // only steals height from the transcript, so it is hidden there.
    <div
      className={`mt-2 space-y-2 sm:mt-4 ${isFinished ? "max-md:hidden" : ""}`}
    >
      {isStreaming && (
        <p className="text-xs text-text-base" role="status">
          AI is responding…
        </p>
      )}

      {isCode && (
        <p className="text-xs text-text-base" aria-hidden>
          <span className="font-semibold text-jade-deep">Code mode</span>
          <span className="max-md:hidden">
            {" "}
            · Tab indents · Ctrl/⌘+Enter to send · Esc then Tab to leave
          </span>
          <span className="md:hidden"> · Enter adds a line, tap Send</span>
        </p>
      )}
      <p id={hintId} className="sr-only">
        {isCode
          ? "Code mode. Tab indents and Shift+Tab outdents. Enter adds a new line. Press Control or Command plus Enter to send. To leave the field with the keyboard, press Escape, then Tab."
          : "Enter sends. Shift+Enter adds a new line."}
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className={cn(
          "flex items-end gap-2",
          // Phones: code gets the full width, the buttons go underneath.
          isCode && "max-md:flex-wrap max-md:justify-end",
        )}
      >
        <label htmlFor={inputId} className="sr-only">
          {isCode ? "Interview response (code)" : "Interview response"}
        </label>
        <textarea
          ref={textareaRef}
          id={inputId}
          rows={1}
          value={draft}
          onChange={(e) => onDraftChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={isInputDisabled}
          aria-busy={isStreaming}
          aria-describedby={hintId}
          enterKeyHint={isCode ? "enter" : "send"}
          // Code is typed verbatim: no wrapping, capitalising or correcting.
          wrap={isCode ? "off" : undefined}
          autoCapitalize={isCode ? "off" : undefined}
          autoCorrect={isCode ? "off" : undefined}
          spellCheck={isCode ? false : undefined}
          className={cn(
            "min-w-0 flex-1 resize-none overflow-y-auto rounded-2xl border border-border-hairline bg-paper-white px-4 py-2.5 text-base text-ink-black placeholder:text-text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-jade focus-visible:ring-offset-2 disabled:opacity-50",
            isCode
              ? // 16px on phones keeps iOS from zooming in; the height is
                // capped so the transcript stays visible above the keyboard.
                "min-h-32 max-h-[40dvh] overflow-x-auto whitespace-pre font-mono leading-snug [tab-size:2] max-md:basis-full md:max-h-80 md:text-[13px]"
              : "min-h-11 max-h-40 md:text-sm",
          )}
        />
        <button
          type="button"
          onClick={toggleMode}
          // Keep the textarea focused (and the phone keyboard up).
          onMouseDown={(e) => e.preventDefault()}
          disabled={isFinished}
          aria-pressed={isCode}
          aria-label="Code mode"
          title={isCode ? "Switch to text answer" : "Answer with code"}
          className={cn(
            "flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-jade focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
            isCode
              ? "border-jade-deep bg-jade-pale text-jade-deep"
              : "border-border-hairline bg-paper-white text-text-base hover:text-ink-black",
          )}
        >
          <CodeXml className="size-5" aria-hidden />
        </button>
        {hasSpeechToText && locale && getAccessToken && onTranscript && (
          <InterviewMicControl
            locale={locale}
            getAccessToken={getAccessToken}
            onTranscript={onTranscript}
            onBusyChange={setIsSttBusy}
            isStartDisabled={!canSend || isStreaming || sttBlocked}
          />
        )}
        <button
          type="submit"
          disabled={isInputDisabled || !draft.trim()}
          className="flex min-h-11 min-w-18 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-jade-deep px-4 py-2.5 sm:min-w-22 text-sm font-semibold text-white transition-colors hover:bg-ink-black disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-jade focus-visible:ring-offset-2"
        >
          Send
        </button>
      </form>
    </div>
  );
}
