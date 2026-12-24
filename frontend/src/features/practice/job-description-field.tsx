"use client";

import { useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { Check, ClipboardPaste, X } from "lucide-react";
import { toast } from "sonner";

import { useAppLocale } from "@/features/app-locale/app-locale-provider";
import { formatNumber } from "@/features/app-locale/lib/format";
import { cn } from "@/lib/utils";
import { MAX_JOB_DESCRIPTION_LENGTH } from "@/types/interview";

/** From this share of the limit the counter turns to the warning colour. */
const NEAR_LIMIT_RATIO = 0.9;

type JobDescriptionFieldProps = {
  /** The textarea's id (the label and the e2e tests point at it). */
  id: string;
  value: string;
  onChange: (value: string) => void;
  /**
   * `panel`: the compact practice side panel (small labels, like the other
   * setup fields there). `page`: the roomier /practice/new form.
   */
  variant?: "panel" | "page";
};

function subscribeNothing() {
  return () => {};
}

/** Only where reading the clipboard is offered (secure context, modern API). */
function canReadClipboard() {
  return (
    window.isSecureContext &&
    typeof navigator.clipboard?.readText === "function"
  );
}

/**
 * Optional target job for a new practice interview. Always open, so people
 * see they can tailor the questions; the textarea grows with its text up to
 * a share of the visible height (`--app-height` follows an open iOS
 * keyboard), then scrolls inside.
 */
export function JobDescriptionField({
  id,
  value,
  onChange,
  variant = "panel",
}: JobDescriptionFieldProps) {
  const { t, locale } = useAppLocale();
  const copy = t.practice.jobDescriptionField;
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const clipboardReadable = useSyncExternalStore(
    subscribeNothing,
    canReadClipboard,
    () => false,
  );

  const helperId = `${id}-helper`;
  const statusId = `${id}-status`;
  const length = value.length;
  const filled = value.trim().length > 0;
  const atLimit = length >= MAX_JOB_DESCRIPTION_LENGTH;
  const nearLimit = length >= MAX_JOB_DESCRIPTION_LENGTH * NEAR_LIMIT_RATIO;
  // Announced only when it changes: entering the warning zone and reaching
  // the limit, never on every keystroke.
  const limitAnnouncement = atLimit
    ? copy.limitReached
    : nearLimit
      ? copy.nearLimit(formatNumber(locale, MAX_JOB_DESCRIPTION_LENGTH))
      : "";

  // Grow with the text; the CSS max-height caps it and it scrolls inside.
  useLayoutEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    const border = textarea.offsetHeight - textarea.clientHeight;
    textarea.style.height = `${textarea.scrollHeight + border}px`;
  }, [value]);

  async function handlePaste() {
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) return;
      onChange(text.slice(0, MAX_JOB_DESCRIPTION_LENGTH));
      textareaRef.current?.focus();
    } catch {
      toast.error(copy.pasteFailed);
    }
  }

  function handleClear() {
    onChange("");
    textareaRef.current?.focus();
  }

  const isPanel = variant === "panel";
  const footerButton =
    "inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-full px-2 font-semibold text-jade-deep transition-colors hover:bg-jade-pale md:min-h-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-jade focus-visible:ring-offset-2";

  return (
    <div className="space-y-1.5" data-job-description-field>
      <div className="space-y-0.5">
        <label
          htmlFor={id}
          className={cn(
            isPanel
              ? "text-xs font-semibold text-text-base"
              : "text-sm font-medium text-ink-black",
          )}
        >
          {copy.label}
        </label>
        <p
          id={helperId}
          className={cn(
            "text-pretty text-text-muted",
            isPanel ? "text-[11px] leading-snug" : "text-xs",
          )}
        >
          {copy.helper}
        </p>
      </div>

      <textarea
        ref={textareaRef}
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={copy.placeholder}
        rows={5}
        maxLength={MAX_JOB_DESCRIPTION_LENGTH}
        aria-describedby={filled ? `${helperId} ${statusId}` : helperId}
        spellCheck
        className={cn(
          "block max-h-[min(20rem,calc(var(--app-height,100dvh)*0.45))] w-full resize-none overflow-y-auto overscroll-contain rounded-2xl border bg-paper-white text-base leading-6 text-ink-black transition-colors placeholder:text-text-soft focus-visible:border-jade focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-jade focus-visible:ring-offset-2",
          isPanel
            ? "px-3 py-2 md:text-sm md:leading-5"
            : "px-4 py-3 md:text-sm",
          filled ? "border-jade/40" : "border-border-hairline",
        )}
      />

      <div
        className={cn(
          "flex min-h-8 items-center gap-2",
          isPanel ? "text-[11px]" : "text-xs",
        )}
      >
        <p
          id={statusId}
          className={cn(
            "flex min-w-0 flex-1 items-center gap-1",
            filled ? "font-medium text-jade-deep" : "text-text-muted",
          )}
        >
          {filled ? (
            <>
              <Check className="h-3.5 w-3.5 shrink-0" aria-hidden />
              <span className="min-w-0">{copy.applied}</span>
            </>
          ) : (
            <span className="min-w-0">{copy.emptyHint}</span>
          )}
        </p>

        {filled ? (
          <button
            type="button"
            onClick={handleClear}
            aria-label={copy.clearLabel}
            className={footerButton}
          >
            <X className="h-3.5 w-3.5" aria-hidden />
            {copy.clear}
          </button>
        ) : (
          clipboardReadable && (
            <button
              type="button"
              onClick={() => void handlePaste()}
              aria-label={copy.pasteLabel}
              className={footerButton}
            >
              <ClipboardPaste className="h-3.5 w-3.5" aria-hidden />
              {copy.paste}
            </button>
          )
        )}

        <span
          aria-hidden
          data-near-limit={nearLimit ? "" : undefined}
          className={cn(
            "shrink-0 tabular-nums",
            nearLimit
              ? "font-semibold text-(--status-critical-foreground)"
              : "text-text-muted",
          )}
        >
          {formatNumber(locale, length)}/
          {formatNumber(locale, MAX_JOB_DESCRIPTION_LENGTH)}
        </span>
        <span className="sr-only" aria-live="polite">
          {limitAnnouncement}
        </span>
      </div>
    </div>
  );
}
