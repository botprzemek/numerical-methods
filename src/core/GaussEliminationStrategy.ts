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

            if (n === 0 || b.length !== n || A.some((r) => r.length !== n)) {
                return {
                    value: "Błąd: Wymiary macierzy A i wektora b muszą być spójne (n x n oraz n).",
                };
            }

            // Kopia głęboka macierzy i wektora
            const M = A.map((row) => [...row]);
            const vecB = [...b];
            const steps: any[] = [];

            // 1. Postępowanie w przód (Eliminacja)
            for (let k = 0; k < n - 1; k++) {
                // Wybór elementu głównego (pivoting)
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

                // Zamiana wierszy
                if (maxRow !== k) {
                    [M[k], M[maxRow]] = [M[maxRow], M[k]];
                    [vecB[k], vecB[maxRow]] = [vecB[maxRow], vecB[k]];
                }

                // Zerowanie poniżej przekątnej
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
                    matrixState: JSON.parse(JSON.stringify(M)),
                    vectorState: [...vecB],
                });
            }

            // 2. Postępowanie wstecz (Substytucja)
            const x = new Array(n).fill(0);
            for (let i = n - 1; i >= 0; i--) {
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

    private parseMatrix(str: string): number[][] {
        return str
            .trim()
            .split("\n")
            .map((line) => line.split(",").map((v) => parseFloat(v.trim())));
    }

    private parseVector(str: string): number[] {
        return str.split(",").map((v) => parseFloat(v.trim()));
    }
}
