import { createContext } from "react";
import type { ReactNode } from "react";

import type { Tooltip } from "@base-ui/react/tooltip";

export const TooltipHandleContext =
    createContext<Tooltip.Handle<ReactNode> | null>(null);
