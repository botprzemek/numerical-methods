import {
    findPivotRow,
    hasNonFinite,
    parseMatrix,
    parseVectors,
} from "@/core/MatrixUtils";
import type {
    CalculationOutcome,
    LUDecompositionIteration,
    LUSolveResult,
    MethodStrategy,
} from "@/types";

export class LUDecompositionStrategy implements MethodStrategy<
    Record<string, unknown>,
    LUDecompositionIteration
> {
    id = "lu-decomposition";
    name = "Rozkład LU";
    description =
        "Rozkład macierzy A z częściowym wyborem elementu głównego (PA = LU), a następnie rozwiązanie układów Ly = Pb oraz Ux = y dla jednego lub wielu wektorów wyrazów wolnych b.";

    getRequiredParams() {
        return [
            {
                name: "matrixA",
                label: "Macierz A (n x n)",
                type: "matrix" as const,
                defaultValue: [
                    [2, -1, 1],
                    [3, 3, 9],
                    [3, 3, 5],
                ],
            },
            {
                name: "vectorsB",
                label: "Wektory wyrazów wolnych b (długość n)",
                type: "matrix" as const,
                defaultValue: [
                    [1, 0, 4],
                    [2, 1, 0],
                ],
            },
        ];
    }

    execute(
        params: Record<string, any>,
    ): CalculationOutcome<LUDecompositionIteration> {
        try {
            const A = parseMatrix(params.matrixA);
            const vectorsB = parseVectors(params.vectorsB ?? params.vectorB);
            const n = A.length;

            if (n === 0 || A.some((r) => r.length !== n)) {
                return { error: "Błąd: Macierz A musi być kwadratowa n x n." };
            }

            if (hasNonFinite([A, vectorsB].flat(2))) {
                return {
                    error: "Błąd: Wszystkie pola macierzy A i wektorów b muszą zawierać liczby.",
                };
            }

            if (vectorsB.length === 0 || vectorsB.some((v) => v.length !== n)) {
                return {
                    error: "Błąd: Każdy wektor b musi mieć długość odpowiadającą wymiarowi macierzy A (n).",
                };
            }

            const U = A.map((row) => [...row]);
            const L: number[][] = Array.from({ length: n }, () =>
                new Array(n).fill(0),
            );
            const perm = Array.from({ length: n }, (_, i) => i);

            for (let k = 0; k < n; k++) {
                const maxRow = findPivotRow(U, k);

                if (Math.abs(U[maxRow]![k]!) < 1e-12) {
                    return {
                        error: "Błąd: Macierz jest osobliwa lub prawie osobliwa (dzielenie przez 0).",
                    };
                }

                if (maxRow !== k) {
                    [U[k], U[maxRow]] = [U[maxRow]!, U[k]!];
                    [L[k], L[maxRow]] = [L[maxRow]!, L[k]!];
                    [perm[k], perm[maxRow]] = [perm[maxRow]!, perm[k]!];
                }

                L[k]![k] = 1;
                for (let i = k + 1; i < n; i++) {
                    const factor = U[i]![k]! / U[k]![k]!;
                    L[i]![k] = factor;
                    U[i]![k] = 0;
                    for (let j = k + 1; j < n; j++) {
                        U[i]![j]! -= factor * U[k]![j]!;
                    }
                }
            }

            const P = perm.map((p) =>
                Array.from({ length: n }, (_, j) => (j === p ? 1 : 0)),
            );

            const solutions: LUSolveResult[] = vectorsB.map((b) => {
                const pb = perm.map((p) => b[p]!);

                const y = new Array(n).fill(0);
                for (let i = 0; i < n; i++) {
                    let sum = 0;
                    for (let j = 0; j < i; j++) {
                        sum += L[i]![j]! * y[j]!;
                    }
                    y[i] = pb[i]! - sum;
                }

                const x = new Array(n).fill(0);
                for (let i = n - 1; i >= 0; i--) {
                    let sum = 0;
                    for (let j = i + 1; j < n; j++) {
                        sum += U[i]![j]! * x[j]!;
                    }
                    x[i] = (y[i]! - sum) / U[i]![i]!;
                }

                return { b, pb, y, x };
            });

            return {
                value: solutions.map((s) => s.x),
                iterations: [{ P, L, U, solutions }],
            };
        } catch {
            return { error: "Nieprawidłowy format danych wejściowych." };
        }
    }
}

export function createPlaceholder(
    n: number,
    vectorsCount: number,
) {
    const zeroMatrix = Array.from({ length: n }, () =>
        new Array<number>(n).fill(0),
    );
    const zeroVec = new Array<number>(n).fill(0);
    return {
        value: Array.from({ length: vectorsCount }, () => zeroVec),
        iterations: [
            {
                P: zeroMatrix,
                L: zeroMatrix,
                U: zeroMatrix,
                solutions: Array.from({ length: vectorsCount }, () => ({
                    b: zeroVec,
                    pb: zeroVec,
                    y: zeroVec,
                    x: zeroVec,
                })),
            },
        ],
    };
}
