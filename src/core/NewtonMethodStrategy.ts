import type { MethodStrategy, CalculationResult } from "@/types";

export class NewtonMethodStrategy implements MethodStrategy {
    id = "newton-method";
    name = "Metoda Newtona (Stycznych)";
    description =
        "Rozwiązywanie równań nieliniowych z użyciem pochodnej f'(x).";

    getRequiredParams() {
        return [
            {
                name: "funcStr",
                label: "Funkcja f(x)",
                type: "string" as const,
                defaultValue: "x^3 - x - 2",
            },
            {
                name: "x0",
                label: "Punkt startowy x0",
                type: "number" as const,
                defaultValue: 1.5,
            },
            {
                name: "tolerance",
                label: "Tolerancja ε",
                type: "number" as const,
                defaultValue: 0.0001,
            },
            {
                name: "maxIterations",
                label: "Maks. iteracji",
                type: "number" as const,
                defaultValue: 50,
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

    private derivative(funcStr: string, x: number, h = 1e-6): number {
        const fPlus = this.evaluateFunc(funcStr, x + h);
        const fMinus = this.evaluateFunc(funcStr, x - h);
        return (fPlus - fMinus) / (2 * h);
    }

    execute(params: Record<string, any>): CalculationResult {
        const funcStr = params.funcStr || "x^3 - x - 2";
        let currX = Number(params.x0);
        const tol = Number(params.tolerance) || 0.0001;
        const maxIter = Number(params.maxIterations) || 50;

        const iterations: any[] = [];
        let fx = this.evaluateFunc(funcStr, currX);

        if (isNaN(fx)) {
            return { error: "Nieprawidłowa składnia funkcji f(x)." };
        }

        for (let k = 0; k < maxIter; k++) {
            fx = this.evaluateFunc(funcStr, currX);
            const dfx = this.derivative(funcStr, currX);

            if (Math.abs(dfx) < 1e-12) {
                return {
                    error: `Pochodna bliska zeru w punkcie x = ${currX.toFixed(4)}. Metoda zatrzymana.`,
                };
            }

            const step = -fx / dfx;
            const nextX = currX + step;

            iterations.push({
                k: k,
                xk: Number(currX.toFixed(6)),
                fx: Number(fx.toFixed(6)),
                dfx: Number(dfx.toFixed(6)),
                step: Number(step.toFixed(6)),
                nextX: Number(nextX.toFixed(6)),
            });

            if (Math.abs(step) < tol || Math.abs(fx) < tol) {
                currX = nextX;
                break;
            }

            currX = nextX;
        }

        const finalFx = this.evaluateFunc(funcStr, currX);

        // Generowanie wykresu
        const startX = currX - 2;
        const endX = currX + 2;
        const stepCount = 60;
        const dx = (endX - startX) / stepCount;

        const chartLabels: string[] = [];
        const chartValues: number[] = [];

        for (let i = 0; i <= stepCount; i++) {
            const x = startX + i * dx;
            chartLabels.push(x.toFixed(2));
            chartValues.push(Number(this.evaluateFunc(funcStr, x).toFixed(4)));
        }

        return {
            value: "Obliczono pomyślnie",
            root: Number(currX.toFixed(6)),
            fxRoot: Number(finalFx.toFixed(6)),
            totalIterations: iterations.length,
            iterations: iterations,
            chartData: {
                data: {
                    labels: chartLabels,
                    datasets: [
                        {
                            label: `f(x) = ${funcStr}`,
                            data: chartValues,
                            borderColor: "rgba(217, 119, 6, 1)",
                            backgroundColor: "transparent",
                            tension: 0.2,
                            pointRadius: 0,
                        },
                        {
                            label: "Znaleziony pierwiastek",
                            data: chartLabels.map((lx) =>
                                Math.abs(Number(lx) - currX) < dx / 2
                                    ? finalFx
                                    : null,
                            ),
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
