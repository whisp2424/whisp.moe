import type { ReactElement, ReactNode } from "react";

import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";

import { cn } from "@/lib/cn";

import { popupClass } from "./popup-classes";
import type { TooltipAlign, TooltipSide } from "./types";

export interface TooltipProps {
    /** The tooltip content shown on hover. */
    content: ReactNode;

    /** Accessible name for the trigger. Defaults to `content` when it's a string. */
    label?: string;

    side?: TooltipSide;
    align?: TooltipAlign;
    sideOffset?: number;

    /** Styling overrides for the popup. */
    className?: string;

    /** The element that opens the tooltip on hover. */
    children: ReactElement;
}

export function Tooltip({
    content,
    label,
    side,
    align,
    sideOffset = 8,
    className,
    children,
}: TooltipProps) {
    return (
        <BaseTooltip.Root>
            <BaseTooltip.Trigger
                render={children}
                aria-label={
                    label ?? (typeof content === "string" ? content : undefined)
                }
            />
            <BaseTooltip.Portal>
                <BaseTooltip.Positioner
                    side={side}
                    align={align}
                    sideOffset={sideOffset}>
                    <BaseTooltip.Popup className={cn(popupClass, className)}>
                        {content}
                    </BaseTooltip.Popup>
                </BaseTooltip.Positioner>
            </BaseTooltip.Portal>
        </BaseTooltip.Root>
    );
}
