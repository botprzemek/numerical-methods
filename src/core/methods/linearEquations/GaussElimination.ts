import { findPivotRow, validateLinearSystem } from "@/core/MatrixUtils";
import type {
    BackSubstitutionStep,
    CalculationOutcome,
    GaussEliminationStep,
    MethodStrategy,
} from "@/types";

export class GaussEliminationStrategy implements MethodStrategy<
    Record<string, unknown>,
    GaussEliminationStep
> {
    id = "gauss-elimination";
    name = "Eliminacja Gaussa";
    description =
        "Rozwiązywanie układów równań liniowych Ax = b metodą eliminacji Gaussa w przód i postępowania wstecz.";

    getRequiredParams() {
        return [
            {
                name: "matrixA",
                label: "Macierz A (n x n)",
                type: "matrix" as const,
                defaultValue: [
                    [2, 1, -1],
                    [-3, -1, 2],
                    [-2, 1, 2],
                ],
            },
            {
                name: "vectorB",
                label: "Wektor wyrazów wolnych b (długość n)",
                type: "matrix" as const,
                defaultValue: [8, -11, -3],
            },
        ];
    }

    execute(
        params: Record<string, any>,
    ): CalculationOutcome<GaussEliminationStep> {
        const validated = validateLinearSystem(params.matrixA, params.vectorB);
        if ("error" in validated) {
            return { error: validated.error };
        }
        const { A, b, n } = validated;

        try {
            const M = A.map((row) => [...row]);
            const vecB = [...b];
            const steps: GaussEliminationStep[] = [];

            for (let k = 0; k < n - 1; k++) {
                const maxRow = findPivotRow(M, k);

                if (Math.abs(M[maxRow]![k]!) < 1e-12) {
                    return {
                        error: "Błąd: Macierz jest osobliwa lub prawie osobliwa (dzielenie przez 0).",
                    };
                }

                if (maxRow !== k) {
                    [M[k], M[maxRow]] = [M[maxRow]!, M[k]!];
                    [vecB[k], vecB[maxRow]] = [vecB[maxRow]!, vecB[k]!];
                }

                for (let i = k + 1; i < n; i++) {
                    const factor = M[i]![k]! / M[k]![k]!;
                    M[i]![k] = 0;
                    for (let j = k + 1; j < n; j++) {
                        M[i]![j]! -= factor * M[k]![j]!;
                    }
                    vecB[i]! -= factor * vecB[k]!;
                }

                steps.push({
                    type: "elimination",
                    step: k + 1,
                    desc: `Eliminacja dla kolumny ${k + 1}`,
                    matrixState: JSON.parse(JSON.stringify(M)),
                    vectorState: [...vecB],
                });
            }

            const x = new Array(n).fill(0);
            const backSubSteps: BackSubstitutionStep[] = [];

            for (let i = n - 1; i >= 0; i--) {
                if (Math.abs(M[i]![i]!) < 1e-12) {
                    return {
                        error: "Błąd: Macierz jest osobliwa lub prawie osobliwa (dzielenie przez 0).",
                    };
                }

                const sum = M[i]!
                    .slice(i + 1)
                    .reduce(
                        (acc, val, offset) => acc + val * x[i + 1 + offset]!,
                        0,
                    );
                x[i] = (vecB[i]! - sum) / M[i]![i]!;

                const bStr = vecB[i]!.toFixed(2);
                const diagStr = M[i]![i]!.toFixed(2);
                const sumRounded = Number(sum.toFixed(2));

                let expression: string;
                if (sumRounded === 0) {
                    expression = `${bStr} / ${diagStr}`;
                } else if (sumRounded < 0) {
                    expression = `(${bStr} + ${Math.abs(sum).toFixed(2)}) / ${diagStr}`;
                } else {
                    expression = `(${bStr} - ${sum.toFixed(2)}) / ${diagStr}`;
                }

                backSubSteps.unshift({
                    varName: `x${i + 1}`,
                    expression,
                    val: Number(x[i]!.toFixed(4)),
                });
            }

            steps.push({
                type: "back-substitution",
                step: n,
                desc: "Postępowanie wstecz (rozwiązanie układu trójkątnego)",
                backSubSteps,
            });

            return {
                value: x.map((val) => Number(val.toFixed(4))),
                iterations: steps,
            };
        } catch {
            return { error: "Nieprawidłowy format danych wejściowych." };
        }
    }
}

export function createPlaceholder(n: number) {
    const zeroMatrix = Array.from({ length: n }, () =>
        new Array<number>(n).fill(0),
    );
    const zeroVec = new Array<number>(n).fill(0);
    const elimSteps = Array.from({ length: Math.max(0, n - 1) }, (_, k) => ({
        type: "elimination" as const,
        step: k + 1,
        desc: `Eliminacja dla kolumny ${k + 1}`,
        matrixState: zeroMatrix,
        vectorState: zeroVec,
    }));
    const backStep = {
        type: "back-substitution" as const,
        step: n,
        desc: "Postępowanie wstecz (rozwiązanie układu trójkątnego)",
        backSubSteps: Array.from({ length: n }, (_, i) => ({
            varName: `x${i + 1}`,
            expression: "(0.00 - 0.00) / 1.00",
            val: 0,
        })),
    };
    return {
        value: zeroVec,
        iterations: [...elimSteps, backStep],
    };
}
