export interface MethodItem {
    id: string;
    name: string;
    strategy?: MethodStrategy; // Strategia zostanie podpięta później
}

export interface MethodCategory {
    id: string;
    title: string;
    methods: MethodItem[];
}

export interface CalculationResult {
    value?: string | number;
    integralValue?: number;
    stepSize?: number;
    jacobian?: number;
    error?: string;
    iterations?: Array<Record<string, any>>;
    chartData?: {
        data: any;
        options?: any;
    };
    [key: string]: any; // Dopuszcza dodatkowe pola zwracane przez rozmaite strategie
}

export type ParamType =
    | "number"
    | "string"
    | "select"
    | "function"
    | "data-points"
    | "matrix"
    | "interval";

export interface MethodParam {
    name: string;
    label: string;
    type: ParamType;
    defaultValue?: any;
    options?: { label: string; value: string }[]; // przydatne dla wariantu "select"
}

export interface MethodStrategy {
    id: string;
    name: string;
    description?: string;
    getRequiredParams(): MethodParam[];
    execute(params: Record<string, any>): CalculationResult;
}
