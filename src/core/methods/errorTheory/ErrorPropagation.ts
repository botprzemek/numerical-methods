import { compileExpression } from "@/core/MathUtils";
import type {
    CalculationOutcome,
    CompiledExpression,
    ErrorPropagationIteration,
    MethodStrategy,
} from "@/types";

export class ErrorPropagationStrategy implements MethodStrategy<
    Record<string, any>,
    ErrorPropagationIteration,
    {},
    "bar"
> {
    id = "error-propagation";
    name = "Propagacja błędów";
    description =
        "Szacowanie błędu bezwzględnego i względnego funkcji wielu zmiennych z użyciem różniczki zupełnej.";

    getRequiredParams() {
        return [
            {
                name: "expression",
                label: "Wzór funkcji f(x, y, ...)",
                type: "function" as const,
                defaultValue: "x * y^2",
            },
            {
                name: "variables",
                label: "Zmienne i ich błędy bezwzględne (Δx, Δy, ...)",
                type: "data-points" as const,
                defaultValue: [
                    { name: "x", value: 2, delta: 0.01 },
                    { name: "y", value: 3, delta: 0.05 },
                ],
            },
        ];
    }

    execute(
        params: Record<string, any>,
    ): CalculationOutcome<ErrorPropagationIteration, {}, "bar"> {
        const { expression, variables } = params;

        if (!variables || !Array.isArray(variables) || variables.length === 0) {
            return { error: "Brak danych wejściowych" };
        }

        const h = 1e-6;
        const names: string[] = variables.map((v: any) => v.name);
        let compiled: CompiledExpression;
        try {
            compiled = compileExpression(expression, names);
        } catch {
            return { error: "Błąd w składni funkcji lub wartościach" };
        }
        const evalFn = (varsObj: Record<string, number>): number =>
            compiled(...names.map((name) => varsObj[name] ?? NaN));

        const currentVarsObj: Record<string, number> = {};
        variables.forEach((v: any) => {
            currentVarsObj[v.name] = Number(v.value) || 0;
        });

        const nominalValue = evalFn(currentVarsObj);

        if (!isFinite(nominalValue)) {
            return { error: "Błąd w składni funkcji lub wartościach" };
        }

        let maxAbsoluteError = 0;
        const iterations: ErrorPropagationIteration[] = [];

        for (const v of variables) {
            const varName = v.name;
            const delta = Math.abs(Number(v.delta) || 0);
            const val = currentVarsObj[varName] ?? 0;
            const stepH = h * Math.max(1, Math.abs(val));

            const varsPlus = {
                ...currentVarsObj,
                [varName]: val + stepH,
            };
            const varsMinus = {
                ...currentVarsObj,
                [varName]: val - stepH,
            };

            const derivPlus = evalFn(varsPlus);
            const derivMinus = evalFn(varsMinus);

            if (!isFinite(derivPlus) || !isFinite(derivMinus)) {
                return { error: "Błąd w składni funkcji lub wartościach" };
            }

            const partialDeriv = (derivPlus - derivMinus) / (2 * stepH);
            const partialErrorContribution = Math.abs(partialDeriv) * delta;

            maxAbsoluteError += partialErrorContribution;

            iterations.push({
                step: varName,
                val,
                delta: delta,
                deriv: partialDeriv.toFixed(5),
                contribution: partialErrorContribution.toFixed(5),
            });
        }

        return {
            value: nominalValue.toFixed(4),
            errorEstimate: Number(maxAbsoluteError.toFixed(4)),
            iterations: iterations,
            chartData: {
                data: {
                    labels: variables.map((v) => `Δ${v.name}`),
                    datasets: [
                        {
                            label: "Udział zmiennej w błędzie całkowitym",
                            data: iterations.map((i) => Number(i.contribution)),
                            backgroundColor: "rgba(217, 119, 6, 0.6)",
                            borderColor: "rgba(217, 119, 6, 1)",
                            borderWidth: 1,
                        },
                    ],
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                },
            },
        };
    }
}

export function createPlaceholder(
    variables: { name: string; value: number; delta: number }[],
) {
    return {
        value: "0.0000",
        errorEstimate: 0,
        iterations: variables.map((v) => ({
            step: v.name,
            val: v.value,
            delta: v.delta,
            deriv: "0.00000",
            contribution: "0.00000",
        })),
        chartData: {
            data: {
                labels: variables.map((v) => `Δ${v.name}`),
                datasets: [
                    {
                        label: "Udział zmiennej w błędzie całkowitym",
                        data: variables.map(() => 0),
                    },
                ],
            },
        },
    };
}
