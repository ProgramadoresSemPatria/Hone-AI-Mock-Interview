"use client";

import * as React from "react";
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";

import { cn } from "@/lib/utils";

type TooltipProps = {
  /** The text shown in the bubble. */
  label: React.ReactNode;
  /** The element the tooltip describes (rendered as the trigger). */
  children: React.ReactElement<Record<string, unknown>>;
  side?: TooltipPrimitive.Positioner.Props["side"];
  sideOffset?: number;
  /** Hover delay in milliseconds. */
  delay?: number;
};

/**
 * A short text label for an icon-only control. The trigger keeps its own
 * accessible name (`aria-label`): the bubble only repeats it for sighted
 * mouse and keyboard users, so screen readers do not hear it twice.
 */
function Tooltip({
  label,
  children,
  side = "right",
  sideOffset = 8,
  delay = 300,
}: TooltipProps) {
  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger delay={delay} render={children} />
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Positioner
          side={side}
          sideOffset={sideOffset}
          className="isolate z-50"
        >
          <TooltipPrimitive.Popup
            data-slot="tooltip"
            aria-hidden="true"
            className={cn(
              "origin-(--transform-origin) rounded-lg bg-ink-black px-2.5 py-1.5 text-xs font-semibold text-paper-white shadow-md duration-100",
              "data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 motion-reduce:animate-none",
            )}
          >
            {label}
          </TooltipPrimitive.Popup>
        </TooltipPrimitive.Positioner>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}

export { Tooltip };
