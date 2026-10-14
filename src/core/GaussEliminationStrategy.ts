import type { MethodStrategy, CalculationResult } from "@/types";

export class GaussEliminationStrategy implements MethodStrategy {
    id = "gauss-elimination";
    name = "Eliminacja Gaussa";
    description =
        "Rozwiązywanie układów równań liniowych Ax = b metodą eliminacji Gaussa w przód i postępowania wstecz.";

    getRequiredParams() {
        return [
            {
                name: "matrixA",
                label: "Macierz współczynników A (rozdzielana przecinkami, wiersze w nowych liniach)",
                type: "matrix" as const,
                defaultValue: "2, 1, -1\n-3, -1, 2\n-2, 1, 2",
            },
            {
                name: "vectorB",
                label: "Wektor wyrazów wolnych b (rozdzielany przecinkami)",
                type: "matrix" as const,
                defaultValue: "8, -11, -3",
            },
        ];
    }

    execute(params: Record<string, any>): CalculationResult {
        try {
            const A = this.parseMatrix(params.matrixA);
            const b = this.parseVector(params.vectorB);
            const n = A.length;

            if (
                n === 0 ||
                b.length !== n ||
                A.some((r) => r.length !== n || r.some((v) => isNaN(v))) ||
                b.some((v) => isNaN(v))
            ) {
                return {
                    value: "Błąd: Wymiary macierzy A i wektora b muszą być spójne i zawierać poprawne liczby.",
                };
            }

            const M = A.map((row) => [...row]);
            const vecB = [...b];
            const steps: any[] = [];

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
                    step: k + 1,
                    desc: `Eliminacja dla kolumny ${k + 1}`,
                    matrixState: M.map((row) => [...row]),
                    vectorState: [...vecB],
                });
            }

            const x = new Array(n).fill(0);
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
            }

            return {
                value: x.map((val) => Number(val.toFixed(4))),
                iterations: steps,
            };
        } catch (e) {
            return { value: "Nieprawidłowy format danych wejściowych." };
        }
    }

    private parseMatrix(input: any): number[][] {
        if (typeof input !== "string" || !input.trim()) {
            throw new Error("Invalid input");
        }
        const rows = input
            .trim()
            .split("\n")
            .filter((line) => line.trim().length > 0)
            .map((line) =>
                line
                    .split(",")
                    .map((v) => v.trim())
                    .filter((v) => v !== "")
                    .map((v) => Number(v)),
            );

        if (rows.length === 0) {
            throw new Error("Invalid input");
        }

        return rows;
    }

    private parseVector(input: any): number[] {
        if (typeof input !== "string" || !input.trim()) {
            throw new Error("Invalid input");
        }
        return input
            .split(",")
            .map((v) => v.trim())
            .filter((v) => v !== "")
            .map((v) => Number(v));
    }
}
