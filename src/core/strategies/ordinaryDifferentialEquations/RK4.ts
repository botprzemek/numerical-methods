import { compileExpression } from "@/core/MathUtils";
import type {
    CalculationOutcome,
    MethodParam,
    MethodStrategy,
    RK4Extra,
} from "@/types";

export class RK4Strategy implements MethodStrategy<
    Record<string, any>,
    Record<string, unknown>,
    RK4Extra
> {
    id = "rk4";
    name = "Metoda Rungego-Kutty IV rzędu (RK4)";
    description =
        "Klasyczna metoda dokładnego rozwiązywania równań różniczkowych z błędem rzędu O(h⁴).";

    getRequiredParams(): MethodParam[] {
        return [
            {
                name: "funcStr",
                label: "Równanie y' = f(x,y)",
                type: "function",
                defaultValue: "x + y",
            },
            {
                name: "x0",
                label: "Warunek początkowy x₀",
                type: "number",
                defaultValue: 0,
            },
            {
                name: "y0",
                label: "Warunek początkowy y₀",
                type: "number",
                defaultValue: 1,
            },
            { name: "h", label: "Krok h", type: "number", defaultValue: 0.1 },
            {
                name: "steps",
                label: "Liczba kroków n",
                type: "number",
                defaultValue: 10,
            },
        ];
    }

    execute(
        params: Record<string, any>,
    ): CalculationOutcome<Record<string, unknown>, RK4Extra> {
        const { funcStr, x0, y0, h, steps } = params;
        let x = Number(x0);
        let y = Number(y0);
        const stepSize = Number(h);
        const nSteps = Math.floor(Number(steps));

        try {
            const f = compileExpression(funcStr, ["x", "y"], {
                throwOnNaN: true,
            });
            const iterations: Array<Record<string, any>> = [
                { step: 0, x, y, k1: "-", k2: "-", k3: "-", k4: "-" },
            ];

            for (let i = 1; i <= nSteps; i++) {
                const k1 = f(x, y);
                const k2 = f(x + stepSize / 2, y + (stepSize * k1) / 2);
                const k3 = f(x + stepSize / 2, y + (stepSize * k2) / 2);
                const k4 = f(x + stepSize, y + stepSize * k3);

                y = y + (stepSize / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
                x = x + stepSize;

                iterations.push({
                    step: i,
                    x: Number(x.toFixed(6)),
                    y: Number(y.toFixed(6)),
                    k1: Number(k1.toFixed(6)),
                    k2: Number(k2.toFixed(6)),
                    k3: Number(k3.toFixed(6)),
                    k4: Number(k4.toFixed(6)),
                });
            }

            return {
                value: y,
                stepSize: stepSize,
                iterations,
            };
        } catch (err: any) {
            return {
                error: `Błąd podczas wykonywania metody RK4: ${err.message || err}`,
            };
        }
    }
}
