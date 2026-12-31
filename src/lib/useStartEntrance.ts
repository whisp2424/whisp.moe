import { useCallback, useLayoutEffect, useRef } from "react";
import type { RefObject } from "react";

const METRO_EASE = "cubic-bezier(0.1, 0.9, 0.2, 1)";
const MOBILE_BREAKPOINT = 640;

export function useStartEntrance(
    startPageRef: RefObject<HTMLElement | null>,
    reducedMotion: boolean,
) {
    const reducedRef = useRef(reducedMotion);
    reducedRef.current = reducedMotion;

    const animsRef = useRef<Animation[]>([]);
    const hingedElsRef = useRef<HTMLElement[]>([]);

    const cancelEntrance = useCallback(() => {
        for (const anim of animsRef.current) {
            try {
                anim.cancel();
            } catch {
                // Ignore already-canceled animations.
            }
        }
        animsRef.current = [];

        for (const el of hingedElsRef.current) {
            el.style.transformOrigin = "";
        }
        hingedElsRef.current = [];
    }, []);

    useLayoutEffect(() => {
        const root = startPageRef.current;
        if (!root || reducedRef.current) return;

        const anims: Animation[] = [];
        const hingedEls: HTMLElement[] = [];
        const isMobile = window.innerWidth <= MOBILE_BREAKPOINT;

        if (isMobile) {
            // Mobile: Windows Phone 8.1 Back-In turnstile (hinged off screen left edge, top-to-bottom).
            const stageLeft = root.getBoundingClientRect().left;
            const runTurnstile = (el: HTMLElement, delay: number, duration: number) => {
                const rect = el.getBoundingClientRect();
                el.style.transformOrigin = `${(stageLeft - rect.left).toFixed(1)}px 50%`;
                hingedEls.push(el);
                anims.push(
                    el.animate(
                        [
                            {
                                transform: "perspective(950px) rotateY(86deg)",
                                opacity: 0,
                                offset: 0,
                            },
                            {
                                transform: "perspective(950px) rotateY(62deg)",
                                opacity: 1,
                                offset: 0.2,
                            },
                            {
                                transform: "perspective(950px) rotateY(0deg)",
                                opacity: 1,
                                offset: 1,
                            },
                        ],
                        {
                            duration,
                            delay,
                            easing: METRO_EASE,
                            fill: "backwards",
                        },
                    ),
                );
            };

            const header = root.querySelector<HTMLElement>(".site-header");
            if (header) runTurnstile(header, 0, 360);

            const groups = Array.from(root.querySelectorAll<HTMLElement>(".tile-group"));
            groups.forEach((group, groupIdx) => {
                const baseDelay = groupIdx * 210;
                const head = group.querySelector<HTMLElement>("[data-turnstile-el]");
                if (head) runTurnstile(head, baseDelay + 40, 340);

                const tiles = Array.from(
                    group.querySelectorAll<HTMLElement>("[data-turnstile-tile]"),
                );
                const ordered = tiles.map((el) => ({ el, rect: el.getBoundingClientRect() }));
                ordered.sort((a, b) => {
                    const rowDiff = Math.round((a.rect.top - b.rect.top) / 40);
                    if (rowDiff !== 0) return rowDiff;
                    return a.rect.left - b.rect.left;
                });

                ordered.forEach(({ el }, idx) => {
                    runTurnstile(el, baseDelay + 75 + idx * 38, 420);
                });
            });
        } else {
            // Desktop: Windows 8 Start flat horizontal slide, column-major wave per group.
            const runSlide = (el: HTMLElement, x: number, delay: number, duration: number) => {
                anims.push(
                    el.animate(
                        [
                            { transform: `translateX(${x}px)`, opacity: 0 },
                            { transform: "translateX(0px)", opacity: 1 },
                        ],
                        {
                            duration,
                            delay,
                            easing: METRO_EASE,
                            fill: "backwards",
                        },
                    ),
                );
            };

            const header = root.querySelector<HTMLElement>(".site-header");
            if (header) runSlide(header, 20, 0, 360);

            const groups = Array.from(root.querySelectorAll<HTMLElement>(".tile-group"));
            groups.forEach((group, groupIdx) => {
                const baseDelay = groupIdx * 120;
                const head = group.querySelector<HTMLElement>("[data-turnstile-el]");
                if (head) runSlide(head, 20 + groupIdx * 4, baseDelay + 25, 340);

                const tiles = Array.from(
                    group.querySelectorAll<HTMLElement>("[data-turnstile-tile]"),
                );
                const ordered = tiles.map((el) => ({ el, rect: el.getBoundingClientRect() }));
                const minLeft = Math.min(...ordered.map((t) => t.rect.left));
                const withCol = ordered.map(({ el, rect }) => ({
                    el,
                    rect,
                    col: Math.round((rect.left - minLeft) / 40),
                }));
                withCol.sort((a, b) => {
                    if (a.col !== b.col) return a.col - b.col;
                    return a.rect.top - b.rect.top;
                });

                withCol.forEach(({ el, col }, idx) => {
                    const colBoost = col >= 1 ? 12 : 0;
                    runSlide(el, 46 + groupIdx * 10 + colBoost, baseDelay + 40 + idx * 42, 420);
                });
            });
        }

        animsRef.current = anims;
        hingedElsRef.current = hingedEls;

        let cancelled = false;
        void Promise.allSettled(anims.map((anim) => anim.finished)).then(() => {
            if (!cancelled) cancelEntrance();
        });

        return () => {
            cancelled = true;
            cancelEntrance();
        };
    }, [cancelEntrance, startPageRef]);

    return { cancelEntrance };
}
