import { useEffect, useRef, useState } from "react";
import type { PointerEventHandler } from "react";

import pompompurinImage from "@/assets/pompompurin.png";
import { cn } from "@/lib/cn";

interface PompompurinTileProps {
    onPointerMove: PointerEventHandler<HTMLElement>;
    onPointerDown: PointerEventHandler<HTMLElement>;
}

export function PompompurinTile({ onPointerMove, onPointerDown }: PompompurinTileProps) {
    const [count, setCount] = useState(0);
    const [squishing, setSquishing] = useState(false);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const squishTimerRef = useRef<number | null>(null);

    useEffect(() => {
        audioRef.current = new Audio("/audio/squeak1.wav");
        return () => {
            audioRef.current?.pause();
            if (squishTimerRef.current !== null) {
                window.clearTimeout(squishTimerRef.current);
            }
        };
    }, []);

    const handleClick = () => {
        setCount((prev) => prev + 1);
        setSquishing(true);
        if (squishTimerRef.current !== null) {
            window.clearTimeout(squishTimerRef.current);
        }
        squishTimerRef.current = window.setTimeout(() => {
            setSquishing(false);
        }, 120);

        if (audioRef.current) {
            audioRef.current.currentTime = 0;
            audioRef.current.play().catch(() => {
                // Ignore blocked autoplay errors.
            });
        }
    };

    return (
        <button
            type="button"
            className={cn("metro-tile tile-m t-pom", squishing && "is-squishing")}
            data-turnstile-tile
            aria-label="Squish Pompompurin"
            onPointerMove={onPointerMove}
            onPointerDown={onPointerDown}
            onClick={handleClick}>
            <div className="tile-icon-slot">
                <img className="pom-sprite" src={pompompurinImage} alt="" draggable={false} />
            </div>
            <span className="tile-label">pompompurin</span>
            <span className="tile-count">{count}</span>
        </button>
    );
}
