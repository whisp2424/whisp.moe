import { useEffect, useRef, useState } from "react";
import type { ComponentType, MouseEvent, PointerEventHandler, SVGProps } from "react";

import DiscordIcon from "~icons/fa7-brands/discord";
import GithubIcon from "~icons/fa7-brands/github";
import TwitterIcon from "~icons/fa7-brands/twitter";
import CheckIcon from "~icons/material-symbols/check-sharp";
import { cn } from "@/lib/cn";

type IconComp = ComponentType<SVGProps<SVGSVGElement>>;

export interface LaunchPayload {
    element: HTMLAnchorElement;
    href: string;
    bg: string;
    label: string;
    Icon: IconComp;
}

const DISCORD_ID = "1276688713434529854";
const TWITTER_AVATAR = "https://unavatar.io/x/whisp2424";
const GITHUB_AVATAR = "https://github.com/whisp2424.png?size=300";

interface LanyardResponse {
    data?: {
        discord_user?: {
            id?: string;
            avatar?: string | null;
        };
    };
}

let cachedLanyardPromise: Promise<string | null> | null = null;

function fetchDiscordAvatar(): Promise<string | null> {
    if (!cachedLanyardPromise) {
        cachedLanyardPromise = fetch(`https://api.lanyard.rest/v1/users/${DISCORD_ID}`)
            .then((response) =>
                response.ok ? (response.json() as Promise<LanyardResponse>) : null,
            )
            .then((json) => {
                const user = json?.data?.discord_user;
                if (!user?.id || !user.avatar) return null;
                const ext = user.avatar.startsWith("a_") ? "gif" : "webp";
                return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${ext}?size=512`;
            })
            .catch(() => null);
    }
    return cachedLanyardPromise;
}

function useLivePeek(index: number, ready: boolean, reducedMotion: boolean, blocked: boolean) {
    const [showingPfp, setShowingPfp] = useState(false);
    const hoveredRef = useRef(false);
    const readyRef = useRef(ready);
    const reducedRef = useRef(reducedMotion);
    const blockedRef = useRef(blocked);

    readyRef.current = ready;
    reducedRef.current = reducedMotion;
    blockedRef.current = blocked;

    useEffect(() => {
        if (reducedMotion || !ready) {
            setShowingPfp(false);
            return;
        }

        let timerId: number | null = null;
        const schedule = (initialDelay?: number) => {
            const wait = initialDelay ?? 5500 + Math.random() * 5000;
            timerId = window.setTimeout(() => {
                if (
                    !reducedRef.current &&
                    !hoveredRef.current &&
                    readyRef.current &&
                    !blockedRef.current
                ) {
                    setShowingPfp((prev) => !prev);
                }
                schedule();
            }, wait);
        };

        schedule(2000 + index * 2100);
        return () => {
            if (timerId !== null) window.clearTimeout(timerId);
        };
    }, [index, ready, reducedMotion]);

    return {
        showingPfp: ready && !reducedMotion && showingPfp,
        onPointerEnter: () => {
            hoveredRef.current = true;
        },
        onPointerLeave: () => {
            hoveredRef.current = false;
        },
    };
}

interface SocialLinkTileProps {
    index: number;
    label: string;
    ariaLabel: string;
    handle: string;
    href: string;
    tileClassName: string;
    splashBg: string;
    avatarUrl: string;
    Icon: IconComp;
    reducedMotion: boolean;
    onPointerMove: PointerEventHandler<HTMLElement>;
    onPointerDown: PointerEventHandler<HTMLElement>;
    onLaunch: (payload: LaunchPayload) => void;
}

function SocialLinkTile({
    index,
    label,
    ariaLabel,
    handle,
    href,
    tileClassName,
    splashBg,
    avatarUrl,
    Icon,
    reducedMotion,
    onPointerMove,
    onPointerDown,
    onLaunch,
}: SocialLinkTileProps) {
    const [avatarReady, setAvatarReady] = useState(false);
    const imgRef = useRef<HTMLImageElement | null>(null);
    const peek = useLivePeek(index, avatarReady, reducedMotion, false);

    useEffect(() => {
        if (reducedMotion) {
            setAvatarReady(false);
            return;
        }
        const img = imgRef.current;
        if (img && img.complete && img.naturalWidth > 0) {
            setAvatarReady(true);
        }
    }, [reducedMotion, avatarUrl]);

    const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
        if (
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey ||
            event.button !== 0 ||
            reducedMotion
        ) {
            return;
        }
        event.preventDefault();
        onLaunch({
            element: event.currentTarget,
            href,
            bg: splashBg,
            label,
            Icon,
        });
    };

    return (
        <a
            className={cn("metro-tile tile-m", tileClassName, peek.showingPfp && "is-showing-pfp")}
            data-turnstile-tile
            href={href}
            aria-label={ariaLabel}
            onPointerMove={onPointerMove}
            onPointerDown={onPointerDown}
            onPointerEnter={peek.onPointerEnter}
            onPointerLeave={peek.onPointerLeave}
            onClick={handleClick}>
            <div className="live-track">
                <div className="live-face">
                    <div className="tile-icon-slot">
                        <Icon className="tile-icon-svg" aria-hidden="true" />
                    </div>
                    <span className="tile-label">{label}</span>
                </div>
                <div className="live-face live-face-pfp">
                    {!reducedMotion && (
                        <img
                            ref={imgRef}
                            src={avatarUrl}
                            alt=""
                            draggable={false}
                            onLoad={(event) => {
                                if (event.currentTarget.naturalWidth > 0) {
                                    setAvatarReady(true);
                                }
                            }}
                            onError={() => setAvatarReady(false)}
                        />
                    )}
                    <div className="live-face-scrim" />
                    <span className="tile-sublabel">{handle}</span>
                    <span className="tile-label">{label}</span>
                    <Icon className="live-face-badge-ico" aria-hidden="true" />
                </div>
            </div>
        </a>
    );
}

interface DiscordTileProps {
    reducedMotion: boolean;
    onPointerMove: PointerEventHandler<HTMLElement>;
    onPointerDown: PointerEventHandler<HTMLElement>;
}

function DiscordTile({ reducedMotion, onPointerMove, onPointerDown }: DiscordTileProps) {
    const [flipped, setFlipped] = useState(false);
    const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
    const [avatarReady, setAvatarReady] = useState(false);
    const imgRef = useRef<HTMLImageElement | null>(null);
    const flipTimerRef = useRef<number | null>(null);

    const peek = useLivePeek(2, avatarReady, reducedMotion, flipped);

    useEffect(() => {
        if (reducedMotion) {
            setAvatarUrl(null);
            setAvatarReady(false);
            return;
        }
        let cancelled = false;
        void fetchDiscordAvatar().then((url) => {
            if (!cancelled && url) {
                setAvatarUrl(url);
            }
        });
        return () => {
            cancelled = true;
        };
    }, [reducedMotion]);

    useEffect(() => {
        if (!avatarUrl || reducedMotion) return;
        const img = imgRef.current;
        if (img && img.complete && img.naturalWidth > 0) {
            setAvatarReady(true);
        }
    }, [avatarUrl, reducedMotion]);

    useEffect(() => {
        return () => {
            if (flipTimerRef.current !== null) {
                window.clearTimeout(flipTimerRef.current);
            }
        };
    }, []);

    const handleClick = () => {
        if (navigator.clipboard) {
            navigator.clipboard.writeText("whisp2424").catch(() => {
                // Ignore clipboard permission errors.
            });
        }
        setFlipped(true);
        if (flipTimerRef.current !== null) {
            window.clearTimeout(flipTimerRef.current);
        }
        flipTimerRef.current = window.setTimeout(() => {
            setFlipped(false);
        }, 1900);
    };

    return (
        <button
            type="button"
            className={cn(
                "flip-tile-shell tile-m",
                flipped && "is-flipped",
                peek.showingPfp && "is-showing-pfp",
            )}
            data-turnstile-tile
            aria-label="Copy Discord username whisp2424"
            onPointerMove={onPointerMove}
            onPointerDown={onPointerDown}
            onPointerEnter={peek.onPointerEnter}
            onPointerLeave={peek.onPointerLeave}
            onClick={handleClick}>
            <div className="flip-card">
                <div className="flip-face t-discord">
                    <div className="live-track">
                        <div className="live-face">
                            <div className="tile-icon-slot">
                                <DiscordIcon className="tile-icon-svg" aria-hidden="true" />
                            </div>
                            <span className="tile-label">discord</span>
                        </div>
                        <div className="live-face live-face-pfp">
                            {!reducedMotion && avatarUrl && (
                                <img
                                    ref={imgRef}
                                    src={avatarUrl}
                                    alt=""
                                    draggable={false}
                                    onLoad={(event) => {
                                        if (event.currentTarget.naturalWidth > 0) {
                                            setAvatarReady(true);
                                        }
                                    }}
                                    onError={() => setAvatarReady(false)}
                                />
                            )}
                            <div className="live-face-scrim" />
                            <span className="tile-sublabel">whisp2424</span>
                            <span className="tile-label">discord</span>
                            <DiscordIcon className="live-face-badge-ico" aria-hidden="true" />
                        </div>
                    </div>
                </div>
                <div className="flip-face flip-face-back flip-back-discord">
                    <p className="flip-back-title">copied</p>
                    <p className="flip-back-sub">whisp2424</p>
                    <span className="tile-label">discord</span>
                    <CheckIcon className="live-face-badge-ico" aria-hidden="true" />
                </div>
            </div>
        </button>
    );
}

interface SocialLinksProps {
    reducedMotion: boolean;
    onPointerMove: PointerEventHandler<HTMLElement>;
    onPointerDown: PointerEventHandler<HTMLElement>;
    onLaunch: (payload: LaunchPayload) => void;
}

export function SocialLinks({
    reducedMotion,
    onPointerMove,
    onPointerDown,
    onLaunch,
}: SocialLinksProps) {
    return (
        <section className="tile-group" aria-label="Social links">
            <div className="group-head" data-turnstile-el>
                <h2 className="group-label">links</h2>
                <a
                    className="attrib-link"
                    href="https://unavatar.io"
                    target="_blank"
                    rel="noopener">
                    avatars by unavatar
                </a>
            </div>
            <div className="metro-grid-4u">
                <SocialLinkTile
                    index={0}
                    label="twitter"
                    ariaLabel="Twitter"
                    handle="@whisp2424"
                    href="https://x.com/whisp2424"
                    tileClassName="t-twitter"
                    splashBg="#1da1f2"
                    avatarUrl={TWITTER_AVATAR}
                    Icon={TwitterIcon}
                    reducedMotion={reducedMotion}
                    onPointerMove={onPointerMove}
                    onPointerDown={onPointerDown}
                    onLaunch={onLaunch}
                />
                <SocialLinkTile
                    index={1}
                    label="github"
                    ariaLabel="GitHub"
                    handle="whisp2424"
                    href="https://github.com/whisp2424"
                    tileClassName="t-github"
                    splashBg="#24292f"
                    avatarUrl={GITHUB_AVATAR}
                    Icon={GithubIcon}
                    reducedMotion={reducedMotion}
                    onPointerMove={onPointerMove}
                    onPointerDown={onPointerDown}
                    onLaunch={onLaunch}
                />
                <DiscordTile
                    reducedMotion={reducedMotion}
                    onPointerMove={onPointerMove}
                    onPointerDown={onPointerDown}
                />
            </div>
        </section>
    );
}
