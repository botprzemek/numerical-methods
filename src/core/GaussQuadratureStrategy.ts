import type { MethodStrategy, CalculationResult } from "@/types";

export class GaussQuadratureStrategy implements MethodStrategy {
    id = "gauss-quadrature";
    name = "Kwadratury Gaussa-Legendre'a";
    description =
        "Całkowanie numeryczne na przedziale [a, b] z użyciem węzłów i wag Gaussa.";

    getRequiredParams() {
        return [
            {
                name: "funcStr",
                label: "Funkcja f(x)",
                type: "function" as const,
                defaultValue: "x^3 + 1",
            },
            {
                name: "a",
                label: "Dolna granica a",
                type: "number" as const,
                defaultValue: 0,
            },
            {
                name: "b",
                label: "Górna granica b",
                type: "number" as const,
                defaultValue: 2,
            },
            {
                name: "pointsCount",
                label: "Liczba punktów",
                type: "number" as const,
                defaultValue: 3,
            },
        ];
    }

    private evaluateFunc(funcStr: string, x: number): number {
        try {
            const sanitized = funcStr
                .replace(/x/g, `(${x})`)
                .replace(/\^/g, "**")
                .replace(/sin/g, "Math.sin")
                .replace(/cos/g, "Math.cos")
                .replace(/tan/g, "Math.tan")
                .replace(/exp/g, "Math.exp")
                .replace(/log|ln/g, "Math.log")
                .replace(/sqrt/g, "Math.sqrt");
            return Function(`"use strict"; return (${sanitized});`)();
        } catch {
            return NaN;
        }
    }

    execute(params: Record<string, any>): CalculationResult {
        const funcStr = params.funcStr || "x^3 + 1";
        const a = Number(params.a);
        const b = Number(params.b);
        const count = Number(params.pointsCount) === 2 ? 2 : 3;

        // Baza punktów i wag w standardowym przedziale [-1, 1]
        let nodes: number[] = [];
        let weights: number[] = [];

        if (count === 2) {
            const sqrt1_3 = 1 / Math.sqrt(3);
            nodes = [-sqrt1_3, sqrt1_3];
            weights = [1.0, 1.0];
        } else {
            // 3-punktowa kwadratura
            const sqrt0_6 = Math.sqrt(3 / 5);
            nodes = [-sqrt0_6, 0.0, sqrt0_6];
            weights = [5 / 9, 8 / 9, 5 / 9];
        }

        const jacobian = (b - a) / 2;
        const mid = (a + b) / 2;

        let sum = 0;
        const iterations: any[] = [];
        const evalPoints: { x: number; y: number }[] = [];

        for (let i = 0; i < count; i++) {
            const ti = nodes[i];
            const wi = weights[i];

            // Transformacja x = (b-a)/2 * t + (a+b)/2
            const xi = jacobian * ti + mid;
            const fxi = this.evaluateFunc(funcStr, xi);

            if (isNaN(fxi)) {
                return {
                    error: `Błąd podczas obliczania wartości w punkcie transformowanym x = ${xi}`,
                };
            }

            const product = wi * fxi;
            sum += product;

            evalPoints.push({ x: xi, y: fxi });

            iterations.push({
                i: i + 1,
                ti: Number(ti.toFixed(6)),
                xi: Number(xi.toFixed(6)),
                fxi: Number(fxi.toFixed(6)),
                wi: Number(wi.toFixed(6)),
                product: Number(product.toFixed(6)),
            });
        }

        const integralValue = jacobian * sum;

        // Wykres
        const stepCount = 60;
        const dx = (b - a) / stepCount;
        const chartLabels: string[] = [];
        const chartValues: number[] = [];

        for (let k = 0; k <= stepCount; k++) {
            const x = a + k * dx;
            chartLabels.push(x.toFixed(2));
            chartValues.push(Number(this.evaluateFunc(funcStr, x).toFixed(4)));
        }

        return {
            value: "Obliczono pomyślnie",
            integralValue: Number(integralValue.toFixed(6)),
            jacobian: Number(jacobian.toFixed(6)),
            iterations: iterations,
            chartData: {
                data: {
                    labels: chartLabels,
                    datasets: [
                        {
                            label: `f(x) = ${funcStr}`,
                            data: chartValues,
                            borderColor: "rgba(217, 119, 6, 1)",
                            backgroundColor: "rgba(217, 119, 6, 0.15)",
                            tension: 0.2,
                            fill: true,
                            pointRadius: 0,
                        },
                        {
                            label: "Węzły kwadratury Gaussa",
                            data: chartLabels.map((lx) => {
                                const found = evalPoints.find(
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
