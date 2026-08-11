export const popupClass = [
    "relative flex select-none flex-col whitespace-nowrap rounded-2xl",
    "border border-white/10 bg-neutral-800 px-4 py-2",
    "text-base leading-snug text-neutral-100",
    "[transform-origin:var(--transform-origin)]",
    "transition-[transform,opacity] duration-150 ease-out",
    "data-starting-style:opacity-0 data-starting-style:[transform:scale(0.94)]",
    "data-starting-style:duration-240 data-starting-style:ease-out-back",
    "data-ending-style:opacity-0 data-ending-style:[transform:scale(0.95)]",
    "data-ending-style:duration-120 data-ending-style:ease-out",
    "data-instant:transition-none motion-reduce:transition-none",
].join(" ");

export const popupSizeClass = [
    "h-[var(--popup-height,auto)] w-[var(--popup-width,auto)]",
    "transition-[width,height,opacity,transform] duration-200 ease-out",
    "data-instant:transition-none",
].join(" ");

export const positionerClass = [
    "h-[var(--positioner-height)] w-[var(--positioner-width)]",
    "max-w-[var(--available-width)]",
    "transition-[top,left,right,bottom,transform] duration-200 ease-out",
    "data-instant:transition-none",
].join(" ");

export const viewportClass = [
    "relative overflow-clip",
    "[&_[data-current]]:w-full [&_[data-current]]:opacity-100",
    "[&_[data-current]]:transition-opacity [&_[data-current]]:duration-150 [&_[data-current]]:ease-out",
    "[&_[data-previous]]:w-full [&_[data-previous]]:opacity-100",
    "[&_[data-previous]]:transition-opacity [&_[data-previous]]:duration-150 [&_[data-previous]]:ease-out",
    "[&_[data-current][data-starting-style]]:opacity-0",
    "[&_[data-previous][data-ending-style]]:opacity-0",
    "[[data-instant]_&_[data-previous]]:transition-none",
    "[[data-instant]_&_[data-current]]:transition-none",
].join(" ");
