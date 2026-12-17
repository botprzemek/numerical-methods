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

export type IterativeMethodType = "jacobi" | "gauss-seidel" | "sor";

export interface IterativeErrorBoundsResult {
    normType: MatrixNormType;
    normA: number;
    normAInv: number;
    condA: number;
    normB: number;
    normR: number;
    actualAbsError: number | null;
    actualRelError: number | null;
    // Tw. 13 (independent of method, lower and upper)
    tw13AbsLower: number;
    tw13AbsUpper: number;
    tw13RelLower: number | null;
    tw13RelUpper: number | null;
    // Tw. 18 (upper bound, dependent on Q and G = I - Q^-1 A)
    normG: number | null;
    stepDiff: number | null;
    tw18AbsUpper: number | null;
    tw18Applicable: boolean;
    tw18Note: string | null;
}

function multiplyMatrices(A: number[][], B: number[][]): number[][] {
    const n = A.length;
    const C: number[][] = Array.from({ length: n }, () =>
        new Array<number>(n).fill(0),
    );
    for (let i = 0; i < n; i++) {
        for (let k = 0; k < n; k++) {
            const aik = A[i]![k]!;
            if (aik === 0) continue;
            for (let j = 0; j < n; j++) {
                C[i]![j]! += aik * B[k]![j]!;
            }
        }
    }
    return C;
}

export function computeIterationMatrixG(
    A: number[][],
    method: IterativeMethodType,
    omega = 1,
): number[][] | null {
    const n = A.length;
    if (n === 0 || A.some((r) => r.length !== n)) return null;

    // A = L + D + U
    const D: number[][] = Array.from({ length: n }, () =>
        new Array<number>(n).fill(0),
    );
    const L: number[][] = Array.from({ length: n }, () =>
        new Array<number>(n).fill(0),
    );
    const U: number[][] = Array.from({ length: n }, () =>
        new Array<number>(n).fill(0),
    );

    for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
            const val = A[i]![j]!;
            if (i === j) D[i]![j] = val;
            else if (i > j) L[i]![j] = val;
            else U[i]![j] = val;
        }
    }

    if (method === "jacobi") {
        // Q = D, G = -D^-1 (L + U)
        const G: number[][] = Array.from({ length: n }, () =>
            new Array<number>(n).fill(0),
        );
        for (let i = 0; i < n; i++) {
            const dii = D[i]![i]!;
            if (Math.abs(dii) < 1e-12) return null;
            for (let j = 0; j < n; j++) {
                if (i !== j) {
                    G[i]![j] = -(L[i]![j]! + U[i]![j]!) / dii;
                }
            }
        }
        return G;
    }

    if (method === "gauss-seidel") {
        // Q = D + L, G = -(D + L)^-1 U
        const Q = D.map((row, i) => row.map((v, j) => v + L[i]![j]!));
        const QInv = invertMatrix(Q);
        if (!QInv) return null;
        const negU = U.map((row) => row.map((v) => -v));
        return multiplyMatrices(QInv, negU);
    }

    // SOR: Q = (1/ω)(D + ωL), G = (D + ωL)^-1 (-ωU + (1 - ω)D)
    const DPlusOmegaL = D.map((row, i) =>
        row.map((v, j) => v + omega * L[i]![j]!),
    );
    const inv = invertMatrix(DPlusOmegaL);
    if (!inv) return null;
    const rhs = U.map((row, i) =>
        row.map((v, j) => -omega * v + (1 - omega) * D[i]![j]!),
    );
    return multiplyMatrices(inv, rhs);
}

export function analyzeIterativeErrorBounds(params: {
    A: number[][];
    b: number[];
    xApprox: number[];
    xPrev?: number[];
    method: IterativeMethodType;
    omega?: number;
    normType?: MatrixNormType;
}): IterativeErrorBoundsResult | { error: string } {
    const {
        A,
        b,
        xApprox,
        xPrev,
        method,
        omega = 1,
        normType = "inf",
    } = params;
    const n = A.length;
    if (n === 0 || b.length !== n || xApprox.length !== n) {
        return { error: "Błąd: Niespójne wymiary macierzy A i wektorów." };
    }

    const condInfo = computeConditionNumber(A, normType);
    if (!condInfo) {
        return {
            error: "Błąd: Macierz A jest osobliwa — nie można obliczyć κ(A) ani oszacowań błędu.",
        };
    }

    const { normA, normAInv, condA } = condInfo;
    const normB = vectorNorm(b, normType);

    // Residual r = b - A * xApprox
    const r = new Array<number>(n).fill(0);
    for (let i = 0; i < n; i++) {
        let ax = 0;
        for (let j = 0; j < n; j++) {
            ax += A[i]![j]! * xApprox[j]!;
        }
        r[i] = b[i]! - ax;
    }
    const normR = vectorNorm(r, normType);

    const tw13AbsLower = normA > 0 ? normR / normA : 0;
    const tw13AbsUpper = normAInv * normR;
    const tw13RelLower =
        normB > 1e-15 && condA > 0 ? (1 / condA) * (normR / normB) : null;
    const tw13RelUpper = normB > 1e-15 ? condA * (normR / normB) : null;

    let actualAbsError: number | null = null;
    let actualRelError: number | null = null;
    const xExact = solveLinearSystem(A, b);
    if (xExact) {
        const diffExact = xApprox.map((v, i) => v - xExact[i]!);
        actualAbsError = vectorNorm(diffExact, normType);
        const normX = vectorNorm(xExact, normType);
        actualRelError = normX > 1e-15 ? actualAbsError / normX : null;
    }

    const G = computeIterationMatrixG(A, method, omega);
    const normG = G ? matrixNorm(G, normType) : null;
    const stepDiff =
        xPrev && xPrev.length === n
            ? vectorNorm(
                  xApprox.map((v, i) => v - xPrev[i]!),
                  normType,
              )
            : null;

    let tw18AbsUpper: number | null = null;
    let tw18Applicable = false;
    let tw18Note: string | null = null;

    if (normG === null) {
        tw18Note =
            "Nie można wyznaczyć macierzy iteracji G (osobliwa macierz Q).";
    } else if (normG >= 1) {
        tw18Note = `||G|| = ${normG.toFixed(4)} ≥ 1 w wybranej normie — twierdzenie 18 nie gwarantuje oszacowania z góry (wymagane ||G|| < 1).`;
    } else if (stepDiff === null) {
        tw18Note =
            "Brak poprzedniego przybliżenia x^(k-1) do obliczenia ||x^(k) - x^(k-1)||.";
    } else {
        tw18Applicable = true;
        tw18AbsUpper = (normG / (1 - normG)) * stepDiff;
    }

    return {
        normType,
        normA,
        normAInv,
        condA,
        normB,
        normR,
        actualAbsError,
        actualRelError,
        tw13AbsLower,
        tw13AbsUpper,
        tw13RelLower,
        tw13RelUpper,
        normG,
        stepDiff,
        tw18AbsUpper,
        tw18Applicable,
        tw18Note,
    };
}
