import type { MethodStrategy, CalculationResult } from "@/types";

export class LUDecompositionStrategy implements MethodStrategy {
    id = "lu-decomposition";
    name = "Rozkład LU";
    description =
        "Rozkład macierzy A na macierz dolną L i górną U (A = L * U), a następnie rozwiązanie układów Ly = b oraz Ux = y.";

    getRequiredParams() {
        return [
            {
                name: "matrixA",
                label: "Macierz A (wiersze w nowych liniach, elementy rozdzielone przecinkami)",
                type: "matrix" as const,
                defaultValue: "2, -1, 1\n3, 3, 9\n3, 3, 5",
            },
            {
                name: "vectorB",
                label: "Wektor b (rozdzielany przecinkami)",
                type: "matrix" as const,
                defaultValue: "1, 0, 4",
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
                    value: "Błąd: Macierz A musi być kwadratowa n x n, a wektor b mieć długość n.",
                };
            }

            const L = Array.from({ length: n }, (_, i) =>
                Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
            );
            const U = Array.from({ length: n }, () => new Array(n).fill(0));

            // Algorytm Doolittle'a rozkładu LU
            for (let i = 0; i < n; i++) {
                // Wyznaczanie macierzy U
                for (let k = i; k < n; k++) {
                    let sum = 0;
                    for (let j = 0; j < i; j++) {
                        sum += L[i][j] * U[j][k];
                    }
                    U[i][k] = A[i][k] - sum;
                }

                // Wyznaczanie macierzy L
                for (let k = i + 1; k < n; k++) {
                    let sum = 0;
                    for (let j = 0; j < i; j++) {
                        sum += L[k][j] * U[j][i];
                    }
                    if (Math.abs(U[i][i]) < 1e-12) {
                        return {
                            value: "Błąd: Wyznacznik podmacierzy jest równy 0 (wymagany wybór elementu głównego).",
                        };
                    }
                    L[k][i] = (A[k][i] - sum) / U[i][i];
                }
            }

            // 1. Rozwiązanie Ly = b (podstawianie w przód)
            const y = new Array(n).fill(0);
            for (let i = 0; i < n; i++) {
                let sum = 0;
                for (let j = 0; j < i; j++) {
                    sum += L[i][j] * y[j];
                }
                y[i] = b[i] - sum;
            }

            // 2. Rozwiązanie Ux = y (podstawianie wstecz)
            const x = new Array(n).fill(0);
            for (let i = n - 1; i >= 0; i--) {
                let sum = 0;
                for (let j = i + 1; j < n; j++) {
                    sum += U[i][j] * x[j];
                }
                x[i] = (y[i] - sum) / U[i][i];
            }

            return {
                value: x.map((val) => Number(val.toFixed(4))),
                iterations: [
                    {
                        L: L.map((row) => row.map((v) => Number(v.toFixed(4)))),
                        U: U.map((row) => row.map((v) => Number(v.toFixed(4)))),
                        y: y.map((v) => Number(v.toFixed(4))),
                        x: x.map((v) => Number(v.toFixed(4))),
                    },
                ],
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
