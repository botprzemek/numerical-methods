import type { MethodStrategy, CalculationResult } from "@/types";

export class NewtonCotesStrategy implements MethodStrategy {
    id = "newton-cotes";
    name = "Kwadratury Newtona-Cotesa";
    description =
        "Całkowanie numeryczne metodą trapezów lub Simpsona z podziałem przedziału na n części.";

    getRequiredParams() {
        return [
            {
                name: "funcStr",
                label: "Funkcja f(x)",
                type: "function" as const,
                defaultValue: "x^2 + 2*x + 1",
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
                defaultValue: 3,
            },
            {
                name: "n",
                label: "Liczba podprzedziałów n",
                type: "number" as const,
                defaultValue: 6,
            },
            {
                name: "variant",
                label: "Wariant",
                type: "select" as const,
                defaultValue: "trapezoid",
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
        const funcStr = params.funcStr || "x^2 + 2*x + 1";
        const a = Number(params.a);
        const b = Number(params.b);
        let n = Math.max(1, Math.floor(Number(params.n) || 1));
        const variant = params.variant || "trapezoid";

        if (variant === "simpson" && n % 2 !== 0) {
            n += 1; // Zapewnienie parzystości dla metody Simpsona
        }

        const h = (b - a) / n;
        const iterations: any[] = [];
        let weightedSum = 0;

        for (let i = 0; i <= n; i++) {
            const xi = a + i * h;
            const fxi = this.evaluateFunc(funcStr, xi);

            if (isNaN(fxi)) {
                return {
                    error: `Błąd podczas obliczania wartości funkcji w punkcie x = ${xi}`,
                };
            }

            let weight = 1;
            if (variant === "trapezoid") {
                weight = i === 0 || i === n ? 0.5 : 1.0;
            } else {
                // Simpson
                if (i === 0 || i === n) weight = 1 / 3;
                else if (i % 2 === 1) weight = 4 / 3;
                else weight = 2 / 3;
            }

            const product = weight * fxi;
            weightedSum += product;

            iterations.push({
                i: i,
                xi: Number(xi.toFixed(6)),
                fxi: Number(fxi.toFixed(6)),
                weight: Number(weight.toFixed(4)),
                product: Number(product.toFixed(6)),
            });
        }

        const integralValue = weightedSum * h;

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
            stepSize: Number(h.toFixed(6)),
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
