"use client";

import type { ReactNode, Ref } from "react";
import { Clock, PanelLeftOpen, Plus } from "lucide-react";

import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

type PracticePanelRailProps = {
  /** Page heading, kept for screen readers while the full panel is hidden. */
  title: string;
  /** Accessible name of the rail's group of buttons. */
  label: string;
  expandLabel: string;
  newPracticeLabel: string;
  historyLabel: string;
  /** id of the panel the expand button opens. */
  controls: string;
  onExpand: () => void;
  onNewPractice: () => void;
  onHistory: () => void;
  expandButtonRef?: Ref<HTMLButtonElement>;
};

const railButton =
  "inline-flex size-10 cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-jade focus-visible:ring-offset-2";

function RailButton({
  label,
  onClick,
  className,
  buttonRef,
  expanded,
  controls,
  children,
}: {
  label: string;
  onClick: () => void;
  className?: string;
  buttonRef?: Ref<HTMLButtonElement>;
  expanded?: boolean;
  controls?: string;
  children: ReactNode;
}) {
  return (
    <Tooltip label={label}>
      <button
        ref={buttonRef}
        type="button"
        aria-label={label}
        aria-expanded={expanded}
        aria-controls={controls}
        onClick={onClick}
        className={cn(railButton, className)}
      >
        {children}
      </button>
    </Tooltip>
  );
}

/**
 * The practice panel folded into a slim column on desktop: the chat gets the
 * room and the panel's main actions stay one click away.
 */
export function PracticePanelRail({
  title,
  label,
  expandLabel,
  newPracticeLabel,
  historyLabel,
  controls,
  onExpand,
  onNewPractice,
  onHistory,
  expandButtonRef,
}: PracticePanelRailProps) {
  return (
    <div
      data-practice-rail=""
      className="hidden h-full w-14 shrink-0 flex-col items-center gap-2 py-3 lg:flex"
    >
      <h1 className="sr-only">{title}</h1>
      <div
        role="group"
        aria-label={label}
        className="flex flex-col items-center gap-2"
      >
        <RailButton
          label={expandLabel}
          onClick={onExpand}
          buttonRef={expandButtonRef}
          expanded={false}
          controls={controls}
          className="text-ink-black hover:bg-mist-gray"
        >
          <PanelLeftOpen className="h-5 w-5" aria-hidden="true" />
        </RailButton>
        <span aria-hidden="true" className="my-1 h-px w-6 bg-border-hairline" />
        <RailButton
          label={newPracticeLabel}
          onClick={onNewPractice}
          className="bg-jade-deep text-white hover:bg-ink-black"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </RailButton>
        <RailButton
          label={historyLabel}
          onClick={onHistory}
          className="text-text-base hover:bg-mist-gray hover:text-ink-black"
        >
          <Clock className="h-4 w-4" aria-hidden="true" />
        </RailButton>
      </div>
    </div>
  );
}
