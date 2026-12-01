import {
    computeResidualNorm,
    hasNonFinite,
    isStrictlyDiagonallyDominant,
    parseMatrix,
    parseVector,
    reorderForNonZeroDiagonal,
} from "@/core/MatrixUtils";
import type {
    CalculationOutcome,
    IterativeLinearExtra,
    IterativeLinearStep,
    MethodParam,
    MethodStrategy,
} from "@/types";

const PALETTE = [
    "#d97706",
    "#2563eb",
    "#059669",
    "#7c3aed",
    "#dc2626",
    "#0891b2",
];

export class GaussSeidelStrategy implements MethodStrategy<
    Record<string, any>,
    IterativeLinearStep,
    IterativeLinearExtra
> {
    id = "gauss-seidel";
    name = "Metoda Gaussa-Seidla";
    description =
        "Iteracyjna metoda rozwiązywania układów równań liniowych Ax = b, wykorzystująca natychmiastowo zaktualizowane wartości zmiennych w bieżącym kroku.";

    getRequiredParams(): MethodParam[] {
        return [
            {
                name: "matrixA",
                label: "Macierz A (n x n)",
                type: "matrix",
                defaultValue: [
                    [4, -1, 1],
                    [-1, 4, -2],
                    [1, -2, 4],
                ],
            },
            {
                name: "vectorB",
                label: "Wektor wyrazów wolnych b (długość n)",
                type: "matrix",
                defaultValue: [1, 9, -7],
            },
            {
                name: "initialGuess",
                label: "Przybliżenie początkowe x0 (długość n)",
                type: "matrix",
                defaultValue: [0, 0, 0],
            },
            {
                name: "tolerance",
                label: "Tolerancja ε",
                type: "number",
                defaultValue: 0.0001,
            },
            {
                name: "maxIterations",
                label: "Maks. liczba iteracji",
                type: "number",
                defaultValue: 50,
            },
        ];
    }

    execute(
        params: Record<string, any>,
    ): CalculationOutcome<IterativeLinearStep, IterativeLinearExtra> {
        try {
            const A = parseMatrix(params.matrixA);
            const b = parseVector(params.vectorB);
            const n = A.length;

            if (n === 0 || b.length !== n || A.some((r) => r.length !== n)) {
                return {
                    error: "Błąd: Wymiary macierzy A i wektora b muszą być spójne (n x n oraz n).",
                };
            }

            if (hasNonFinite([...A.flat(), ...b])) {
                return {
                    error: "Błąd: Wszystkie pola macierzy A i wektora b muszą zawierać liczby.",
                };
            }

            const reordered = reorderForNonZeroDiagonal(A, b);
            if (!reordered) {
                return {
                    error: "Błąd: Macierz A zawiera zera na głównej przekątnej i nie można ich wyeliminować poprzez zmianę kolejności równań. Metoda Gaussa-Seidla wymaga niezerowych elementów diagonalnych.",
                };
            }
            const workA = reordered.matrix;
            const workB = reordered.vector;
            const rowOrder = reordered.rowOrder.map((idx) => idx + 1);

            let xPrev: number[];
            if (
                params.initialGuess !== undefined &&
                params.initialGuess !== null &&
                params.initialGuess !== ""
            ) {
                xPrev = parseVector(params.initialGuess);
                if (xPrev.length !== n) {
                    return {
                        error: "Błąd: Wektor przybliżenia początkowego x0 musi mieć długość odpowiadającą wymiarowi macierzy A (n).",
                    };
                }
                if (hasNonFinite(xPrev)) {
                    return {
                        error: "Błąd: Wszystkie pola wektora przybliżenia początkowego muszą zawierać liczby.",
                    };
                }
            } else {
                xPrev = new Array(n).fill(0);
            }

            const tol =
                params.tolerance !== undefined && params.tolerance !== ""
                    ? Number(params.tolerance)
                    : 0.0001;
            if (isNaN(tol) || tol <= 0) {
                return {
                    error: "Błąd: Tolerancja ε musi być liczbą dodatnią.",
                };
            }

            const maxIter =
                params.maxIterations !== undefined &&
                params.maxIterations !== ""
                    ? Number(params.maxIterations)
                    : 50;
            if (isNaN(maxIter) || maxIter <= 0) {
                return {
                    error: "Błąd: Maksymalna liczba iteracji musi być większa od zera.",
                };
            }

            const isDiagonallyDominant = isStrictlyDiagonallyDominant(workA);
            const iterations: IterativeLinearStep[] = [];
            let converged = false;
            let lastDiff = 0;

            for (let k = 1; k <= maxIter; k++) {
                const xNext = [...xPrev];
                for (let i = 0; i < n; i++) {
                    let sum = 0;
                    for (let j = 0; j < n; j++) {
                        if (j !== i) {
                            sum += workA[i]![j]! * xNext[j]!;
                        }
                    }
                    xNext[i] = (workB[i]! - sum) / workA[i]![i]!;
                }

                if (
                    hasNonFinite(xNext) ||
                    xNext.some((v) => Math.abs(v) > 1e12)
                ) {
                    return {
                        error: "Błąd: Metoda jest rozbieżna dla zadanego układu równań (wartości dążą do nieskończoności).",
                    };
                }

                let diff = 0;
                for (let i = 0; i < n; i++) {
                    const d = Math.abs(xNext[i]! - xPrev[i]!);
                    if (d > diff) {
                        diff = d;
                    }
                }
                lastDiff = diff;

                const resNorm = computeResidualNorm(workA, workB, xNext);
                iterations.push({
                    iteration: k,
                    values: xNext.map((v) => Number(v.toFixed(6))),
                    diff: Number(diff.toFixed(6)),
                    residualNorm: Number(resNorm.toFixed(6)),
                });

                xPrev = xNext;

                if (diff < tol) {
                    converged = true;
                    break;
                }
            }

            return {
                value: xPrev.map((v) => Number(v.toFixed(4))),
                errorEstimate: Number(lastDiff.toFixed(6)),
                converged,
                totalIterations: iterations.length,
                isDiagonallyDominant,
                rowsReordered: reordered.reordered,
                ...(reordered.reordered
                    ? {
                          rowOrder,
                          message: `Zmieniono kolejność równań (nowa kolejność wierszy: ${rowOrder.join(", ")}), aby wyeliminować zera na głównej przekątnej bez wpływu na rozwiązanie.`,
                      }
                    : {}),
                iterations,
                chartData: {
                    data: {
                        labels: iterations.map((it) => `k=${it.iteration}`),
                        datasets: Array.from({ length: n }, (_, i) => ({
                            label: `x${i + 1}`,
                            data: iterations.map((it) => it.values[i]!),
                            borderColor: PALETTE[i % PALETTE.length],
                            backgroundColor: "transparent",
                            tension: 0.1,
                        })),
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                            legend: {
                                position: "top",
                            },
                        },
                    },
                },
            };
        } catch (e) {
            return { error: "Nieprawidłowy format danych wejściowych." };
        }
    }
}
