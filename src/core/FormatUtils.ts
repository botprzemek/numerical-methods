export function sanitizeNumber(val: unknown): number {
    const num = Number(val);
    return Number.isFinite(num) ? num : 0;
}

export function formatNumber(val: number | null, digits = 6): string {
    if (val === null || !Number.isFinite(val)) {
        return "—";
    }

    if (val === 0) {
        return "0";
    }

    if (Math.abs(val) < 1e-4 || Math.abs(val) >= 1e6) {
        return val.toExponential(3);
    }

    return Number(val.toFixed(digits)).toString();
}

export function formatPercent(val: number | null): string {
    if (val === null || !Number.isFinite(val)) {
        return "—";
    }

    const pct = val * 100;
    if (pct === 0) {
        return "0%";
    }

    if (Math.abs(pct) < 0.001) {
        return `${pct.toExponential(2)}%`;
    }

    return `${Number(pct.toFixed(3))}%`;
}

export function formatValue(val: number, digits = 4): number {
    return Number(val.toFixed(digits));
}
