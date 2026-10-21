const parseRow = (line: string): number[] =>
    line.split(",").map((v) => parseFloat(v.trim()));

export function parseMatrix(input: unknown): number[][] {
    if (Array.isArray(input)) {
        return input.map((row) =>
            Array.isArray(row)
                ? row.map((v) => Number(v) || 0)
                : String(row)
                      .split(",")
                      .map((v) => Number(v.trim()) || 0),
        );
    }
    if (typeof input === "string") {
        return input.trim().split("\n").map(parseRow);
    }
    throw new Error("Invalid input");
}

export function parseVector(input: unknown): number[] {
    if (Array.isArray(input)) {
        return input.map((v) => Number(v) || 0);
    }
    if (typeof input === "string") {
        return parseRow(input);
    }
    throw new Error("Invalid input");
}

export function parseVectors(input: unknown): number[][] {
    if (Array.isArray(input)) {
        if (input.length === 0) return [];
        if (Array.isArray(input[0])) {
            return input.map((row: unknown[]) =>
                row.map((v) => Number(v) || 0),
            );
        }
        return [parseVector(input)];
    }
    if (typeof input === "string") {
        return input
            .trim()
            .split("\n")
            .filter((line) => line.trim().length > 0)
            .map(parseRow);
    }
    throw new Error("Invalid input");
}

export const hasNonFinite = (values: number[]): boolean =>
    values.some((v) => !Number.isFinite(v));
