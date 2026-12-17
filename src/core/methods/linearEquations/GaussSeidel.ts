import {
    getIterativeLinearParams,
    runIterativeLinearSolver,
} from "@/core/methods/linearEquations/IterativeLinearBase";
import type {
    CalculationOutcome,
    IterativeLinearExtra,
    IterativeLinearParams,
    IterativeLinearStep,
    MethodParam,
    MethodStrategy,
} from "@/types";

export class GaussSeidelStrategy implements MethodStrategy<
    IterativeLinearParams,
    IterativeLinearStep,
    IterativeLinearExtra
> {
    id = "gauss-seidel";
    name = "Metoda Gaussa-Seidla";
    description =
        "Iteracyjna metoda rozwiązywania układów równań liniowych Ax = b, wykorzystująca natychmiastowo zaktualizowane wartości zmiennych w bieżącym kroku.";

    getRequiredParams(): MethodParam[] {
        return getIterativeLinearParams(false);
    }

    execute(
        params: IterativeLinearParams,
    ): CalculationOutcome<IterativeLinearStep, IterativeLinearExtra> {
        return runIterativeLinearSolver(params, {
            methodName: "Metoda Gaussa-Seidla",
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
                    xNext[i] = (workB[i]! - sum) / workA[i]![i]!;
                }
                return xNext;
            },
        });
    }
}
