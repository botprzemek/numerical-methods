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
            stepFn: (workA, workB, xPrev) => {
                const n = workA.length;
                const xNext = new Array<number>(n).fill(0);
                for (let i = 0; i < n; i++) {
                    let sum = 0;
                    for (let j = 0; j < n; j++) {
                        if (j !== i) {
                            sum += workA[i]![j]! * xPrev[j]!;
                        }
                    }
                    xNext[i] = (workB[i]! - sum) / workA[i]![i]!;
                }
                return xNext;
            },
        });
    }
}
