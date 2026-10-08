import type { MethodStrategy, CalculationResult } from "@/types";

export class BisectionMethodStrategy implements MethodStrategy {
    id = "bisection-method";
    name = "Metoda Bisekcji";
    description =
        "Rozwiązywanie równań nieliniowych f(x) = 0 metodą podziału przedziału na pół.";

    getRequiredParams() {
        return [
            {
                name: "funcStr",
                label: "Funkcja f(x)",
                type: "string" as const,
                defaultValue: "x^3 - x - 2",
            },
            {
                name: "a",
                label: "Początek przedziału a",
                type: "number" as const,
                defaultValue: 1,
            },
            {
                name: "b",
                label: "Koniec przedziału b",
                type: "number" as const,
                defaultValue: 2,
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

    execute(params: Record<string, any>): CalculationResult {
        const funcStr = params.funcStr || "x^3 - x - 2";
        let a = Number(params.a);
        let b = Number(params.b);
        const tol = Number(params.tolerance) || 0.0001;
        const maxIter = Number(params.maxIterations) || 50;

        let fa = this.evaluateFunc(funcStr, a);
        let fb = this.evaluateFunc(funcStr, b);

        if (isNaN(fa) || isNaN(fb)) {
            return { error: "Nieprawidłowa składnia funkcji f(x)." };
        }

        if (fa * fb > 0) {
            return {
                error: `Brak zmiany znaku na krańcach przedziału: f(${a}) = ${fa.toFixed(4)}, f(${b}) = ${fb.toFixed(4)}.`,
            };
        }

        const iterations: any[] = [];
        let c = a;
        let fc = fa;

        for (let iter = 1; iter <= maxIter; iter++) {
            c = (a + b) / 2;
            fc = this.evaluateFunc(funcStr, c);
            const err = Math.abs(b - a) / 2;

            iterations.push({
                iter: iter,
                a: Number(a.toFixed(6)),
                b: Number(b.toFixed(6)),
                c: Number(c.toFixed(6)),
                fc: Number(fc.toFixed(6)),
                error: Number(err.toFixed(6)),
            });

            if (Math.abs(fc) < 1e-12 || err < tol) {
                break;
            }

            if (fa * fc < 0) {
                b = c;
                fb = fc;
            } else {
                a = c;
                fa = fc;
            }
        }

        // Generowanie wykresu
        const startX = Number(params.a) - 0.5;
        const endX = Number(params.b) + 0.5;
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
            root: Number(c.toFixed(6)),
            fxRoot: Number(fc.toFixed(6)),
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
                                Math.abs(Number(lx) - c) < dx / 2 ? fc : null,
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
