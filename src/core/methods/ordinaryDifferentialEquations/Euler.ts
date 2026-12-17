import { compileExpression } from "@/core/MathUtils";
import type {
    CalculationOutcome,
    EulerExtra,
    MethodParam,
    MethodStrategy,
} from "@/types";

export class EulerStrategy implements MethodStrategy<
    Record<string, any>,
    Record<string, unknown>,
    EulerExtra
> {
    id = "euler";
    name = "Metoda Eulera (ODE)";
    description =
        "Podstawowa metoda jawna pierwszego rzędu do rozwiązywania równań różniczkowych zwyczajnych.";

    getRequiredParams(): MethodParam[] {
        return [
            {
                name: "funcStr",
                label: "Równanie y' = f(x, y)",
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
    ): CalculationOutcome<Record<string, unknown>, EulerExtra> {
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
                { step: 0, x, y, dy: "-" },
            ];

            for (let i = 1; i <= nSteps; i++) {
                const dy = f(x, y);
                y = y + stepSize * dy;
                x = x + stepSize;

                iterations.push({
                    step: i,
                    x: Number(x.toFixed(6)),
                    y: Number(y.toFixed(6)),
                    "f(x,y)": Number(dy.toFixed(6)),
                });
            }

            return {
                value: y,
                stepSize: stepSize,
                iterations,
            };
        } catch (err: any) {
            return {
                error: `Błąd podczas wykonywania metody Eulera: ${err.message || err}`,
            };
        }
    }
}
