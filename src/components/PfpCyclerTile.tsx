import { useCallback, useEffect, useRef, useState } from "react";

import chito01 from "@/assets/chito01.jpg";
import homura01 from "@/assets/homura01.jpg";
import ikamusume01 from "@/assets/ikamusume01.jpg";
import nagisa01 from "@/assets/nagisa01.jpg";
import nagisa02 from "@/assets/nagisa02.jpg";
import yuuko01 from "@/assets/yuuko01.jpg";
import yuuko02 from "@/assets/yuuko02.jpg";

export const PFP_IMAGES = [chito01, homura01, ikamusume01, nagisa01, nagisa02, yuuko01, yuuko02];

function shufflePool(items: string[]): string[] {
    const pool = [...items];
    for (let i = pool.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool;
}

interface PfpCyclerTileProps {
    reducedMotion: boolean;
    onPointerMove: React.PointerEventHandler<HTMLElement>;
    onPointerDown: React.PointerEventHandler<HTMLElement>;
}

export function PfpCyclerTile({ reducedMotion, onPointerMove, onPointerDown }: PfpCyclerTileProps) {
    const [pool] = useState<string[]>(() => shufflePool(PFP_IMAGES));
    const layerARef = useRef<HTMLImageElement | null>(null);
    const layerBRef = useRef<HTMLImageElement | null>(null);
    const indexRef = useRef(0);
    const frontRef = useRef<"a" | "b">("a");
    const animsRef = useRef<Animation[]>([]);
    const intervalRef = useRef<number | null>(null);
    const reducedRef = useRef(reducedMotion);
    reducedRef.current = reducedMotion;

    useEffect(() => {
        for (const src of pool) {
            const img = new Image();
            img.src = src;
        }
    }, [pool]);

    useEffect(() => {
        const front = layerARef.current;
        const back = layerBRef.current;
        if (!front || !back) return;
        front.src = pool[0];
        front.style.zIndex = "1";
        front.style.transform = "translateY(0%)";
        back.src = pool[1 % pool.length];
        back.style.zIndex = "2";
        back.style.transform = "translateY(100%)";
    }, [pool]);

    const advance = useCallback(() => {
        for (const anim of animsRef.current) {
            try {
                anim.cancel();
            } catch {
                // Ignore already-canceled animations.
            }
        }
        animsRef.current = [];

        const layerA = layerARef.current;
        const layerB = layerBRef.current;
        if (!layerA || !layerB) return;

        const front = frontRef.current === "a" ? layerA : layerB;
        const back = frontRef.current === "a" ? layerB : layerA;

        indexRef.current = (indexRef.current + 1) % pool.length;
        const nextSrc = pool[indexRef.current];

        if (reducedRef.current) {
            front.src = nextSrc;
            front.style.transform = "translateY(0%)";
            return;
        }

        front.style.zIndex = "1";
        front.style.transform = "translateY(0%)";

        back.src = nextSrc;
        back.style.zIndex = "2";
        back.style.transform = "translateY(100%)";

        const outAnim = front.animate(
            [{ transform: "translateY(0%)" }, { transform: "translateY(-100%)" }],
            { duration: 420, easing: "cubic-bezier(0.1, 0.9, 0.2, 1)", fill: "forwards" },
        );
        const inAnim = back.animate(
            [{ transform: "translateY(100%)" }, { transform: "translateY(0%)" }],
            { duration: 420, easing: "cubic-bezier(0.1, 0.9, 0.2, 1)", fill: "forwards" },
        );
        animsRef.current = [outAnim, inAnim];

        frontRef.current = frontRef.current === "a" ? "b" : "a";

        inAnim.onfinish = () => {
            back.style.zIndex = "1";
            back.style.transform = "translateY(0%)";
            front.style.zIndex = "2";
            front.style.transform = "translateY(100%)";
            outAnim.cancel();
            inAnim.cancel();
            animsRef.current = [];
        };
    }, [pool]);

    const resetTimer = useCallback(() => {
        if (intervalRef.current !== null) {
            window.clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
        if (!reducedRef.current) {
            intervalRef.current = window.setInterval(advance, 5200);
        }
    }, [advance]);

    useEffect(() => {
        resetTimer();
        return () => {
            if (intervalRef.current !== null) {
                window.clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
            for (const anim of animsRef.current) {
                try {
                    anim.cancel();
                } catch {
                    // Ignore already-canceled animations.
                }
            }
            animsRef.current = [];
        };
    }, [reducedMotion, resetTimer]);

    const handleClick = () => {
        advance();
        resetTimer();
    };

    return (
        <button
            type="button"
            className="metro-tile tile-m t-pfp-sq pfp-cycler"
            data-turnstile-tile
            aria-label="Switch profile picture"
            onPointerMove={onPointerMove}
            onPointerDown={onPointerDown}
            onClick={handleClick}>
            <img
                ref={layerARef}
                className="pfp-layer"
                src={pool[0]}
                alt="Profile picture"
                draggable={false}
            />
            <img
                ref={layerBRef}
                className="pfp-layer"
                alt=""
                draggable={false}
                style={{ transform: "translateY(100%)" }}
            />
            <div className="t-pfp-scrim" />
            <span className="tile-sublabel">he / him</span>
            <span className="tile-label">whisp</span>
        </button>
    );
}
