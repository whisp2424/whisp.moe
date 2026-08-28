import { cn } from "@/lib/cn";

export const popupClass = cn(
    "relative flex origin-(--transform-origin) flex-col rounded-2xl border border-white/10 bg-neutral-800 px-4 py-2 font-medium whitespace-nowrap text-neutral-100 transition-[transform,opacity] duration-150 ease-out select-none data-ending-style:transform-[scale(0.95)] data-ending-style:opacity-0 data-ending-style:duration-120 data-ending-style:ease-out data-instant:transition-none data-starting-style:transform-[scale(0.94)] data-starting-style:opacity-0 data-starting-style:duration-240 data-starting-style:ease-out-back motion-reduce:transition-none",
);

export const popupSizeClass = cn(
    "h-(--popup-height,auto) w-(--popup-width,auto) transition-[width,height,opacity,transform] duration-200 ease-out data-instant:transition-none",
);

export const arrowClass = cn(
    "relative block h-1.5 w-3 overflow-clip before:absolute before:bottom-0 before:left-1/2 before:h-[calc(6px*sqrt(2))] before:w-[calc(6px*sqrt(2))] before:transform-[translate(-50%,50%)_rotate(45deg)] before:border before:border-white/10 before:bg-neutral-800 before:content-[''] data-[side=bottom]:-top-1.5 data-[side=left]:-right-2.25 data-[side=left]:rotate-90 data-[side=right]:-left-2.25 data-[side=right]:-rotate-90 data-[side=top]:-bottom-1.5 data-[side=top]:rotate-180",
);

export const positionerClass = cn(
    "h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) transition-[top,left,right,bottom,transform] duration-200 ease-out data-instant:transition-none",
);

export const viewportClass = cn(
    "relative overflow-clip **:data-current:w-full **:data-current:opacity-100 **:data-current:transition-opacity **:data-current:duration-150 **:data-current:ease-out **:data-previous:w-full **:data-previous:opacity-100 **:data-previous:transition-opacity **:data-previous:duration-150 **:data-previous:ease-out [&_[data-current][data-starting-style]]:opacity-0 [&_[data-previous][data-ending-style]]:opacity-0 [[data-instant]_&_[data-current]]:transition-none [[data-instant]_&_[data-previous]]:transition-none",
);
