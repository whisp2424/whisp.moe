import { cn } from "@/lib/cn";

import KidStarRoundedIcon from "~icons/material-symbols/kid-star-rounded";

export function Section({
    title,
    className,
}: {
    title: string;
    className?: string;
}) {
    return (
        <div className={cn(className, "text-2xl")}>
            <h2 className="lowercase">
                <KidStarRoundedIcon className="inline -translate-y-0.5" />{" "}
                {title}
            </h2>
        </div>
    );
}
