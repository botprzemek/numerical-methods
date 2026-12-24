const parseRow = (line: string): number[] =>
    line.split(",").map((v) => parseFloat(v.trim()));

const toStrictNumber = (v: unknown): number => {
    if (v === "" || v === null || v === undefined) {
        return NaN;
    }

    if (typeof v === "string" && v.trim() === "") {
        return NaN;
    }

    return Number(v);
};

export function parseMatrix(input: unknown): number[][] {
    if (Array.isArray(input)) {
        return input.map((row) =>
            Array.isArray(row)
                ? row.map(toStrictNumber)
                : String(row)
                      .split(",")
                      .map((v) => parseFloat(v.trim())),
        );
    }

    if (typeof input === "string") {
        return input.trim().split("\n").map(parseRow);
    }

    throw new Error("Invalid input");
}

export function parseVector(input: unknown): number[] {
    if (Array.isArray(input)) {
        return input.map(toStrictNumber);
    }

    if (typeof input === "string") {
        return parseRow(input);
    }

    throw new Error("Invalid input");
}

export function parseVectors(input: unknown): number[][] {
    if (Array.isArray(input)) {
        if (input.length === 0) {
            return [];
        }

        if (Array.isArray(input[0])) {
            return input.map((row: unknown[]) => row.map(toStrictNumber));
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

export const resizeSquareMatrix = (
    matrix: number[][],
    size: number,
    diagDefault = 1,
): number[][] =>
    Array.from({ length: size }, (_, i) =>
        Array.from(
            { length: size },
            (_, j) => matrix[i]?.[j] ?? (i === j ? diagDefault : 0),
        ),
    );

export const resizeVector = (
    vector: number[],
    size: number,
    fill = 0,
): number[] => Array.from({ length: size }, (_, i) => vector[i] ?? fill);

export function isStrictlyDiagonallyDominant(matrix: number[][]): boolean {
    const n = matrix.length;
    if (n === 0) {
        return false;
    }

    for (let i = 0; i < n; i++) {
        let offDiagSum = 0;
        for (let j = 0; j < n; j++) {
            if (j === i) {
                continue;
            }

            offDiagSum += Math.abs(matrix[i]![j]!);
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

export interface RowReorderResult {
    matrix: number[][];
    vector: number[];
    rowOrder: number[];
    reordered: boolean;
}

function findMatchingPermutation(
    n: number,
    candidatesByCol: number[][],
): number[] | null {
    const rowMatchedToCol = new Array<number>(n).fill(-1);

    const tryAugment = (col: number, visitedRows: boolean[]): boolean => {
        for (const row of candidatesByCol[col]!) {
            if (visitedRows[row]) {
                continue;
            }

            visitedRows[row] = true;
            if (
                rowMatchedToCol[row] === -1 ||
                tryAugment(rowMatchedToCol[row]!, visitedRows)
            ) {
                rowMatchedToCol[row] = col;
                return true;
            }
        }

        return false;
    };

    for (let col = 0; col < n; col++) {
        const visitedRows = new Array<boolean>(n).fill(false);
        if (!tryAugment(col, visitedRows)) {
            return null;
        }
    }

    const perm = new Array<number>(n).fill(-1);
    for (let row = 0; row < n; row++) {
        perm[rowMatchedToCol[row]!] = row;
    }

    return perm;
}

export function reorderForNonZeroDiagonal(
    A: number[][],
    b: number[],
    eps = 1e-12,
): RowReorderResult | null {
    const n = A.length;
    const hasZeroDiagonal = A.some((row, i) => Math.abs(row[i]!) < eps);

    if (!hasZeroDiagonal) {
        return {
            matrix: A,
            vector: b,
            rowOrder: Array.from({ length: n }, (_, i) => i),
            reordered: false,
        };
    }

    const rowSums = A.map((row) =>
        row.reduce((acc, val) => acc + Math.abs(val), 0),
    );
    const ratios: number[][] = Array.from({ length: n }, (_, r) =>
        Array.from({ length: n }, (_, c) =>
            rowSums[r]! > 0 ? Math.abs(A[r]![c]!) / rowSums[r]! : 0,
        ),
    );
    const isDominant: boolean[][] = Array.from({ length: n }, (_, r) =>
        Array.from({ length: n }, (_, c) => {
            const diag = Math.abs(A[r]![c]!);
            return diag > rowSums[r]! - diag;
        }),
    );

    const candidatesByCol: number[][] = Array.from({ length: n }, (_, col) => {
        const rows: number[] = [];
        for (let row = 0; row < n; row++) {
            if (Math.abs(A[row]![col]!) >= eps) {
                rows.push(row);
            }
        }
        rows.sort((r1, r2) => {
            const diff = ratios[r2]![col]! - ratios[r1]![col]!;
            if (Math.abs(diff) > 1e-12) {
                return diff;
            }

            if (r1 === col) {
                return -1;
            }

            if (r2 === col) {
                return 1;
            }

            return r1 - r2;
        });

        return rows;
    });

    if (candidatesByCol.some((rows) => rows.length === 0)) {
        return null;
    }

    let bestPerm: number[] | null = null;

    if (n <= 8) {
        const colOrder = Array.from({ length: n }, (_, i) => i).sort(
            (c1, c2) =>
                candidatesByCol[c1]!.length - candidatesByCol[c2]!.length,
        );

        const usedRows = new Array<boolean>(n).fill(false);
        const currentPerm = new Array<number>(n).fill(-1);

        let bestDomCount = -1;
        let bestMinRatio = -1;
        let bestSumRatio = -1;
        let bestFixedPoints = -1;

        const search = (
            depth: number,
            domCount: number,
            minRatio: number,
            sumRatio: number,
            fixedPoints: number,
        ) => {
            if (domCount + (n - depth) < bestDomCount) {
                return;
            }

            if (depth === n) {
                const isBetter =
                    domCount > bestDomCount ||
                    (domCount === bestDomCount &&
                        (minRatio > bestMinRatio + 1e-12 ||
                            (Math.abs(minRatio - bestMinRatio) <= 1e-12 &&
                                (sumRatio > bestSumRatio + 1e-12 ||
                                    (Math.abs(sumRatio - bestSumRatio) <=
                                        1e-12 &&
                                        fixedPoints > bestFixedPoints)))));

                if (isBetter) {
                    bestDomCount = domCount;
                    bestMinRatio = minRatio;
                    bestSumRatio = sumRatio;
                    bestFixedPoints = fixedPoints;
                    bestPerm = [...currentPerm];
                }
                return;
            }

            const col = colOrder[depth]!;
            for (const row of candidatesByCol[col]!) {
                if (usedRows[row]) {
                    continue;
                }

                usedRows[row] = true;
                currentPerm[col] = row;

                const r = ratios[row]![col]!;
                search(
                    depth + 1,
                    domCount + (isDominant[row]![col]! ? 1 : 0),
                    Math.min(minRatio, r),
                    sumRatio + r,
                    fixedPoints + (row === col ? 1 : 0),
                );

                usedRows[row] = false;
            }
        };

        search(0, 0, Infinity, 0, 0);
    } else {
        bestPerm = findMatchingPermutation(n, candidatesByCol);
    }

    if (!bestPerm) {
        return null;
    }

    return {
        matrix: bestPerm.map((rowIdx) => [...A[rowIdx]!]),
        vector: bestPerm.map((rowIdx) => b[rowIdx]!),
        rowOrder: bestPerm,
        reordered: true,
    };
}

export function findPivotRow(
    matrix: number[][],
    col: number,
    startRow = col,
): number {
    let maxRow = startRow;
    for (let i = startRow + 1; i < matrix.length; i++) {
        if (Math.abs(matrix[i]![col]!) > Math.abs(matrix[maxRow]![col]!)) {
            maxRow = i;
        }
    }
    return maxRow;
}

export function validateLinearSystem(
    rawA: unknown,
    rawB: unknown,
): { A: number[][]; b: number[]; n: number } | { error: string } {
    try {
        const A = parseMatrix(rawA);
        const b = parseVector(rawB);
        const n = A.length;

        if (n === 0 || A.some((row) => row.length !== n)) {
            return { error: "Błąd: Macierz A musi być kwadratowa (n × n)." };
        }

        if (b.length !== n) {
            return {
                error: `Błąd: Wektor b musi mieć długość ${n} (dopasowaną do wymiaru macierzy A).`,
            };
        }

        if (A.some(hasNonFinite) || hasNonFinite(b)) {
            return {
                error: "Błąd: Wszystkie pola macierzy A i wektora b muszą być poprawnymi liczbami.",
            };
        }

        return { A, b, n };
    } catch {
        return {
            error: "Nieprawidłowy format danych wejściowych.",
        };
    }
}
