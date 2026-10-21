import { compileExpression } from "@/core/MathUtils";
import type {
    CalculationOutcome,
    ForwardDifferenceExtra,
    MethodParam,
    MethodStrategy,
} from "@/types";

export class ForwardDifferenceStrategy implements MethodStrategy<
    Record<string, any>,
    Record<string, unknown>,
    ForwardDifferenceExtra
> {
    id = "forward-difference";
    name = "Różnica w przód (Forward Difference)";
    description =
        "Aproksymacja pierwszej pochodnej funkcji w punkcie x za pomocą ilorazu różnicowego w przód.";

    getRequiredParams(): MethodParam[] {
        return [
            {
                name: "funcStr",
                label: "Funkcja f(x)",
                type: "function",
                defaultValue: "x^2 + sin(x)",
            },
            {
                name: "x0",
                label: "Punkt x₀",
                type: "number",
                defaultValue: 1.0,
            },
            { name: "h", label: "Krok h", type: "number", defaultValue: 0.001 },
        ];
    }

    execute(params: Record<string, any>): CalculationOutcome<
        Record<string, unknown>,
        ForwardDifferenceExtra
    > {
        const { funcStr, x0, h } = params;
        const x = Number(x0);
        const step = Number(h);

        if (step === 0) {
            return { error: "Krok h nie może być równy 0." };
        }

        try {
            const f = compileExpression(funcStr, ["x"], { throwOnNaN: true });
            const fx0 = f(x);
            const fx0PlusH = f(x + step);

            const derivative = (fx0PlusH - fx0) / step;

            return {
                value: derivative,
                details: {
                    fx0,
                    fx0PlusH,
                    formula: "f'(x) ≈ (f(x + h) - f(x)) / h",
                },
                iterations: [
                    { step: 1, x: x, "f(x)": fx0 },
                    { step: 2, "x+h": x + step, "f(x+h)": fx0PlusH },
                    { step: 3, "f'(x)": derivative },
                ],
            };
        } catch (err: any) {
            return { error: `Błąd podczas obliczeń: ${err.message || err}` };
        }
    }
}
