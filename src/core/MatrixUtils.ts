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

export function isStrictlyDiagonallyDominant(matrix: number[][]): boolean {
    const n = matrix.length;
    if (n === 0) return false;
    for (let i = 0; i < n; i++) {
        let offDiagSum = 0;
        for (let j = 0; j < n; j++) {
            if (j !== i) {
                offDiagSum += Math.abs(matrix[i]![j]!);
            }
        }
        if (Math.abs(matrix[i]![i]!) <= offDiagSum) {
            return false;
        }
    }
    return true;
}

export function computeResidualNorm(
    A: number[][],
    b: number[],
    x: number[],
): number {
    const n = A.length;
    let maxRes = 0;
    for (let i = 0; i < n; i++) {
        let sum = 0;
        for (let j = 0; j < n; j++) {
            sum += A[i]![j]! * x[j]!;
        }
        const res = Math.abs(b[i]! - sum);
        if (res > maxRes) {
            maxRes = res;
        }
    }
    return maxRes;
}
