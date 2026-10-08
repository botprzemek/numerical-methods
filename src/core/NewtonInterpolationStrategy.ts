import type { MethodStrategy, CalculationResult } from "@/types";

export class NewtonInterpolationStrategy implements MethodStrategy {
    id = "newton-interpolation";
    name = "Interpolacja Newtona";
    description =
        "Wyznaczanie wielomianu interpolacyjnego z wykorzystaniem ilorazów różnicowych.";

    getRequiredParams() {
        return [
            {
                name: "points",
                label: "Punkty węzłowe",
                type: "data-points" as const,
                defaultValue: [
                    { x: -1, y: 1 },
                    { x: 0, y: 0 },
                    { x: 1, y: 1 },
                    { x: 2, y: 4 },
                ],
            },
        ];
    }

    execute(params: Record<string, any>): CalculationResult {
        const rawPoints = params.points || [];
        if (!Array.isArray(rawPoints) || rawPoints.length < 2) {
            return { value: "Wymagane są co najmniej 2 punkty" };
        }

        const points = rawPoints.map((p) => ({
            x: Number(p.x) || 0,
            y: Number(p.y) || 0,
        }));

        const n = points.length;

        // Budowanie tabeli ilorazów różnicowych
        // ddTable[i][j] przechowywać będzie j-ty iloraz różnicowy dla i-tego punktu
        const ddTable: number[][] = Array.from({ length: n }, () =>
            Array(n).fill(0),
        );

        for (let i = 0; i < n; i++) {
            ddTable[i][0] = points[i].y;
        }

        for (let j = 1; j < n; j++) {
            for (let i = 0; i < n - j; i++) {
                const num = ddTable[i + 1][j - 1] - ddTable[i][j - 1];
                const den = points[i + j].x - points[i].x;
                ddTable[i][j] = den !== 0 ? num / den : 0;
            }
        }

        // Współczynniki wielomianu Newtona a_k = f[x_0, x_1, ..., x_k]
        const coefficients = ddTable[0];

        // Budowa ciągu tekstowego reprezentującego wielomian
        let polyTerms: string[] = [];
        for (let k = 0; k < n; k++) {
            const coef = coefficients[k];
            if (coef === 0 && k > 0) continue;

            let term = `${coef >= 0 && k > 0 ? "+ " : ""}${Number(coef.toFixed(4))}`;
            for (let m = 0; m < k; m++) {
                const xm = points[m].x;
                if (xm === 0) {
                    term += ` · x`;
                } else if (xm > 0) {
                    term += ` · (x - ${xm})`;
                } else {
                    term += ` · (x + ${Math.abs(xm)})`;
                }
            }
            polyTerms.push(term);
        }

        const polynomialStr = `N(x) = ${polyTerms.join(" ")}`;

        // Przygotowanie nagłówków i danych dla tabeli ilorazów
        const tableHeaders: string[] = [];
        for (let k = 1; k < n; k++) {
            tableHeaders.push(`Iloraz rz. ${k} stopnia`);
        }

        const iterations = points.map((p, i) => {
            const diffs: (number | string | null)[] = [];
            for (let j = 1; j < n; j++) {
                if (i < n - j) {
                    diffs.push(Number(ddTable[i][j].toFixed(4)));
                } else {
                    diffs.push(null);
                }
            }

            return {
                step: i,
                x: p.x,
                y: p.y,
                diffs: diffs,
            };
        });

        // Funkcja ewaluacji wielomianu Newtona w punkcie x (Horner dla postaci Newtona)
        const evaluateNewton = (xVal: number) => {
            let result = coefficients[n - 1];
            for (let k = n - 2; k >= 0; k--) {
                result = result * (xVal - points[k].x) + coefficients[k];
            }
            return result;
        };

        // Wyznaczanie danych do wykresu
        const xMin = Math.min(...points.map((p) => p.x)) - 1;
        const xMax = Math.max(...points.map((p) => p.x)) + 1;
        const stepCount = 50;
        const dx = (xMax - xMin) / stepCount;

        const chartLabels: string[] = [];
        const chartValues: number[] = [];

        for (let i = 0; i <= stepCount; i++) {
            const x = xMin + i * dx;
            const y = evaluateNewton(x);
            chartLabels.push(x.toFixed(2));
            chartValues.push(Number(y.toFixed(4)));
        }

        return {
            value: "Obliczono pomyślnie",
            polynomial: polynomialStr,
            tableHeaders: tableHeaders,
            iterations: iterations,
            chartData: {
                data: {
                    labels: chartLabels,
                    datasets: [
                        {
                            label: "Wielomian Newtona N(x)",
                            data: chartValues,
                            borderColor: "rgba(217, 119, 6, 1)",
                            backgroundColor: "rgba(217, 119, 6, 0.1)",
                            tension: 0.3,
                            pointRadius: 0,
                            fill: true,
                        },
                        {
                            label: "Węzły interpolacji",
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
                    plugins: {
                        legend: { position: "top" as const },
                    },
                    scales: {
                        y: { beginAtZero: false },
                    },
                },
            },
        };
    }
}
