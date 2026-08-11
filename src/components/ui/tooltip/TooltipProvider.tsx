import type { ReactNode } from "react";
import { useMemo } from "react";

import { Tooltip } from "@base-ui/react/tooltip";

import { cn } from "@/lib/cn";

import { TooltipHandleContext } from "./context";
import {
    popupClass,
    popupSizeClass,
    positionerClass,
    viewportClass,
} from "./popup-classes";
import type { TooltipAlign, TooltipSide } from "./types";

export interface TooltipProviderProps {
    /** A group of `TooltipTrigger` sharing one tooltip instance. */
    children: ReactNode;

    side?: TooltipSide;
    align?: TooltipAlign;
    sideOffset?: number;

    /** Styling overrides for the shared popup. */
    className?: string;

    /** How long to wait before opening a tooltip on hover, in ms. */
    delay?: number;

    /** How long to wait before closing the tooltip, in ms. Defaults to 100. */
    closeDelay?: number;

    /**
     * Called when the tooltip finishes opening or closing (after animations). */
    onOpenChangeComplete?: (open: boolean) => void;
}

export function TooltipProvider({
    children,
    side,
    align,
    sideOffset = 8,
    className,
    delay = 0,
    closeDelay = 100,
    onOpenChangeComplete,
}: TooltipProviderProps) {
    const handle = useMemo(() => Tooltip.createHandle<ReactNode>(), []);
    return (
        <TooltipHandleContext.Provider value={handle}>
            <Tooltip.Provider delay={delay} closeDelay={closeDelay}>
                {children}
                <Tooltip.Root
                    handle={handle}
                    onOpenChangeComplete={onOpenChangeComplete}>
                    {({ payload }) => (
                        <Tooltip.Portal>
                            <Tooltip.Positioner
                                side={side}
                                align={align}
                                sideOffset={sideOffset}
                                className={positionerClass}>
                                <Tooltip.Popup
                                    className={cn(
                                        popupClass,
                                        popupSizeClass,
                                        className,
                                    )}>
                                    <Tooltip.Viewport className={viewportClass}>
                                        {payload}
                                    </Tooltip.Viewport>
                                </Tooltip.Popup>
                            </Tooltip.Positioner>
                        </Tooltip.Portal>
                    )}
                </Tooltip.Root>
            </Tooltip.Provider>
        </TooltipHandleContext.Provider>
    );
}
