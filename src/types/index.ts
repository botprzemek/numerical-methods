import type { Component } from "vue";

export type ChartType = "line" | "bar";

export interface ChartDataset<TType extends ChartType = ChartType> {
    label?: string;
    data: (number | null)[];
    borderColor?: string | string[];
    backgroundColor?: string | string[];
    borderWidth?: number;
    tension?: number;
    pointRadius?: number;
    pointHoverRadius?: number;
    fill?: boolean;
    borderDash?: number[];
    type?: TType;
    [key: string]: unknown;
}

export interface ChartData<TType extends ChartType = ChartType> {
    labels?: (string | number)[];
    datasets: ChartDataset<TType>[];
}

export type ChartOptions<_TType extends ChartType = ChartType> = Record<
    string,
    unknown
>;

export interface MethodItem {
    id: string;
    name: string;
}

export interface MethodCategory {
    id: string;
    title: string;
    methods: MethodItem[];
}

export interface MethodDefinition {
    id: string;
    name: string;
    categoryId: string;
    getStrategy: () => Promise<new () => MethodStrategy>;
    view: Component;
}

export type ParamType =
    | "number"
    | "function"
    | "matrix"
    | "interval"
    | "data-points"
    | "select";

export interface MethodParam {
    name: string;
    label: string;
    type: ParamType;
    defaultValue?: unknown;
    options?: { label: string; value: string | number }[];
}

export type Token =
    | { kind: "number"; text: string }
    | { kind: "variable" | "constant" | "function"; text: string }
    | { kind: "operator"; text: string };

export interface CalculationChartData<TType extends ChartType = "line"> {
    data: ChartData<TType>;
    options?: ChartOptions<TType>;
}

export type CalculationResult<
    TIteration = Record<string, unknown>,
    TExtra extends object = {},
    TChart extends ChartType = "line",
> = {
    value: number | number[] | number[][] | string;
    errorEstimate?: number;
    chartData?: CalculationChartData<TChart>;
    iterations?: TIteration[];
} & TExtra;

export interface CalculationError {
    error: string;
}

export type CalculationOutcome<
    TIteration = Record<string, unknown>,
    TExtra extends object = {},
    TChart extends ChartType = "line",
> = CalculationResult<TIteration, TExtra, TChart> | CalculationError;

export const isCalculationError = (
    outcome: CalculationOutcome<any, any, any>,
): outcome is CalculationError => "error" in outcome;

export interface MethodStrategy<
    TParams = Record<string, unknown>,
    TIteration = Record<string, unknown>,
    TExtra extends object = {},
    TChart extends ChartType = "line",
> {
    readonly id: string;
    readonly name: string;
    readonly description: string;

    getRequiredParams(): MethodParam[];
    execute(params: TParams): CalculationOutcome<TIteration, TExtra, TChart>;
}

export interface AbsRelErrorIteration {
    step: number;
    x: number;
    approx: number;
    bb: number;
    bw: number | null;
    bp: string;
    bpRaw: number;
}

export interface ErrorPropagationIteration {
    step: string;
    val: number;
    delta: number;
    deriv: string;
    contribution: string;
}

export interface BackSubstitutionStep {
    varName: string;
    expression: string;
    val: number;
}

export type GaussEliminationStep =
    | {
          type: "elimination";
          step: number;
          desc: string;
          matrixState: number[][];
          vectorState: number[];
      }
    | {
          type: "back-substitution";
          step: number;
          desc: string;
          backSubSteps: BackSubstitutionStep[];
      };

export interface LUDecompositionIteration {
    P: number[][];
    L: number[][];
    U: number[][];
    solutions: LUSolveResult[];
}

export interface IterativeLinearStep {
    iteration: number;
    values: number[];
    diff: number;
    residualNorm: number;
}

export type IterativeLinearExtra = {
    converged: boolean;
    totalIterations: number;
    isDiagonallyDominant: boolean;
    omega?: number;
    rowsReordered?: boolean;
    rowOrder?: number[];
    message?: string;
    workA?: number[][];
    workB?: number[];
    rawLastX?: number[];
    rawPrevX?: number[];
};

export interface IterativeLinearParams {
    matrixA: unknown;
    vectorB: unknown;
    initialGuess?: unknown;
    tolerance?: number | string;
    maxIterations?: number | string;
}

export interface SORParams extends IterativeLinearParams {
    omega?: number | string;
}

export type LinearLeastSquaresExtra = {
    equation: string;
    rSquared: string;
};

export type PolynomialApproximationExtra = {
    polynomial: string;
};

export type LagrangeInterpolationExtra = {
    polynomial: string;
};

export type NewtonInterpolationExtra = {
    polynomial: string;
    tableHeaders: string[];
};

export type BisectionMethodExtra = {
    root: number;
    fxRoot: number;
    totalIterations: number;
};

export type NewtonMethodExtra = {
    root: number;
    fxRoot: number;
    totalIterations: number;
};

export type CentralDifferenceExtra = {
    details: { fxPlusH: number; fxMinusH: number; formula: string };
};

export type ForwardDifferenceExtra = {
    details: { fx0: number; fx0PlusH: number; formula: string };
};

export type GaussQuadratureExtra = {
    integralValue: number;
    jacobian: number;
};

export type NewtonCotesExtra = {
    integralValue: number;
    stepSize: number;
};

export type EulerExtra = {
    stepSize: number;
};

export type RK4Extra = {
    stepSize: number;
};

export type CompiledExpression = (...values: number[]) => number;

export interface VariableItem {
    name: string;
    value: number;
    delta: number;
}

export interface LUSolveResult {
    b: number[];
    pb: number[];
    y: number[];
    x: number[];
}
