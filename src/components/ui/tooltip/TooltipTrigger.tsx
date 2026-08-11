import type { ReactElement, ReactNode } from "react";
import { useContext } from "react";

import { Tooltip } from "@base-ui/react/tooltip";

import { TooltipHandleContext } from "./context";

export interface TooltipTriggerProps {
    /** The tooltip content shown when this trigger is hovered. */
    content: ReactNode;

    /**
     * Accessible name for the trigger. Defaults to `content` when it's a
     * string. */
    label?: string;

    /**
     * Whether clicking the trigger closes an open tooltip. Defaults to
     * true.
     */
    closeOnClick?: boolean;

    /** The element that opens the tooltip on hover. */
    children: ReactElement;
}

export function TooltipTrigger({
    content,
    label,
    closeOnClick,
    children,
}: TooltipTriggerProps) {
    const handle = useContext(TooltipHandleContext);
    if (!handle) {
        throw new Error(
            "<TooltipTrigger> must be rendered inside a <TooltipProvider>.",
        );
    }

    const ariaLabel =
        label ?? (typeof content === "string" ? content : undefined);

    return (
        <Tooltip.Trigger
            handle={handle}
            payload={content}
            closeOnClick={closeOnClick}
            aria-label={ariaLabel}
            render={children}
        />
    );
}
