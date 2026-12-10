export type MatrixNormType = "inf" | "1";

export enum ConditioningLevel {
    Good = "good",
    Moderate = "moderate",
    Poor = "poor",
}

export interface ConditionNumberResult {
    normA: number;
    normAInv: number;
    condA: number;
    inverseA: number[][];
}

export interface PerturbationComponentError {
    index: number;
    xBase: number;
    xPerturbed: number;
    absError: number;
    relError: number | null;
}

export interface PerturbationAnalysisInput {
    A: number[][];
    b: number[];
    deltaA: number[][];
    deltaB: number[];
    normType?: MatrixNormType;
    /** Optional solution of the perturbed system from an iterative method */
    methodPerturbedSolution?: number[];
}

export interface PerturbationAnalysisResult {
    normType: MatrixNormType;
    normA: number;
    normAInv: number;
    condA: number;
    conditioningLevel: ConditioningLevel;
    normB: number;
    normDeltaA: number;
    normDeltaB: number;
    relDeltaA: number;
    relDeltaB: number;
    hasPerturbation: boolean;
    xBase: number[];
    xPerturbed: number[];
    normX: number;
    absError: number;
    relError: number | null;
    theoreticalBound: number | null;
    theoreticalAbsBound: number | null;
    boundApplicable: boolean;
    boundNote?: string;
    withinTheoreticalBound: boolean | null;
    boundUtilization: number | null;
    components: PerturbationComponentError[];
}

const PIVOT_EPS = 1e-12;

export function vectorNorm(
    v: number[],
    normType: MatrixNormType = "inf",
): number {
    if (v.length === 0) return 0;
    if (normType === "1") {
        return v.reduce((sum, val) => sum + Math.abs(val), 0);
    }
    return v.reduce((max, val) => Math.max(max, Math.abs(val)), 0);
}

export function matrixNorm(
    A: number[][],
    normType: MatrixNormType = "inf",
): number {
    const n = A.length;
    if (n === 0) return 0;

    if (normType === "1") {
        // Induced 1-norm: maximum absolute column sum
        const cols = A[0]!.length;
        let maxColSum = 0;
        for (let j = 0; j < cols; j++) {
            let colSum = 0;
            for (let i = 0; i < n; i++) {
                colSum += Math.abs(A[i]![j]!);
            }
            if (colSum > maxColSum) maxColSum = colSum;
        }
        return maxColSum;
    }

    // Induced infinity-norm: maximum absolute row sum
    let maxRowSum = 0;
    for (let i = 0; i < n; i++) {
        let rowSum = 0;
        for (let j = 0; j < A[i]!.length; j++) {
            rowSum += Math.abs(A[i]![j]!);
        }
        if (rowSum > maxRowSum) maxRowSum = rowSum;
    }
    return maxRowSum;
}

/**
 * Solves Ax = b in full floating-point precision using Gaussian elimination
 * with partial pivoting. Returns null if A is singular.
 */
export function solveLinearSystem(A: number[][], b: number[]): number[] | null {
    const n = A.length;
    if (n === 0 || b.length !== n || A.some((row) => row.length !== n)) {
        return null;
    }

    const M = A.map((row) => [...row]);
    const rhs = [...b];

    for (let k = 0; k < n; k++) {
        let maxRow = k;
        let maxVal = Math.abs(M[k]![k]!);
        for (let i = k + 1; i < n; i++) {
            const val = Math.abs(M[i]![k]!);
            if (val > maxVal) {
                maxVal = val;
                maxRow = i;
            }
        }

        if (maxVal < PIVOT_EPS) {
            return null;
        }

        if (maxRow !== k) {
            [M[k], M[maxRow]] = [M[maxRow]!, M[k]!];
            [rhs[k], rhs[maxRow]] = [rhs[maxRow]!, rhs[k]!];
        }

        const pivot = M[k]![k]!;
        for (let i = k + 1; i < n; i++) {
            const factor = M[i]![k]! / pivot;
            M[i]![k] = 0;
            for (let j = k + 1; j < n; j++) {
                M[i]![j] = M[i]![j]! - factor * M[k]![j]!;
            }
            rhs[i] = rhs[i]! - factor * rhs[k]!;
        }
    }

    const x = new Array<number>(n).fill(0);
    for (let i = n - 1; i >= 0; i--) {
        let sum = 0;
        for (let j = i + 1; j < n; j++) {
            sum += M[i]![j]! * x[j]!;
        }
        const diag = M[i]![i]!;
        if (Math.abs(diag) < PIVOT_EPS) {
            return null;
        }
        x[i] = (rhs[i]! - sum) / diag;
    }

    return x;
}

/**
 * Computes the inverse of square matrix A using Gauss-Jordan elimination
 * with partial pivoting. Returns null if A is singular.
 */
export function invertMatrix(A: number[][]): number[][] | null {
    const n = A.length;
    if (n === 0 || A.some((row) => row.length !== n)) {
        return null;
    }

    const aug: number[][] = A.map((row, i) => [
        ...row,
        ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
    ]);

    for (let k = 0; k < n; k++) {
        let maxRow = k;
        let maxVal = Math.abs(aug[k]![k]!);
        for (let i = k + 1; i < n; i++) {
            const val = Math.abs(aug[i]![k]!);
            if (val > maxVal) {
                maxVal = val;
                maxRow = i;
            }
        }

        if (maxVal < PIVOT_EPS) {
            return null;
        }

        if (maxRow !== k) {
            [aug[k], aug[maxRow]] = [aug[maxRow]!, aug[k]!];
        }

        const pivot = aug[k]![k]!;
        for (let j = 0; j < 2 * n; j++) {
            aug[k]![j] = aug[k]![j]! / pivot;
        }

        for (let i = 0; i < n; i++) {
            if (i === k) continue;
            const factor = aug[i]![k]!;
            if (factor === 0) continue;
            for (let j = 0; j < 2 * n; j++) {
                aug[i]![j] = aug[i]![j]! - factor * aug[k]![j]!;
            }
        }
    }

    return aug.map((row) => row.slice(n));
}

export function computeConditionNumber(
    A: number[][],
    normType: MatrixNormType = "inf",
): ConditionNumberResult | null {
    const inverseA = invertMatrix(A);
    if (!inverseA) return null;

    const normA = matrixNorm(A, normType);
    const normAInv = matrixNorm(inverseA, normType);
    return {
        normA,
        normAInv,
        condA: normA * normAInv,
        inverseA,
    };
}

export function classifyConditioning(condA: number): ConditioningLevel {
    if (condA < 10) return ConditioningLevel.Good;
    if (condA < 100) return ConditioningLevel.Moderate;
    return ConditioningLevel.Poor;
}

export function analyzePerturbation(
    input: PerturbationAnalysisInput,
): PerturbationAnalysisResult | { error: string } {
    const { A, b, deltaA, deltaB, methodPerturbedSolution } = input;
    const normType = input.normType ?? "inf";
    const n = A.length;

    if (
        n === 0 ||
        b.length !== n ||
        deltaB.length !== n ||
        deltaA.length !== n ||
        A.some((r) => r.length !== n) ||
        deltaA.some((r) => r.length !== n)
    ) {
        return {
            error: "Błąd: Wymiary macierzy A, wektora b oraz zaburzeń ΔA, Δb muszą być spójne.",
        };
    }

    const condInfo = computeConditionNumber(A, normType);
    if (!condInfo) {
        return {
            error: "Błąd: Macierz A jest osobliwa — nie można obliczyć macierzy odwrotnej ani wskaźnika uwarunkowania κ(A).",
        };
    }

    const xBase = solveLinearSystem(A, b);
    if (!xBase) {
        return {
            error: "Błąd: Nie można wyznaczyć rozwiązania bazowego układu Ax = b.",
        };
    }

    const perturbedA = A.map((row, i) =>
        row.map((val, j) => val + deltaA[i]![j]!),
    );
    const perturbedB = b.map((val, i) => val + deltaB[i]!);

    const xPerturbed =
        methodPerturbedSolution ?? solveLinearSystem(perturbedA, perturbedB);
    if (!xPerturbed || xPerturbed.length !== n) {
        return {
            error: "Błąd: Zaburzona macierz (A + ΔA) jest osobliwa lub układ zaburzony nie ma jednoznacznego rozwiązania.",
        };
    }

    const { normA, normAInv, condA } = condInfo;
    const normB = vectorNorm(b, normType);
    const normDeltaA = matrixNorm(deltaA, normType);
    const normDeltaB = vectorNorm(deltaB, normType);
    const relDeltaA = normA > 0 ? normDeltaA / normA : 0;
    const relDeltaB = normB > 0 ? normDeltaB / normB : 0;
    const hasPerturbation = normDeltaA > 0 || normDeltaB > 0;

    const deltaX = xPerturbed.map((val, i) => val - xBase[i]!);
    const normX = vectorNorm(xBase, normType);
    const absError = vectorNorm(deltaX, normType);
    const relError = normX > 1e-15 ? absError / normX : null;

    let theoreticalBound: number | null = null;
    let theoreticalAbsBound: number | null = null;
    let boundApplicable = true;
    let boundNote: string | undefined;

    if (normDeltaA === 0) {
        // Perturbation of b only: ||Δx|| / ||x|| <= κ(A) * ||Δb|| / ||b||
        theoreticalAbsBound = normAInv * normDeltaB;
        if (normB > 1e-15) {
            theoreticalBound = condA * relDeltaB;
        } else {
            boundApplicable = false;
            boundNote =
                "Wektor b jest zerowy — względne oszacowanie teoretyczne (||Δb|| / ||b||) nie jest zdefiniowane.";
        }
    } else {
        // General perturbation of A (and possibly b):
        // ||Δx|| / ||x|| <= (κ(A) / (1 - κ(A) * ||ΔA|| / ||A||)) * (||ΔA|| / ||A|| + ||Δb|| / ||b||)
        const stabilityFactor = condA * relDeltaA;
        if (stabilityFactor >= 1) {
            boundApplicable = false;
            boundNote = `Warunek κ(A)·(||ΔA||/||A||) < 1 nie jest spełniony (wartość = ${stabilityFactor.toFixed(4)} ≥ 1) — zaburzenie macierzy A jest zbyt duże dla klasycznego oszacowania teoretycznego.`;
        } else {
            const inputRelSum =
                normDeltaB > 0 && normB > 1e-15
                    ? relDeltaA + relDeltaB
                    : relDeltaA;
            if (normDeltaB > 0 && normB <= 1e-15) {
                boundApplicable = false;
                boundNote =
                    "Wektor b jest zerowy — względne oszacowanie dla łącznego zaburzenia A i b nie jest zdefiniowane.";
            } else {
                theoreticalBound =
                    (condA / (1 - stabilityFactor)) * inputRelSum;
                theoreticalAbsBound =
                    normX > 1e-15 ? theoreticalBound * normX : null;
            }
        }
    }

    const withinTheoreticalBound =
        theoreticalBound !== null && relError !== null
            ? relError <= theoreticalBound + 1e-12
            : null;

    const boundUtilization =
        theoreticalBound !== null &&
        theoreticalBound > 1e-15 &&
        relError !== null
            ? relError / theoreticalBound
            : null;

    const components: PerturbationComponentError[] = xBase.map((xb, i) => {
        const xp = xPerturbed[i]!;
        const ae = Math.abs(xp - xb);
        const re = Math.abs(xb) > 1e-15 ? ae / Math.abs(xb) : null;
        return {
            index: i + 1,
            xBase: xb,
            xPerturbed: xp,
            absError: ae,
            relError: re,
        };
    });

    return {
        normType,
        normA,
        normAInv,
        condA,
        conditioningLevel: classifyConditioning(condA),
        normB,
        normDeltaA,
        normDeltaB,
        relDeltaA,
        relDeltaB,
        hasPerturbation,
        xBase,
        xPerturbed,
        normX,
        absError,
        relError,
        theoreticalBound,
        theoreticalAbsBound,
        boundApplicable,
        boundNote,
        withinTheoreticalBound,
        boundUtilization,
        components,
    };
}
