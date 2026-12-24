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

export class JacobiStrategy implements MethodStrategy<
    IterativeLinearParams,
    IterativeLinearStep,
    IterativeLinearExtra
> {
    id = "jacobi";
    name = "Metoda Jacobiego";
    description =
        "Iteracyjna metoda rozwiązywania układów równań liniowych Ax = b, wykorzystująca w każdym kroku przybliżenia zmiennych z poprzedniej iteracji.";

    getRequiredParams(): MethodParam[] {
        return getIterativeLinearParams(false);
    }

    execute(
        params: IterativeLinearParams,
    ): CalculationOutcome<IterativeLinearStep, IterativeLinearExtra> {
        return runIterativeLinearSolver(params, {
            methodName: "Metoda Jacobiego",
            stepFn: (workA, workB, xPrev) =>
                workA.map((row, i) => {
                    const sum = row.reduce(
                        (acc, val, j) => (j !== i ? acc + val * xPrev[j]! : acc),
                        0,
                    );
                    return (workB[i]! - sum) / row[i]!;
                }),
        });
    }
}
