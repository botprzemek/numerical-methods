import type {
    CalculationOutcome,
    LinearLeastSquaresExtra,
    MethodStrategy,
} from "@/types";

export class LinearLeastSquaresStrategy implements MethodStrategy<
    Record<string, any>,
    Record<string, unknown>,
    LinearLeastSquaresExtra
> {
    id = "linear-least-squares";
    name = "Aproksymacja liniowa (MNK)";
    description =
        "Wyznaczanie prostej f(x) = a*x + b minimalizującej sumę kwadratów odchyleń.";

    getRequiredParams() {
        return [
            {
                name: "points",
                label: "Punkty pomiarowe",
                type: "data-points" as const,
                defaultValue: [
                    { x: 1, y: 2.1 },
                    { x: 2, y: 2.9 },
                    { x: 3, y: 3.8 },
                    { x: 4, y: 5.1 },
                    { x: 5, y: 5.8 },
                ],
            },
        ];
    }

    execute(params: Record<string, any>): CalculationOutcome<
        Record<string, unknown>,
        LinearLeastSquaresExtra
    > {
        const rawPoints = params.points || [];
        if (!Array.isArray(rawPoints) || rawPoints.length < 2) {
            return { error: "Wymagane są co najmniej 2 punkty" };
        }

        const points = rawPoints.map((p) => ({
            x: Number(p.x) || 0,
            y: Number(p.y) || 0,
        }));

        const n = points.length;
        let sumX = 0,
            sumY = 0,
            sumXY = 0,
            sumX2 = 0,
            sumY2 = 0;

        points.forEach((p) => {
            sumX += p.x;
            sumY += p.y;
            sumXY += p.x * p.y;
            sumX2 += p.x * p.x;
            sumY2 += p.y * p.y;
        });

        const denom = n * sumX2 - sumX * sumX;
        if (denom === 0) {
            return {
                error: "Błąd: Brak możliwości wyznaczenia prostej (pionowy układ punktów)",
            };
        }

        const a = (n * sumXY - sumX * sumY) / denom;
        const b = (sumY - a * sumX) / n;

        const yMean = sumY / n;
        let ssTot = 0,
            ssRes = 0;

        const iterations = points.map((p, i) => {
            const yApprox = a * p.x + b;
            const res = p.y - yApprox;

            ssTot += Math.pow(p.y - yMean, 2);
            ssRes += Math.pow(res, 2);

            return {
                step: i + 1,
                x: p.x,
                y: p.y,
                x2: Number((p.x * p.x).toFixed(4)),
                xy: Number((p.x * p.y).toFixed(4)),
                yApprox: Number(yApprox.toFixed(4)),
                residual: Number(res.toFixed(4)),
            };
        });

        const r2 = ssTot !== 0 ? 1 - ssRes / ssTot : 1;
        const eqStr = `y = ${Number(a.toFixed(4))}x ${b >= 0 ? "+ " + Number(b.toFixed(4)) : "- " + Number(Math.abs(b).toFixed(4))}`;

        const xMin = Math.min(...points.map((p) => p.x)) - 1;
        const xMax = Math.max(...points.map((p) => p.x)) + 1;
        const stepCount = 50;
        const dx = (xMax - xMin) / stepCount;

        const chartLabels: string[] = [];
        const chartValues: number[] = [];

        for (let i = 0; i <= stepCount; i++) {
            const x = xMin + i * dx;
            chartLabels.push(x.toFixed(2));
            chartValues.push(Number((a * x + b).toFixed(4)));
        }

        return {
            value: "Obliczono pomyślnie",
            equation: eqStr,
            rSquared: `${(r2 * 100).toFixed(2)}% (R² = ${r2.toFixed(4)})`,
            iterations: iterations,
            chartData: {
                data: {
                    labels: chartLabels,
                    datasets: [
                        {
                            label: "Prosta MNK f(x)",
                            data: chartValues,
                            borderColor: "rgba(217, 119, 6, 1)",
                            backgroundColor: "transparent",
                            tension: 0,
                            pointRadius: 0,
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
}
