import {
    getIterativeLinearParams,
    runIterativeLinearSolver,
} from "@/core/methods/linearEquations/IterativeLinearBase";
import type {
    CalculationOutcome,
    IterativeLinearExtra,
    IterativeLinearStep,
    MethodParam,
    MethodStrategy,
    SORParams,
} from "@/types";

export class SORStrategy implements MethodStrategy<
    SORParams,
    IterativeLinearStep,
    IterativeLinearExtra
> {
    id = "sor";
    name = "Metoda nadrelaksacji (SOR)";
    description =
        "Iteracyjna metoda nadrelaksacji (Successive Over-Relaxation) z parametrem relaksacji ω do przyspieszania zbieżności rozwiązań układów równań liniowych Ax = b.";

    getRequiredParams(): MethodParam[] {
        return getIterativeLinearParams(true);
    }

    execute(
        params: SORParams,
    ): CalculationOutcome<IterativeLinearStep, IterativeLinearExtra> {
        const omega =
            params.omega !== undefined && params.omega !== ""
                ? Number(params.omega)
                : 1.25;
        if (isNaN(omega) || omega <= 0 || omega >= 2) {
            return {
                error: "Błąd: Współczynnik relaksacji ω musi należeć do przedziału (0, 2).",
            };
        }

        return runIterativeLinearSolver(params, {
            methodName: "Metoda nadrelaksacji",
            omega,
            stepFn: (workA, workB, xPrev) => {
                const n = workA.length;
                const xNext = [...xPrev];
                for (let i = 0; i < n; i++) {
                    let sum = 0;
                    for (let j = 0; j < n; j++) {
                        if (j !== i) {
                            sum += workA[i]![j]! * xNext[j]!;
                        }
                    }
                    const xGS = (workB[i]! - sum) / workA[i]![i]!;
                    xNext[i] = (1 - omega) * xPrev[i]! + omega * xGS;
                }
                return xNext;
            },
        });
    }
}
