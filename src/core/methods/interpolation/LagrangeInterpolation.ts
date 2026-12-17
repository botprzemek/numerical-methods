import type {
    CalculationOutcome,
    LagrangeInterpolationExtra,
    MethodStrategy,
} from "@/types";

export class LagrangeInterpolationStrategy implements MethodStrategy<
    Record<string, any>,
    Record<string, unknown>,
    LagrangeInterpolationExtra
> {
    id = "lagrange-interpolation";
    name = "Interpolacja Lagrange'a";
    description =
        "Wyznaczanie wielomianu interpolacyjnego przechodzącego przez podane punkty węzłowe.";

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

    execute(
        params: Record<string, any>,
    ): CalculationOutcome<Record<string, unknown>, LagrangeInterpolationExtra> {
        const rawPoints = params.points || [];
        if (!Array.isArray(rawPoints) || rawPoints.length < 2) {
            return { error: "Wymagane są co najmniej 2 punkty" };
        }

        const points = rawPoints.map((p) => ({
            x: Number(p.x) || 0,
            y: Number(p.y) || 0,
        }));

        const n = points.length;

        const iterations = points.map((p, i) => {
            const terms: string[] = [];
            let denom = 1;

            for (let j = 0; j < n; j++) {
                if (i !== j) {
                    const diff = p.x - points[j].x;
                    denom *= diff;
                    terms.push(`(x - ${points[j].x})`);
                }
            }

            const termStr = terms.join("");
            const basePoly = denom !== 1 ? `[${termStr}] / ${denom}` : termStr;

            return {
                step: i,
                x: p.x,
                y: p.y,
                basePoly: basePoly,
            };
        });

        const xMin = Math.min(...points.map((p) => p.x)) - 1;
        const xMax = Math.max(...points.map((p) => p.x)) + 1;
        const stepCount = 50;
        const dx = (xMax - xMin) / stepCount;

        const chartLabels: string[] = [];
        const chartValues: (number | null)[] = [];

        for (let i = 0; i <= stepCount; i++) {
            const x = xMin + i * dx;
            let y = 0;

            for (let j = 0; j < n; j++) {
                let l_j = 1;
                for (let k = 0; k < n; k++) {
                    if (j !== k) {
                        l_j *= (x - points[k].x) / (points[j].x - points[k].x);
                    }
                }
                y += points[j].y * l_j;
            }

            chartLabels.push(x.toFixed(2));
            chartValues.push(Number(y.toFixed(4)));
        }

        return {
            value: "Obliczono pomyślnie",
            polynomial: `L_${n - 1}(x) dla ${n} punktów`,
            iterations: iterations,
            chartData: {
                data: {
                    labels: chartLabels,
                    datasets: [
                        {
                            label: "Wielomian L(x)",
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
