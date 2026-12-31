import type { PointerEventHandler } from "react";

function computeAge(): number {
    const now = new Date();
    let age = now.getFullYear() - 2008;
    const month = now.getMonth();
    if (month < 3 || (month === 3 && now.getDate() < 18)) {
        age -= 1;
    }
    return age;
}

interface BirthdayTileProps {
    onPointerMove: PointerEventHandler<HTMLElement>;
}

export function BirthdayTile({ onPointerMove }: BirthdayTileProps) {
    const age = computeAge();

    return (
        <div className="metro-tile tile-m t-bday" data-turnstile-tile onPointerMove={onPointerMove}>
            <p className="bday-primary">apr 18</p>
            <p className="bday-age-line">{age} years old</p>
            <span className="tile-label">birthday</span>
        </div>
    );
}
