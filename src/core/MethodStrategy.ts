export interface CalculationResult {
    value: number | number[] | number[][] | string;
    errorEstimate?: number;
    chartData?: any;
    iterations?: any[];
}

export interface MethodStrategy {
    id: string;
    name: string;
    description: string;

    getRequiredParams(): {
        name: string;
        // Dodano "data-points" do typów
        type: "number" | "function" | "matrix" | "interval" | "data-points";
        label: string;
        defaultValue?: any;
    }[];

    execute(params: Record<string, any>): CalculationResult;
}
