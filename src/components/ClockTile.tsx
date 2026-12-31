import { useEffect, useState } from "react";
import type { PointerEventHandler } from "react";

import { cn } from "@/lib/cn";

interface ClockParts {
    hm: string;
    ap: string;
    shortDate: string;
}

interface ClockState {
    mine: ClockParts;
    yours: ClockParts;
    userUtc: string;
}

function formatClock(date: Date, timeZone?: string): ClockParts {
    const opts = timeZone ? { timeZone } : {};
    const parts = new Intl.DateTimeFormat("en-US", {
        ...opts,
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
    }).formatToParts(date);

    const hour = parts.find((p) => p.type === "hour")?.value ?? "12";
    const minute = parts.find((p) => p.type === "minute")?.value ?? "00";
    const ap = (parts.find((p) => p.type === "dayPeriod")?.value ?? "pm").toLowerCase();
    const shortDate = new Intl.DateTimeFormat("en-US", {
        ...opts,
        weekday: "short",
        month: "short",
        day: "numeric",
    })
        .format(date)
        .toLowerCase();

    return { hm: `${hour}:${minute}`, ap, shortDate };
}

function readClocks(): ClockState {
    const now = new Date();
    const utcOff = -now.getTimezoneOffset() / 60;
    const formattedOffset = utcOff % 1 === 0 ? String(utcOff) : utcOff.toFixed(1);
    const userUtc = utcOff === 0 ? "utc" : `utc${utcOff > 0 ? "+" : ""}${formattedOffset}`;

    return {
        mine: formatClock(now, "America/Costa_Rica"),
        yours: formatClock(now),
        userUtc,
    };
}

interface ClockTileProps {
    onPointerMove: PointerEventHandler<HTMLElement>;
    onPointerDown: PointerEventHandler<HTMLElement>;
}

export function ClockTile({ onPointerMove, onPointerDown }: ClockTileProps) {
    const [flipped, setFlipped] = useState(false);
    const [clocks, setClocks] = useState<ClockState>(readClocks);

    useEffect(() => {
        const id = window.setInterval(() => {
            setClocks(readClocks());
        }, 15_000);
        return () => window.clearInterval(id);
    }, []);

    return (
        <button
            type="button"
            className={cn("flip-tile-shell tile-m", flipped && "is-flipped")}
            data-turnstile-tile
            aria-label="Switch between my timezone and your timezone"
            onPointerMove={onPointerMove}
            onPointerDown={onPointerDown}
            onClick={() => setFlipped((prev) => !prev)}>
            <div className="flip-card">
                <div className="flip-face t-clock-mine">
                    <div className="clock-readout">
                        <span className="clock-hm">{clocks.mine.hm}</span>
                        <span className="clock-ampm">{clocks.mine.ap}</span>
                    </div>
                    <div className="clock-date">{clocks.mine.shortDate}</div>
                    <span className="tile-label">my time</span>
                    <span className="clock-utc">utc-6</span>
                </div>
                <div className="flip-face flip-face-back t-clock-yours">
                    <div className="clock-readout">
                        <span className="clock-hm">{clocks.yours.hm}</span>
                        <span className="clock-ampm">{clocks.yours.ap}</span>
                    </div>
                    <div className="clock-date">{clocks.yours.shortDate}</div>
                    <span className="tile-label">your time</span>
                    <span className="clock-utc">{clocks.userUtc}</span>
                </div>
            </div>
        </button>
    );
}
