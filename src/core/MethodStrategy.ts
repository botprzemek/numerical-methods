import type { ChartData, ChartOptions } from "chart.js";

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

export interface CalculationChartData {
    data: ChartData;
    options?: ChartOptions;
}

export interface CalculationResult<TIteration = Record<string, unknown>> {
    value: number | number[] | number[][] | string;
    errorEstimate?: number;
    chartData?: CalculationChartData;
    iterations?: TIteration[];
}

export interface MethodStrategy<
    TParams = Record<string, unknown>,
    TIteration = Record<string, unknown>,
> {
    readonly id: string;
    readonly name: string;
    readonly description: string;

    getRequiredParams(): MethodParam[];
    execute(params: TParams): CalculationResult<TIteration>;
}
