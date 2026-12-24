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
                const xNext = [...xPrev];
                workA.forEach((row, i) => {
                    const sum = row.reduce(
                        (acc, val, j) => (j !== i ? acc + val * xNext[j]! : acc),
                        0,
                    );
                    xNext[i] = (workB[i]! - sum) / row[i]!;
                });
                return xNext;
            },
        });
    }
}
