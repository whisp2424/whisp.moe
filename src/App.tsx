import { useCallback, useEffect, useRef, useState } from "react";
import type { ComponentType, SVGProps } from "react";

import { BirthdayTile } from "@/components/BirthdayTile";
import { ClockTile } from "@/components/ClockTile";
import { PfpCyclerTile } from "@/components/PfpCyclerTile";
import { PompompurinTile } from "@/components/PompompurinTile";
import { SocialLinks } from "@/components/SocialLinks";
import type { LaunchPayload } from "@/components/SocialLinks";
import { cn } from "@/lib/cn";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";
import { useStartEntrance } from "@/lib/useStartEntrance";
import { useTilePointerEffects } from "@/lib/useTilePointerEffects";

type IconComp = ComponentType<SVGProps<SVGSVGElement>>;

interface GhostState {
    left: number;
    top: number;
    width: number;
    height: number;
    bg: string;
    label: string;
    Icon: IconComp;
    dx: number;
    dy: number;
}

interface SplashState {
    bg: string;
    Icon: IconComp;
}

export function App() {
    const reducedMotion = usePrefersReducedMotion();
    const { onPointerMove, onPointerDown, clearTilt } = useTilePointerEffects();

    const stageRootRef = useRef<HTMLDivElement | null>(null);
    const startPageRef = useRef<HTMLElement | null>(null);
    const splashPanelRef = useRef<HTMLDivElement | null>(null);
    const ghostRef = useRef<HTMLDivElement | null>(null);
    const { cancelEntrance } = useStartEntrance(startPageRef, reducedMotion);

    const activeAnimsRef = useRef<Animation[]>([]);
    const launchTimersRef = useRef<number[]>([]);
    const launchingRef = useRef(false);
    const launchedRef = useRef(false);

    const [launchMode, setLaunchMode] = useState<"win8" | "wp8" | null>(null);
    const [ghost, setGhost] = useState<GhostState | null>(null);
    const [splash, setSplash] = useState<SplashState | null>(null);

    const resetLaunch = useCallback(() => {
        launchingRef.current = false;
        launchedRef.current = false;

        for (const id of launchTimersRef.current) {
            window.clearTimeout(id);
        }
        launchTimersRef.current = [];

        for (const anim of activeAnimsRef.current) {
            try {
                anim.cancel();
            } catch {
                // Ignore already-canceled animations.
            }
        }
        activeAnimsRef.current = [];

        setGhost(null);
        setSplash(null);
        setLaunchMode(null);

        startPageRef.current?.classList.remove("is-wp-turnstiling");

        document
            .querySelectorAll<HTMLElement>("[data-turnstile-tile], [data-turnstile-el]")
            .forEach((el) => {
                el.style.transform = "";
                el.style.opacity = "";
                el.style.transformOrigin = "";
                el.style.visibility = "";
            });

        const panel = splashPanelRef.current;
        if (panel) {
            panel.style.opacity = "0";
            panel.style.transform = "";
            panel.style.transformOrigin = "";
        }
    }, []);

    useEffect(() => {
        const handleVisibilityChange = () => {
            if (launchingRef.current) {
                resetLaunch();
            }
        };
        const handlePageHide = () => {
            if (launchingRef.current) {
                resetLaunch();
            }
        };
        const handleFocus = () => {
            if (launchedRef.current) {
                resetLaunch();
            }
        };

        window.addEventListener("pageshow", resetLaunch);
        window.addEventListener("pagehide", handlePageHide);
        window.addEventListener("focus", handleFocus);
        document.addEventListener("visibilitychange", handleVisibilityChange);
        return () => {
            window.removeEventListener("pageshow", resetLaunch);
            window.removeEventListener("pagehide", handlePageHide);
            window.removeEventListener("focus", handleFocus);
            document.removeEventListener("visibilitychange", handleVisibilityChange);
            resetLaunch();
        };
    }, [resetLaunch]);

    // Animate the Win8 ghost tile as soon as it mounts.
    useEffect(() => {
        if (launchMode !== "win8" || !ghost || !ghostRef.current) return;
        const p1Dur = 210;
        const anim = ghostRef.current.animate(
            [
                { transform: "translate(0px, 0px) scale(1) rotateY(0deg)" },
                {
                    transform: `translate(${(ghost.dx * 0.38).toFixed(1)}px, ${(ghost.dy * 0.38).toFixed(1)}px) scale(1.22) rotateY(90deg)`,
                },
            ],
            {
                duration: p1Dur,
                easing: "cubic-bezier(0.55, 0.05, 0.85, 0.25)",
                fill: "forwards",
            },
        );
        activeAnimsRef.current.push(anim);
    }, [ghost, launchMode]);

    const handleLaunch = useCallback(
        (payload: LaunchPayload) => {
            cancelEntrance();
            resetLaunch();
            clearTilt();

            const stageRoot = stageRootRef.current;
            const startPage = startPageRef.current;
            const splashPanel = splashPanelRef.current;
            if (!stageRoot || !startPage || !splashPanel) {
                window.location.assign(payload.href);
                return;
            }

            const isMobile = window.innerWidth <= 640;
            const stageRect = stageRoot.getBoundingClientRect();
            const tiles = Array.from(
                document.querySelectorAll<HTMLElement>("[data-turnstile-tile]"),
            );
            const chrome = Array.from(
                document.querySelectorAll<HTMLElement>("[data-turnstile-el]"),
            );

            setSplash({ bg: payload.bg, Icon: payload.Icon });
            launchingRef.current = true;

            if (!isMobile) {
                // Desktop: Win8 2-phase coin flip (~490ms total)
                setLaunchMode("win8");

                for (const el of [...chrome, ...tiles]) {
                    if (el === payload.element) {
                        el.style.visibility = "hidden";
                        continue;
                    }
                    activeAnimsRef.current.push(
                        el.animate([{ opacity: 1 }, { opacity: 0 }], {
                            duration: 95,
                            easing: "ease-out",
                            fill: "forwards",
                        }),
                    );
                }

                const rect = payload.element.getBoundingClientRect();
                const dx = window.innerWidth / 2 - (rect.left + rect.width / 2);
                const dy = window.innerHeight / 2 - (rect.top + rect.height / 2);

                setGhost({
                    left: rect.left,
                    top: rect.top,
                    width: rect.width,
                    height: rect.height,
                    bg: payload.bg,
                    label: payload.label,
                    Icon: payload.Icon,
                    dx,
                    dy,
                });

                const p1Dur = 210;
                const p2Dur = 280;

                launchTimersRef.current.push(
                    window.setTimeout(() => {
                        setGhost(null);
                        splashPanel.style.opacity = "1";
                        splashPanel.style.transformOrigin = "50% 50%";

                        activeAnimsRef.current.push(
                            splashPanel.animate(
                                [
                                    { transform: "scale(0.66) rotateY(-86deg)" },
                                    { transform: "scale(0.84) rotateY(-28deg)", offset: 0.38 },
                                    { transform: "scale(1) rotateY(0deg)", offset: 1 },
                                ],
                                {
                                    duration: p2Dur,
                                    easing: "cubic-bezier(0.1, 0.9, 0.2, 1)",
                                    fill: "forwards",
                                },
                            ),
                        );
                    }, p1Dur),
                );

                launchTimersRef.current.push(
                    window.setTimeout(() => {
                        launchedRef.current = true;
                        window.location.assign(payload.href);
                    }, p1Dur + p2Dur),
                );
                return;
            }

            // Mobile (<= 640px): WP8.1 Turnstile
            setLaunchMode("wp8");
            startPage.classList.add("is-wp-turnstiling");

            const exitDur = 195;
            const unclicked = [...chrome, ...tiles.filter((tile) => tile !== payload.element)];
            unclicked.sort((a, b) => b.getBoundingClientRect().top - a.getBoundingClientRect().top);

            let maxUnclickedEnd = 0;
            unclicked.forEach((el, idx) => {
                const rect = el.getBoundingClientRect();
                el.style.transformOrigin = `${(stageRect.left - rect.left).toFixed(1)}px 50%`;

                const delay = Math.min(idx * 22, 110);
                maxUnclickedEnd = Math.max(maxUnclickedEnd, delay + exitDur);

                activeAnimsRef.current.push(
                    el.animate(
                        [
                            { transform: "rotateY(0deg)", opacity: 1, offset: 0 },
                            { transform: "rotateY(68deg)", opacity: 1, offset: 0.85 },
                            { transform: "rotateY(86deg)", opacity: 0, offset: 1 },
                        ],
                        {
                            duration: exitDur,
                            delay,
                            easing: "cubic-bezier(0.65, 0, 0.9, 0.3)",
                            fill: "forwards",
                        },
                    ),
                );
            });

            const linkRect = payload.element.getBoundingClientRect();
            payload.element.style.transformOrigin = `${(stageRect.left - linkRect.left).toFixed(1)}px 50%`;
            const clickedDelay = 175;
            const clickedEnd = clickedDelay + exitDur;

            activeAnimsRef.current.push(
                payload.element.animate(
                    [
                        { transform: "rotateY(0deg)", opacity: 1, offset: 0 },
                        { transform: "rotateY(68deg)", opacity: 1, offset: 0.85 },
                        { transform: "rotateY(86deg)", opacity: 0, offset: 1 },
                    ],
                    {
                        duration: exitDur,
                        delay: clickedDelay,
                        easing: "cubic-bezier(0.65, 0, 0.9, 0.3)",
                        fill: "forwards",
                    },
                ),
            );

            const splashStart = Math.max(maxUnclickedEnd, clickedEnd) + 80;
            const splashDur = 300;

            launchTimersRef.current.push(
                window.setTimeout(() => {
                    splashPanel.style.transformOrigin = "0% 50%";
                    activeAnimsRef.current.push(
                        splashPanel.animate(
                            [
                                { transform: "rotateY(-74deg)", opacity: 0, offset: 0 },
                                { transform: "rotateY(-52deg)", opacity: 1, offset: 0.18 },
                                { transform: "rotateY(0deg)", opacity: 1, offset: 1 },
                            ],
                            {
                                duration: splashDur,
                                easing: "cubic-bezier(0.1, 0.9, 0.2, 1)",
                                fill: "forwards",
                            },
                        ),
                    );
                }, splashStart),
            );

            launchTimersRef.current.push(
                window.setTimeout(
                    () => {
                        launchedRef.current = true;
                        window.location.assign(payload.href);
                    },
                    splashStart + splashDur + 60,
                ),
            );
        },
        [cancelEntrance, clearTilt, resetLaunch],
    );

    const SplashIcon = splash?.Icon;
    const GhostIcon = ghost?.Icon;

    return (
        <div className="stage-root" ref={stageRootRef}>
            <main className="start-page" ref={startPageRef}>
                <div className="start-canvas">
                    <header className="site-header" data-turnstile-el>
                        <h1 className="site-title">whisp</h1>
                    </header>

                    <div className="start-groups">
                        <section className="tile-group" aria-label="About whisp">
                            <h2 className="group-label" data-turnstile-el>
                                about
                            </h2>
                            <div className="metro-grid-4u">
                                <PfpCyclerTile
                                    reducedMotion={reducedMotion}
                                    onPointerMove={onPointerMove}
                                    onPointerDown={onPointerDown}
                                />
                                <PompompurinTile
                                    onPointerMove={onPointerMove}
                                    onPointerDown={onPointerDown}
                                />
                                <BirthdayTile onPointerMove={onPointerMove} />
                                <ClockTile
                                    onPointerMove={onPointerMove}
                                    onPointerDown={onPointerDown}
                                />
                            </div>
                        </section>

                        <SocialLinks
                            reducedMotion={reducedMotion}
                            onPointerMove={onPointerMove}
                            onPointerDown={onPointerDown}
                            onLaunch={handleLaunch}
                        />
                    </div>
                </div>
            </main>

            <div
                className={cn(
                    "launch-stage",
                    launchMode === "win8" && "mode-win8",
                    launchMode === "wp8" && "mode-wp8",
                )}
                aria-hidden="true">
                {ghost && GhostIcon && (
                    <div
                        ref={ghostRef}
                        className="win8-tile-ghost"
                        style={{
                            left: `${ghost.left}px`,
                            top: `${ghost.top}px`,
                            width: `${ghost.width}px`,
                            height: `${ghost.height}px`,
                            backgroundColor: ghost.bg,
                        }}>
                        <div className="tile-icon-slot">
                            <GhostIcon className="tile-icon-svg" />
                        </div>
                        <span className="tile-label">{ghost.label}</span>
                    </div>
                )}
                <div
                    ref={splashPanelRef}
                    className="splash-panel"
                    style={splash ? { backgroundColor: splash.bg } : undefined}>
                    {SplashIcon && <SplashIcon className="splash-icon" />}
                </div>
            </div>
        </div>
    );
}
