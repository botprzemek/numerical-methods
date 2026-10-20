import type {
    CalculationResult,
    LUDecompositionIteration,
    LUSolveResult,
    MethodStrategy,
} from "@/types";

export class LUDecompositionStrategy implements MethodStrategy<
    Record<string, any>,
    LUDecompositionIteration
> {
    id = "lu-decomposition";
    name = "Rozkład LU";
    description =
        "Rozkład macierzy A na macierz dolną L i górną U (A = L * U), a następnie rozwiązanie układów Ly = b oraz Ux = y dla jednego lub wielu wektorów wyrazów wolnych b.";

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

    execute(params: Record<string, any>): CalculationResult<LUDecompositionIteration> {
        try {
            const A = this.parseMatrix(params.matrixA);
            const rawVectors = params.vectorsB ?? params.vectorB;
            const vectorsB = this.parseMultipleVectors(rawVectors);
            const n = A.length;

            if (n === 0 || A.some((r) => r.length !== n)) {
                return {
                    value: "Błąd: Macierz A musi być kwadratowa n x n.",
                };
            }

            if (vectorsB.length === 0 || vectorsB.some((v) => v.length !== n)) {
                return {
                    value: "Błąd: Każdy wektor b musi mieć długość odpowiadającą wymiarowi macierzy A (n).",
                };
            }

            const L: number[][] = Array.from({ length: n }, (_, i) =>
                Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
            );
            const U = Array.from({ length: n }, () => new Array(n).fill(0));

            for (let i = 0; i < n; i++) {
                for (let k = i; k < n; k++) {
                    let sum = 0;
                    for (let j = 0; j < i; j++) {
                        sum += L[i][j] * U[j][k];
                    }
                    U[i][k] = A[i][k] - sum;
                }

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

            const solutions: LUSolveResult[] = [];

            for (const b of vectorsB) {
                const y = new Array(n).fill(0);
                for (let i = 0; i < n; i++) {
                    let sum = 0;
                    for (let j = 0; j < i; j++) {
                        sum += L[i][j] * y[j];
                    }
                    y[i] = b[i] - sum;
                }

                const x = new Array(n).fill(0);
                for (let i = n - 1; i >= 0; i--) {
                    let sum = 0;
                    for (let j = i + 1; j < n; j++) {
                        sum += U[i][j] * x[j];
                    }
                    x[i] = (y[i] - sum) / U[i][i];
                }

                solutions.push({
                    b: b.map((v) => Number(v.toFixed(4))),
                    y: y.map((v) => Number(v.toFixed(4))),
                    x: x.map((v) => Number(v.toFixed(4))),
                });
            }

            return {
                value: solutions.map((s) => s.x),
                iterations: [
                    {
                        L: L.map((row) => row.map((v) => Number(v.toFixed(4)))),
                        U: U.map((row) => row.map((v) => Number(v.toFixed(4)))),
                        solutions,
                    },
                ],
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

    private parseMultipleVectors(input: any): number[][] {
        if (Array.isArray(input)) {
            if (input.length === 0) return [];
            if (Array.isArray(input[0])) {
                return input.map((row: any) => row.map((v: any) => Number(v) || 0));
            }
            return [input.map((v: any) => Number(v) || 0)];
        }
        if (typeof input === "string") {
            return input
                .trim()
                .split("\n")
                .filter((line) => line.trim().length > 0)
                .map((line) => line.split(",").map((v) => parseFloat(v.trim())));
        }
        throw new Error("Invalid input");
    }
}