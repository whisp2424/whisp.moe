import { useCallback, useLayoutEffect, useRef } from "react";
import type { RefObject } from "react";

const METRO_EASE = "cubic-bezier(0.1, 0.9, 0.2, 1)";
const MOBILE_BREAKPOINT = 640;
const TURNSTILE_PERSPECTIVE = 900;
const TURNSTILE_STEPS = 16;

function sampleCubicBezier(x1: number, y1: number, x2: number, y2: number, t: number): number {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 24; i += 1) {
        const u = (lo + hi) / 2;
        const inv = 1 - u;
        const x = 3 * inv * inv * u * x1 + 3 * inv * u * u * x2 + u * u * u;
        if (x < t) lo = u;
        else hi = u;
    }
    const u = (lo + hi) / 2;
    const inv = 1 - u;
    return 3 * inv * inv * u * y1 + 3 * inv * u * u * y2 + u * u * u;
}

function mul4(a: number[], b: number[]): number[] {
    const out = Array.from({ length: 16 }, () => 0);
    for (let c = 0; c < 4; c += 1) {
        for (let r = 0; r < 4; r += 1) {
            let sum = 0;
            for (let k = 0; k < 4; k += 1) {
                sum += a[k * 4 + r] * b[c * 4 + k];
            }
            out[c * 4 + r] = sum;
        }
    }
    return out;
}

function translate4(x: number, y: number, z: number): number[] {
    return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
}

// Bake the shared left-edge perspective (origin 0% 50%, distance 900px) into each element's
// own matrix3d so Android Chrome cannot drop transform-origin or flatten preserve-3d on reload.
function buildTurnstileMatrix(dx: number, dy: number, deg: number): string {
    const rad = (deg * Math.PI) / 180;
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    const rotY = [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1];
    const persp = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, -1 / TURNSTILE_PERSPECTIVE, 0, 0, 0, 1];
    const m = mul4(translate4(-dx, -dy, 0), mul4(persp, mul4(rotY, translate4(dx, dy, 0))));
    return `matrix3d(${m.map((v) => (Math.abs(v) < 1e-8 ? "0" : v.toFixed(6))).join(", ")})`;
}

function buildTurnstileKeyframes(dx: number, dy: number): Keyframe[] {
    const frames: Keyframe[] = [];
    for (let i = 0; i <= TURNSTILE_STEPS; i += 1) {
        const offset = i / TURNSTILE_STEPS;
        const eased = sampleCubicBezier(0.15, 0.85, 0.25, 1, offset);
        const deg = 86 * (1 - eased);
        frames.push({
            transform: i === TURNSTILE_STEPS ? "none" : buildTurnstileMatrix(dx, dy, deg),
            transformOrigin: "0px 0px",
            offset,
        });
    }
    return frames;
}

export function useStartEntrance(
    startPageRef: RefObject<HTMLElement | null>,
    reducedMotion: boolean,
) {
    const reducedRef = useRef(reducedMotion);
    reducedRef.current = reducedMotion;

    const animsRef = useRef<Animation[]>([]);
    const styledElsRef = useRef<HTMLElement[]>([]);
    const rafIdsRef = useRef<number[]>([]);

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

        for (const el of styledElsRef.current) {
            el.style.transformOrigin = "";
            el.style.zIndex = "";
        }
        styledElsRef.current = [];
    }, []);

    useLayoutEffect(() => {
        const root = startPageRef.current;
        if (!root || reducedRef.current) return;

        const anims: Animation[] = [];
        const styledEls: HTMLElement[] = [];
        const isMobile = window.innerWidth <= MOBILE_BREAKPOINT;

        if (isMobile) {
            // Mobile: Windows Phone 8.1 Back-In turnstile using baked matrix3d keyframes
            // (zero ancestor preserve-3d or negative transform-origin needed).
            const stageRect = root.getBoundingClientRect();
            const vpX = stageRect.left;
            const vpY = stageRect.top + stageRect.height / 2;

            const runTurnstile = (
                el: HTMLElement,
                delay: number,
                duration: number,
                zIndex?: number,
            ) => {
                const rect = el.getBoundingClientRect();
                const dx = rect.left - vpX;
                const dy = rect.top - vpY;

                el.style.transformOrigin = "0px 0px";
                if (zIndex !== undefined) {
                    el.style.zIndex = String(zIndex);
                }
                styledEls.push(el);

                const rotateAnim = el.animate(buildTurnstileKeyframes(dx, dy), {
                    duration,
                    delay,
                    easing: "linear",
                    fill: "backwards",
                });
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
                    // Earlier tiles are swung closer to flat, so keep them above later ones in 2D paint order.
                    runTurnstile(el, baseDelay + 75 + idx * 38, 440, ordered.length - idx);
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
        styledElsRef.current = styledEls;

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
