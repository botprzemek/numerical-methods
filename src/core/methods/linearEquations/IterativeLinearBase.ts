import {
    computeResidualNorm,
    hasNonFinite,
    isStrictlyDiagonallyDominant,
    parseVector,
    reorderForNonZeroDiagonal,
    validateLinearSystem,
} from "@/core/MatrixUtils";
import type {
    CalculationOutcome,
    IterativeLinearExtra,
    IterativeLinearParams,
    IterativeLinearStep,
    MethodParam,
} from "@/types";

const PALETTE = [
    "#d97706",
    "#2563eb",
    "#059669",
    "#7c3aed",
    "#dc2626",
    "#0891b2",
];

export function getIterativeLinearParams(includeOmega = false): MethodParam[] {
    const params: MethodParam[] = [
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
    ];

    if (includeOmega) {
        params.push({
            name: "omega",
            label: "Współczynnik relaksacji ω",
            type: "number",
            defaultValue: 1.25,
        });
    }

    params.push(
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
    );

    return params;
}

export function runIterativeLinearSolver(
    params: IterativeLinearParams,
    options: {
        methodName: string;
        omega?: number;
        stepFn: (
            workA: number[][],
            workB: number[],
            xPrev: number[],
        ) => number[];
    },
): CalculationOutcome<IterativeLinearStep, IterativeLinearExtra> {
    try {
        const validated = validateLinearSystem(params.matrixA, params.vectorB);
        if ("error" in validated) {
            return { error: validated.error };
        }
        const { A, b, n } = validated;

        const reordered = reorderForNonZeroDiagonal(A, b);
        if (!reordered) {
            return {
                error: `Błąd: Macierz A zawiera zera na głównej przekątnej i nie można ich wyeliminować poprzez zmianę kolejności równań. ${options.methodName} wymaga niezerowych elementów diagonalnych.`,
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
            params.maxIterations !== undefined && params.maxIterations !== ""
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
        let rawPrevX = [...xPrev];

        for (let k = 1; k <= maxIter; k++) {
            const xNext = options.stepFn(workA, workB, xPrev);

            if (hasNonFinite(xNext) || xNext.some((v) => Math.abs(v) > 1e12)) {
                return {
                    error: "Błąd: Metoda jest rozbieżna dla zadanego układu równań (wartości dążą do nieskończoności).",
                };
            }

            const diff = Math.max(
                0,
                ...xNext.map((val, i) => Math.abs(val - xPrev[i]!)),
            );
            lastDiff = diff;

            const resNorm = computeResidualNorm(workA, workB, xNext);
            iterations.push({
                iteration: k,
                values: xNext.map((v) => Number(v.toFixed(6))),
                diff: Number(diff.toFixed(6)),
                residualNorm: Number(resNorm.toFixed(6)),
            });

            rawPrevX = xPrev;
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
            ...(options.omega !== undefined ? { omega: options.omega } : {}),
            rowsReordered: reordered.reordered,
            ...(reordered.reordered
                ? {
                      rowOrder,
                      message: `Zmieniono kolejność równań (nowa kolejność wierszy: ${rowOrder.join(", ")}), aby wyeliminować zera na głównej przekątnej bez wpływu na rozwiązanie.`,
                  }
                : {}),
            workA,
            workB,
            rawLastX: [...xPrev],
            rawPrevX,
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
    } catch {
        return { error: "Nieprawidłowy format danych wejściowych." };
    }
}

export function createPlaceholder(n: number, kCount: number) {
    const zeroVec = new Array<number>(n).fill(0);
    const dummyIterations = Array.from({ length: kCount }, (_, idx) => ({
        iteration: idx + 1,
        values: zeroVec,
        diff: 0,
        residualNorm: 0,
    }));
    return {
        value: zeroVec,
        errorEstimate: 0,
        converged: true,
        totalIterations: kCount,
        isDiagonallyDominant: true,
        rowsReordered: false,
        iterations: dummyIterations,
        chartData: {
            data: {
                labels: dummyIterations.map((it) => `k=${it.iteration}`),
                datasets: Array.from({ length: n }, (_, i) => ({
                    label: `x${i + 1}`,
                    data: dummyIterations.map(() => 0),
                })),
            },
        },
    };
}
