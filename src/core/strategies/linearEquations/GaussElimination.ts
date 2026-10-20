import type {
    BackSubstitutionStep,
    CalculationResult,
    GaussEliminationStep,
    MethodStrategy,
} from "@/types";

export class GaussEliminationStrategy implements MethodStrategy<
    Record<string, any>,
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

    execute(params: Record<string, any>): CalculationResult<GaussEliminationStep> {
        try {
            const A = this.parseMatrix(params.matrixA);
            const b = this.parseVector(params.vectorB);
            const n = A.length;

            if (n === 0 || b.length !== n || A.some((r) => r.length !== n)) {
                return {
                    value: "Błąd: Wymiary macierzy A i wektora b muszą być spójne (n x n oraz n).",
                };
            }

            const M = A.map((row) => [...row]);
            const vecB = [...b];
            const steps: GaussEliminationStep[] = [];

            for (let k = 0; k < n - 1; k++) {
                let maxRow = k;
                for (let i = k + 1; i < n; i++) {
                    if (Math.abs(M[i][k]) > Math.abs(M[maxRow][k])) {
                        maxRow = i;
                    }
                }

                if (Math.abs(M[maxRow][k]) < 1e-12) {
                    return {
                        value: "Błąd: Macierz jest osobliwa lub prawie osobliwa (dzielenie przez 0).",
                    };
                }

                if (maxRow !== k) {
                    [M[k], M[maxRow]] = [M[maxRow], M[k]];
                    [vecB[k], vecB[maxRow]] = [vecB[maxRow], vecB[k]];
                }

                for (let i = k + 1; i < n; i++) {
                    const factor = M[i][k] / M[k][k];
                    M[i][k] = 0;
                    for (let j = k + 1; j < n; j++) {
                        M[i][j] -= factor * M[k][j];
                    }
                    vecB[i] -= factor * vecB[k];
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
                if (Math.abs(M[i][i]) < 1e-12) {
                    return {
                        value: "Błąd: Macierz jest osobliwa lub prawie osobliwa (dzielenie przez 0).",
                    };
                }

                let sum = 0;
                for (let j = i + 1; j < n; j++) {
                    sum += M[i][j] * x[j];
                }
                x[i] = (vecB[i] - sum) / M[i][i];

                backSubSteps.unshift({
                    varName: `x${i + 1}`,
                    expression:
                        sum === 0
                            ? `${vecB[i].toFixed(2)} / ${M[i][i].toFixed(2)}`
                            : `(${vecB[i].toFixed(2)} - ${sum.toFixed(2)}) / ${M[i][i].toFixed(2)}`,
                    val: Number(x[i].toFixed(4)),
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
        } catch (e) {
            return { value: "Nieprawidłowy format danych wejściowych." };
        }
    }

    private parseMatrix(input: any): number[][] {
        if (Array.isArray(input)) {
            return input.map((row) =>
                Array.isArray(row)
                    ? row.map((v) => Number(v) || 0)
                    : String(row).split(",").map((v) => Number(v.trim()) || 0),
            );
        }
        if (typeof input === "string") {
            return input
                .trim()
                .split("\n")
                .map((line) => line.split(",").map((v) => parseFloat(v.trim())));
        }
        throw new Error("Invalid input");
    }

    private parseVector(input: any): number[] {
        if (Array.isArray(input)) {
            return input.map((v) => Number(v) || 0);
        }
        if (typeof input === "string") {
            return input.split(",").map((v) => parseFloat(v.trim()));
        }
        throw new Error("Invalid input");
    }
}