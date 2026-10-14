import type { MethodStrategy, CalculationResult } from "@/types";

export class ErrorPropagationStrategy implements MethodStrategy {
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

    execute(params: Record<string, any>): CalculationResult {
        const { expression, variables } = params;

        if (!variables || !Array.isArray(variables) || variables.length === 0) {
            return { value: "Brak danych wejściowych" };
        }

        // Przybliżanie pochodnej cząstkowej numerycznie metodą różnic centralnych (h = 1e-6)
        const h = 1e-6;
        const evalFn = (varsObj: Record<string, number>): number => {
            try {
                // Bezpieczne wyliczanie wyrażenia z przekazanymi zmiennymi
                const keys = Object.keys(varsObj);
                const values = Object.values(varsObj);
                const fn = new Function(
                    ...keys,
                    `return ${expression.replace(/\^/g, "**")};`,
                );
                return fn(...values);
            } catch (e) {
                return NaN;
            }
        };

        const currentVarsObj: Record<string, number> = {};
        variables.forEach((v: any) => {
            currentVarsObj[v.name] = Number(v.value) || 0;
        });

        const nominalValue = evalFn(currentVarsObj);

        // Zamiast isNaN(nominalValue), sprawdzamy czy wartość jest skończona (!isFinite)
        if (!isFinite(nominalValue)) {
            return { value: "Błąd w składni funkcji lub wartościach" };
        }

        let maxAbsoluteError = 0;
        const iterations: any[] = [];

        for (const v of variables) {
            const varName = v.name;
            const delta = Math.abs(Number(v.delta) || 0);

            // Obliczanie df/d(varName)
            const varsPlus = {
                ...currentVarsObj,
                [varName]: currentVarsObj[varName] + h,
            };
            const varsMinus = {
                ...currentVarsObj,
                [varName]: currentVarsObj[varName] - h,
            };

            const derivPlus = evalFn(varsPlus);
            const derivMinus = evalFn(varsMinus);

            // Weryfikacja poprawności wartości pochodnych cząstkowych
            if (!isFinite(derivPlus) || !isFinite(derivMinus)) {
                return { value: "Błąd w składni funkcji lub wartościach" };
            }

            const partialDeriv = (derivPlus - derivMinus) / (2 * h);
            const partialErrorContribution = Math.abs(partialDeriv) * delta;

            maxAbsoluteError += partialErrorContribution;

            iterations.push({
                step: varName,
                val: currentVarsObj[varName],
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
