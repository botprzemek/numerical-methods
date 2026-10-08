import type { MethodStrategy, CalculationResult } from "@/types";

export class PolynomialApproximationStrategy implements MethodStrategy {
    id = "polynomial-approximation";
    name = "Aproksymacja wielomianowa";
    description =
        "Aproksymacja średniokwadratowa wielomianem wybranego stopnia m.";

    getRequiredParams() {
        return [
            {
                name: "degree",
                label: "Stopień wielomianu (m)",
                type: "number" as const,
                defaultValue: 2,
            },
            {
                name: "points",
                label: "Punkty pomiarowe",
                type: "data-points" as const,
                defaultValue: [
                    { x: -2, y: 3.8 },
                    { x: -1, y: 1.1 },
                    { x: 0, y: 0.2 },
                    { x: 1, y: 0.9 },
                    { x: 2, y: 4.2 },
                ],
            },
        ];
    }

    execute(params: Record<string, any>): CalculationResult {
        const rawPoints = params.points || [];
        const degree = Math.max(1, Number(params.degree) || 1);

        if (!Array.isArray(rawPoints) || rawPoints.length <= degree) {
            return {
                value: `Liczba punktów (${rawPoints.length}) musi być większa niż stopień wielomianu (${degree})`,
            };
        }

        const points = rawPoints.map((p) => ({
            x: Number(p.x) || 0,
            y: Number(p.y) || 0,
        }));

        const m = degree;
        const n = points.length;

        // Macierz ukłądu równań A (dim: (m+1) x (m+1)) oraz wektor B (dim: m+1)
        const A: number[][] = Array.from({ length: m + 1 }, () =>
            Array(m + 1).fill(0),
        );
        const B: number[] = Array(m + 1).fill(0);

        for (let i = 0; i <= m; i++) {
            for (let j = 0; j <= m; j++) {
                let sumX = 0;
                points.forEach((p) => {
                    sumX += Math.pow(p.x, i + j);
                });
                A[i][j] = sumX;
            }

            let sumXY = 0;
            points.forEach((p) => {
                sumXY += p.y * Math.pow(p.x, i);
            });
            B[i] = sumXY;
        }

        // Rozwiązanie układu równań metodą Gaussa
        const coefs = this.solveGauss(A, B);
        if (!coefs) {
            return {
                value: "Błąd podczas rozwiązywania układu równań normalnych.",
            };
        }

        // Budowa ciągu tekstowego wielomianu
        const terms: string[] = [];
        coefs.forEach((c, k) => {
            if (Math.abs(c) < 1e-6) return;
            const formattedC = Number(c.toFixed(4));
            if (k === 0) {
                terms.push(`${formattedC}`);
            } else if (k === 1) {
                terms.push(
                    `${formattedC >= 0 && terms.length > 0 ? "+ " : ""}${formattedC} · x`,
                );
            } else {
                terms.push(
                    `${formattedC >= 0 && terms.length > 0 ? "+ " : ""}${formattedC} · x^${k}`,
                );
            }
        });

        const polynomialStr = `W_${m}(x) = ${terms.join(" ")}`;

        // Tabela iteracji dla współczynników
        const iterations = coefs.map((c, k) => ({
            k: k,
            term: k === 0 ? "1 (stała)" : `x^${k}`,
            coef: Number(c.toFixed(6)),
        }));

        // Ewaluacja wielomianu dla wartości x
        const evalPoly = (xVal: number) => {
            return coefs.reduce((sum, c, k) => sum + c * Math.pow(xVal, k), 0);
        };

        // Generowanie punktów wykresu
        const xMin = Math.min(...points.map((p) => p.x)) - 1;
        const xMax = Math.max(...points.map((p) => p.x)) + 1;
        const stepCount = 50;
        const dx = (xMax - xMin) / stepCount;

        const chartLabels: string[] = [];
        const chartValues: number[] = [];

        for (let i = 0; i <= stepCount; i++) {
            const x = xMin + i * dx;
            chartLabels.push(x.toFixed(2));
            chartValues.push(Number(evalPoly(x).toFixed(4)));
        }

        return {
            value: "Obliczono pomyślnie",
            polynomial: polynomialStr,
            iterations: iterations,
            chartData: {
                data: {
                    labels: chartLabels,
                    datasets: [
                        {
                            label: `Wielomian aproksymacyjny st. ${m}`,
                            data: chartValues,
                            borderColor: "rgba(217, 119, 6, 1)",
                            backgroundColor: "rgba(217, 119, 6, 0.1)",
                            tension: 0.3,
                            pointRadius: 0,
                            fill: true,
                        },
                        {
                            label: "Punkty pomiarowe",
                            data: chartLabels.map((lx) => {
                                const found = points.find(
                                    (p) => Math.abs(p.x - Number(lx)) < dx / 2,
                                );
                                return found ? found.y : null;
                            }),
                            borderColor: "rgba(194, 65, 12, 1)",
                            backgroundColor: "rgba(194, 65, 12, 1)",
                            pointRadius: 6,
                            showLine: false,
                        },
                    ],
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { position: "top" as const } },
                    scales: { y: { beginAtZero: false } },
                },
            },
        };
    }

    private solveGauss(A: number[][], B: number[]): number[] | null {
        const n = B.length;
        const M = A.map((row, i) => [...row, B[i]]);

        for (let i = 0; i < n; i++) {
            let maxRow = i;
            for (let k = i + 1; k < n; k++) {
                if (Math.abs(M[k][i]) > Math.abs(M[maxRow][i])) {
                    maxRow = k;
                }
            }
            [M[i], M[maxRow]] = [M[maxRow], M[i]];

            if (Math.abs(M[i][i]) < 1e-12) return null;

            for (let k = i + 1; k < n; k++) {
                const c = -M[k][i] / M[i][i];
                for (let j = i; j <= n; j++) {
                    if (i === j) {
                        M[k][j] = 0;
                    } else {
                        M[k][j] += c * M[i][j];
                    }
                }
            }
        }

        const x = Array(n).fill(0);
        for (let i = n - 1; i >= 0; i--) {
            x[i] = M[i][n] / M[i][i];
            for (let k = i - 1; k >= 0; k--) {
                M[k][n] -= M[k][i] * x[i];
            }
        }
        return x;
    }
}
