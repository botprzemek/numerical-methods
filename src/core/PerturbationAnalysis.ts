import { findPivotRow } from "@/core/MatrixUtils";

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
    if (v.length === 0) {
        return 0;
    }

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
    if (n === 0) {
        return 0;
    }

    if (normType === "1") {
        const colIndices = Array.from({ length: A[0]!.length }, (_, j) => j);
        return Math.max(
            0,
            ...colIndices.map((j) =>
                A.reduce((sum, row) => sum + Math.abs(row[j]!), 0),
            ),
        );
    }

    return Math.max(
        0,
        ...A.map((row) => row.reduce((sum, v) => sum + Math.abs(v), 0)),
    );
}

export function solveLinearSystem(A: number[][], b: number[]): number[] | null {
    const n = A.length;
    if (n === 0 || b.length !== n || A.some((row) => row.length !== n)) {
        return null;
    }

    const M = A.map((row) => [...row]);
    const rhs = [...b];

    for (let k = 0; k < n; k++) {
        const maxRow = findPivotRow(M, k);
        const maxVal = Math.abs(M[maxRow]![k]!);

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
        const maxRow = findPivotRow(aug, k);
        const maxVal = Math.abs(aug[maxRow]![k]!);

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
        theoreticalAbsBound = normAInv * normDeltaB;
        if (normB > 1e-15) {
            theoreticalBound = condA * relDeltaB;
        } else {
            boundApplicable = false;
            boundNote =
                "Wektor b jest zerowy — względne oszacowanie teoretyczne (||Δb|| / ||b||) nie jest zdefiniowane.";
        }
    } else {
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
    th13AbsLower: number;
    th13AbsUpper: number;
    th13RelLower: number | null;
    th13RelUpper: number | null;
    normG: number | null;
    stepDiff: number | null;
    th18AbsUpper: number | null;
    th18Applicable: boolean;
    th18Note: string | null;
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
        if (D.some((row, i) => Math.abs(row[i]!) < 1e-12)) return null;
        return D.map((row, i) => {
            const dii = row[i]!;
            return row.map((_, j) =>
                i !== j ? -(L[i]![j]! + U[i]![j]!) / dii : 0,
            );
        });
    }

    if (method === "gauss-seidel") {
        const Q = D.map((row, i) => row.map((v, j) => v + L[i]![j]!));
        const QInv = invertMatrix(Q);
        if (!QInv) return null;
        const negU = U.map((row) => row.map((v) => -v));
        return multiplyMatrices(QInv, negU);
    }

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

    const r = A.map(
        (row, i) =>
            b[i]! - row.reduce((ax, val, j) => ax + val * xApprox[j]!, 0),
    );
    const normR = vectorNorm(r, normType);

    const th13AbsLower = normA > 0 ? normR / normA : 0;
    const th13AbsUpper = normAInv * normR;
    const th13RelLower =
        normB > 1e-15 && condA > 0 ? (1 / condA) * (normR / normB) : null;
    const th13RelUpper = normB > 1e-15 ? condA * (normR / normB) : null;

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

    let th18AbsUpper: number | null = null;
    let th18Applicable = false;
    let th18Note: string | null = null;

    if (normG === null) {
        th18Note =
            "Nie można wyznaczyć macierzy iteracji G (osobliwa macierz Q).";
    } else if (normG >= 1) {
        th18Note = `||G|| = ${normG.toFixed(4)} ≥ 1 w wybranej normie — twierdzenie 18 nie gwarantuje oszacowania z góry (wymagane ||G|| < 1).`;
    } else if (stepDiff === null) {
        th18Note =
            "Brak poprzedniego przybliżenia x^(k-1) do obliczenia ||x^(k) - x^(k-1)||.";
    } else {
        th18Applicable = true;
        th18AbsUpper = (normG / (1 - normG)) * stepDiff;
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
        th13AbsLower,
        th13AbsUpper,
        th13RelLower,
        th13RelUpper,
        normG,
        stepDiff,
        th18AbsUpper,
        th18Applicable,
        th18Note,
    };
}
