import { compileExpression } from "@/core/MathUtils";
import type {
    CalculationOutcome,
    CentralDifferenceExtra,
    MethodParam,
    MethodStrategy,
} from "@/types";

export class CentralDifferenceStrategy implements MethodStrategy<
    Record<string, any>,
    Record<string, unknown>,
    CentralDifferenceExtra
> {
    id = "central-difference";
    name = "Różnica centralna (Central Difference)";
    description =
        "Aproksymacja pierwszej pochodnej funkcji w punkcie x z dokładnością drugiego rzędu O(h²).";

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
        CentralDifferenceExtra
    > {
        const { funcStr, x0, h } = params;
        const x = Number(x0);
        const step = Number(h);

        if (step === 0) {
            return { error: "Krok h nie może być równy 0." };
        }

        try {
            const f = compileExpression(funcStr, ["x"], { throwOnNaN: true });
            const fxPlusH = f(x + step);
            const fxMinusH = f(x - step);

            const derivative = (fxPlusH - fxMinusH) / (2 * step);

            return {
                value: derivative,
                details: {
                    fxPlusH,
                    fxMinusH,
                    formula: "f'(x) ≈ (f(x + h) - f(x - h)) / 2h",
                },
                iterations: [
                    { step: 1, "x-h": x - step, "f(x-h)": fxMinusH },
                    { step: 2, "x+h": x + step, "f(x+h)": fxPlusH },
                    { step: 3, "f'(x)": derivative },
                ],
            };
        } catch (err: any) {
            return { error: `Błąd podczas obliczeń: ${err.message || err}` };
        }
    }
}
