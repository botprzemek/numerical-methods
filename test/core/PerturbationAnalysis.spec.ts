import { expect } from "chai";
import {
    analyzeIterativeErrorBounds,
    analyzePerturbation,
    computeConditionNumber,
    computeIterationMatrixG,
    invertMatrix,
    matrixNorm,
    solveLinearSystem,
    vectorNorm,
} from "@/core/PerturbationAnalysis";

describe("PerturbationAnalysis", () => {
    describe("Norms, inversion, and condition number", () => {
        it("should compute infinity and 1-norms for vectors and matrices accurately", () => {
            expect(vectorNorm([1, -5, 3], "inf")).to.equal(5);
            expect(vectorNorm([1, -5, 3], "1")).to.equal(9);

            const A = [
                [1, -2],
                [3, 4],
            ];
            expect(matrixNorm(A, "inf")).to.equal(7); // max(|1|+|-2|, |3|+|4|) = 7
            expect(matrixNorm(A, "1")).to.equal(6); // max(|1|+|3|, |-2|+|4|) = 6
        });

        it("should invert a non-singular matrix and return null for a singular matrix", () => {
            const A = [
                [4, 7],
                [2, 6],
            ];
            const inv = invertMatrix(A);
            expect(inv).to.not.be.null;
            expect(inv![0]![0]).to.be.closeTo(0.6, 1e-12);
            expect(inv![0]![1]).to.be.closeTo(-0.7, 1e-12);
            expect(inv![1]![0]).to.be.closeTo(-0.2, 1e-12);
            expect(inv![1]![1]).to.be.closeTo(0.4, 1e-12);

            expect(
                invertMatrix([
                    [1, 2],
                    [2, 4],
                ]),
            ).to.be.null;
        });

        it("should compute condition number κ(A) = ||A|| · ||A^-1||", () => {
            // Identity matrix has κ(I) = 1
            const idCond = computeConditionNumber(
                [
                    [1, 0],
                    [0, 1],
                ],
                "inf",
            );
            expect(idCond).to.not.be.null;
            expect(idCond!.condA).to.be.closeTo(1, 1e-12);

            // Classic ill-conditioned 2x2 matrix
            const ill = computeConditionNumber(
                [
                    [1, 1],
                    [1, 1.0001],
                ],
                "inf",
            );
            expect(ill).to.not.be.null;
            expect(ill!.condA).to.be.greaterThan(40000);
        });

        it("should solve Ax = b in full precision", () => {
            const x = solveLinearSystem(
                [
                    [2, 1, -1],
                    [-3, -1, 2],
                    [-2, 1, 2],
                ],
                [8, -11, -3],
            );
            expect(x).to.not.be.null;
            expect(x![0]).to.be.closeTo(2, 1e-12);
            expect(x![1]).to.be.closeTo(3, 1e-12);
            expect(x![2]).to.be.closeTo(-1, 1e-12);
        });
    });

    describe("analyzePerturbation()", () => {
        it("should satisfy theoretical upper bound for vector b perturbation", () => {
            const A = [
                [4, -1, 1],
                [-1, 4, -2],
                [1, -2, 4],
            ];
            const b = [1, 9, -7];
            const deltaA = [
                [0, 0, 0],
                [0, 0, 0],
                [0, 0, 0],
            ];
            const deltaB = [0.05, -0.02, 0.01];

            const res = analyzePerturbation({
                A,
                b,
                deltaA,
                deltaB,
                normType: "inf",
            });
            expect("error" in res).to.equal(false);
            if ("error" in res) return;

            expect(res.hasPerturbation).to.equal(true);
            expect(res.boundApplicable).to.equal(true);
            expect(res.theoreticalBound).to.be.a("number");
            expect(res.relError).to.be.a("number");
            expect(res.withinTheoreticalBound).to.equal(true);
            expect(res.relError!).to.be.at.most(res.theoreticalBound! + 1e-12);
            expect(res.components).to.have.lengthOf(3);
        });

        it("should satisfy general theoretical bound for simultaneous A and b perturbation", () => {
            const A = [
                [10, 1],
                [1, 10],
            ];
            const b = [11, 11];
            const deltaA = [
                [0.05, -0.02],
                [0.01, 0.03],
            ];
            const deltaB = [0.02, -0.01];

            const res = analyzePerturbation({
                A,
                b,
                deltaA,
                deltaB,
                normType: "1",
            });
            expect("error" in res).to.equal(false);
            if ("error" in res) return;

            expect(res.boundApplicable).to.equal(true);
            expect(res.withinTheoreticalBound).to.equal(true);
            expect(res.relError!).to.be.at.most(res.theoreticalBound! + 1e-12);
        });

        it("should report when κ(A)·(||ΔA||/||A||) >= 1 makes classical bound inapplicable", () => {
            const A = [
                [1, 1],
                [1, 1.0001],
            ];
            const b = [2, 2.0001];
            const deltaA = [
                [0.01, 0],
                [0, 0],
            ];
            const deltaB = [0, 0];

            const res = analyzePerturbation({
                A,
                b,
                deltaA,
                deltaB,
                normType: "inf",
            });
            expect("error" in res).to.equal(false);
            if ("error" in res) return;

            expect(res.conditioningLevel).to.equal("poor");
            expect(res.boundApplicable).to.equal(false);
            expect(res.theoreticalBound).to.be.null;
            expect(res.boundNote).to.be.a("string").and.include("κ(A)");
        });

        it("should return an error for a singular matrix A", () => {
            const res = analyzePerturbation({
                A: [
                    [1, 2],
                    [2, 4],
                ],
                b: [3, 6],
                deltaA: [
                    [0, 0],
                    [0, 0],
                ],
                deltaB: [0.01, 0],
            });
            expect("error" in res).to.equal(true);
        });
    });

    describe("analyzeIterativeErrorBounds() (Tw. 13 & Tw. 18)", () => {
        it("should satisfy Tw. 13 lower and upper bounds and Tw. 18 upper bound for Jacobi", () => {
            // Przykład 5 z podręcznika: 4x - y = 2, -x + 4y - z = 6, -y - 4z = 2
            const A = [
                [4, -1, 0],
                [-1, 4, -1],
                [0, -1, -4],
            ];
            const b = [2, 6, 2];
            const xPrev = [0, 0, 0];
            const xApprox = [0.5, 1.5, -0.5];

            const G = computeIterationMatrixG(A, "jacobi");
            expect(G).to.not.be.null;
            expect(matrixNorm(G!, "inf")).to.be.closeTo(0.5, 1e-12);

            const res = analyzeIterativeErrorBounds({
                A,
                b,
                xApprox,
                xPrev,
                method: "jacobi",
                normType: "inf",
            });
            expect("error" in res).to.equal(false);
            if ("error" in res) return;

            expect(res.actualRelError).to.be.a("number");
            expect(res.th13RelLower!).to.be.at.most(
                res.actualRelError! + 1e-12,
            );
            expect(res.actualRelError!).to.be.at.most(
                res.th13RelUpper! + 1e-12,
            );

            expect(res.th18Applicable).to.equal(true);
            expect(res.actualAbsError!).to.be.at.most(
                res.th18AbsUpper! + 1e-12,
            );
        });

        it("should match Gauss-Seidel and SOR(ω=1) iteration matrices G", () => {
            const A = [
                [3, -1, 1],
                [1, -4, 1],
                [0, -1, -2],
            ];
            const gGS = computeIterationMatrixG(A, "gauss-seidel");
            const gSOR1 = computeIterationMatrixG(A, "sor", 1);

            expect(gGS).to.not.be.null;
            expect(gSOR1).to.not.be.null;
            for (let i = 0; i < 3; i++) {
                for (let j = 0; j < 3; j++) {
                    expect(gSOR1![i]![j]!).to.be.closeTo(gGS![i]![j]!, 1e-12);
                }
            }
        });
    });
});
