import { useCallback, useEffect, useRef } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";

const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";

export function useTilePointerEffects() {
    const activeTiltedRef = useRef<HTMLElement | null>(null);
    const finePointerRef = useRef(false);

    const clearTilt = useCallback(() => {
        if (activeTiltedRef.current) {
            activeTiltedRef.current.style.transform = "";
            activeTiltedRef.current = null;
        }
    }, []);

    useEffect(() => {
        const mql = window.matchMedia(FINE_POINTER_QUERY);
        const syncFine = () => {
            finePointerRef.current = mql.matches;
        };
        syncFine();
        mql.addEventListener("change", syncFine);

        window.addEventListener("pointerup", clearTilt);
        window.addEventListener("pointercancel", clearTilt);
        window.addEventListener("blur", clearTilt);

        return () => {
            mql.removeEventListener("change", syncFine);
            window.removeEventListener("pointerup", clearTilt);
            window.removeEventListener("pointercancel", clearTilt);
            window.removeEventListener("blur", clearTilt);
        };
    }, [clearTilt]);

    const onPointerMove = useCallback((event: ReactPointerEvent<HTMLElement>) => {
        if (!finePointerRef.current) return;
        const el = event.currentTarget;
        const rect = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${(event.clientX - rect.left).toFixed(1)}px`);
        el.style.setProperty("--my", `${(event.clientY - rect.top).toFixed(1)}px`);
    }, []);

    const onPointerDown = useCallback((event: ReactPointerEvent<HTMLElement>) => {
        if (event.button !== 0) return;
        const el = event.currentTarget;
        const rect = el.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        el.style.transform = `perspective(760px) rotateX(${(-y * 10).toFixed(2)}deg) rotateY(${(x * 10).toFixed(2)}deg) scale(0.975)`;
        activeTiltedRef.current = el;
    }, []);

    return { onPointerMove, onPointerDown, clearTilt };
}
