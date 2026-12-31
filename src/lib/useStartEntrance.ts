import { useCallback, useLayoutEffect, useRef } from "react";
import type { RefObject } from "react";

const METRO_EASE = "cubic-bezier(0.1, 0.9, 0.2, 1)";
const TURNSTILE_IN_EASE = "cubic-bezier(0.15, 0.85, 0.25, 1)";
const MOBILE_BREAKPOINT = 640;

export function useStartEntrance(
    startPageRef: RefObject<HTMLElement | null>,
    reducedMotion: boolean,
) {
    const reducedRef = useRef(reducedMotion);
    reducedRef.current = reducedMotion;

    const animsRef = useRef<Animation[]>([]);
    const hingedElsRef = useRef<HTMLElement[]>([]);
    const rafIdsRef = useRef<number[]>([]);
    const turnstilingRef = useRef(false);

    const cancelEntrance = useCallback(() => {
        for (const id of rafIdsRef.current) {
            window.cancelAnimationFrame(id);
        }
        rafIdsRef.current = [];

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

        if (turnstilingRef.current) {
            startPageRef.current?.classList.remove("is-wp-turnstiling");
            turnstilingRef.current = false;
        }
    }, [startPageRef]);

    useLayoutEffect(() => {
        const root = startPageRef.current;
        if (!root || reducedRef.current) return;

        const anims: Animation[] = [];
        const hingedEls: HTMLElement[] = [];
        const isMobile = window.innerWidth <= MOBILE_BREAKPOINT;

        if (isMobile) {
            // Mobile: Windows Phone 8.1 Back-In turnstile (shared left-edge perspective, top-to-bottom).
            root.classList.add("is-wp-turnstiling");
            turnstilingRef.current = true;

            const stageLeft = root.getBoundingClientRect().left;
            const runTurnstile = (el: HTMLElement, delay: number, duration: number) => {
                const rect = el.getBoundingClientRect();
                el.style.transformOrigin = `${(stageLeft - rect.left).toFixed(1)}px 50%`;
                hingedEls.push(el);

                const rotateAnim = el.animate(
                    [{ transform: "rotateY(86deg)" }, { transform: "rotateY(0deg)" }],
                    {
                        duration,
                        delay,
                        easing: TURNSTILE_IN_EASE,
                        fill: "backwards",
                    },
                );
                const fadeAnim = el.animate([{ opacity: 0 }, { opacity: 1 }], {
                    duration: Math.round(duration * 0.22),
                    delay,
                    easing: "linear",
                    fill: "backwards",
                });

                rotateAnim.pause();
                fadeAnim.pause();
                anims.push(rotateAnim, fadeAnim);
            };

            const header = root.querySelector<HTMLElement>(".site-header");
            if (header) runTurnstile(header, 0, 380);

            const groups = Array.from(root.querySelectorAll<HTMLElement>(".tile-group"));
            groups.forEach((group, groupIdx) => {
                const baseDelay = groupIdx * 210;
                const head = group.querySelector<HTMLElement>("[data-turnstile-el]");
                if (head) runTurnstile(head, baseDelay + 40, 360);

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
                    runTurnstile(el, baseDelay + 75 + idx * 38, 440);
                });
            });
        } else {
            // Desktop: Windows 8 Start flat horizontal slide, column-major wave per group.
            const runSlide = (el: HTMLElement, x: number, delay: number, duration: number) => {
                const anim = el.animate(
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
                );
                anim.pause();
                anims.push(anim);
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
        // Start after the first frame commits so cold-load paint/decode does not eat the opening swing.
        const raf1 = window.requestAnimationFrame(() => {
            if (cancelled || animsRef.current !== anims) return;
            const raf2 = window.requestAnimationFrame(() => {
                rafIdsRef.current = [];
                if (cancelled || animsRef.current !== anims) return;
                for (const anim of anims) {
                    anim.play();
                }
            });
            rafIdsRef.current = [raf2];
        });
        rafIdsRef.current = [raf1];

        void Promise.allSettled(anims.map((anim) => anim.finished)).then(() => {
            if (!cancelled && animsRef.current === anims) {
                cancelEntrance();
            }
        });

        return () => {
            cancelled = true;
            cancelEntrance();
        };
    }, [cancelEntrance, startPageRef]);

    return { cancelEntrance };
}
