import { expect } from "chai";
import { GaussSeidelStrategy } from "@/core/strategies/linearEquations/GaussSeidel";
import { isCalculationError, type CalculationError } from "@/types";

describe("GaussSeidelStrategy", () => {
    let strategy: GaussSeidelStrategy;

    beforeEach(() => {
        strategy = new GaussSeidelStrategy();
    });

    const solve = (params: Record<string, any>) => {
        const result = strategy.execute(params);
        if (isCalculationError(result)) {
            throw new Error(result.error);
        }
        return result;
    };

    describe("Basic properties and getRequiredParams", () => {
        it("should have correct ID, name, and description", () => {
            expect(strategy.id).to.equal("gauss-seidel");
            expect(strategy.name).to.equal("Metoda Gaussa-Seidla");
            expect(strategy.description).to.be.a("string").that.is.not.empty;
        });

        it("should return required parameters with exact default values", () => {
            const params = strategy.getRequiredParams();
            expect(params).to.be.an("array").with.lengthOf(5);

            const [matrixA, vectorB, initialGuess, tolerance, maxIterations] =
                params;

            expect(matrixA.name).to.equal("matrixA");
            expect(matrixA.type).to.equal("matrix");
            expect(matrixA.defaultValue).to.deep.equal([
                [4, -1, 1],
                [-1, 4, -2],
                [1, -2, 4],
            ]);

            expect(vectorB.name).to.equal("vectorB");
            expect(vectorB.defaultValue).to.deep.equal([1, 9, -7]);

            expect(initialGuess.name).to.equal("initialGuess");
            expect(initialGuess.defaultValue).to.deep.equal([0, 0, 0]);

            expect(tolerance.name).to.equal("tolerance");
            expect(tolerance.defaultValue).to.equal(0.0001);

            expect(maxIterations.name).to.equal("maxIterations");
            expect(maxIterations.defaultValue).to.equal(50);
        });
    });

    describe("execute() - Validation and Input Edge Cases", () => {
        it("should return error message when matrix A is not square", () => {
            const result = strategy.execute({
                matrixA: "1, 2, 3\n4, 5, 6",
                vectorB: "1, 2",
            });

            expect(isCalculationError(result)).to.equal(true);
            expect((result as CalculationError).error).to.include("Błąd:");
        });

        it("should return error message when vector b length is invalid", () => {
            const result = strategy.execute({
                matrixA: "4, 1\n1, 4",
                vectorB: "1, 2, 3",
            });

            expect(isCalculationError(result)).to.equal(true);
            expect((result as CalculationError).error).to.include("Błąd:");
        });

        it("should return syntax error on malformed input data", () => {
            const result = strategy.execute({
                matrixA: undefined,
                vectorB: "1, 2",
            });

            expect(result).to.deep.equal({
                error: "Nieprawidłowy format danych wejściowych.",
            });
        });

        it("should return error when diagonal zeros cannot be eliminated by row reordering", () => {
            const result = strategy.execute({
                matrixA: "0, 2\n0, 4",
                vectorB: "3, 6",
            });

            expect(isCalculationError(result)).to.equal(true);
            expect((result as CalculationError).error).to.include("przekątnej");
        });

        it("should return error when initialGuess dimension does not match n", () => {
            const result = strategy.execute({
                matrixA: "4, 1\n1, 4",
                vectorB: "1, 2",
                initialGuess: "0, 0, 0",
            });

            expect(isCalculationError(result)).to.equal(true);
            expect((result as CalculationError).error).to.include("x0");
        });

        it("should return error when tolerance is non-positive", () => {
            const result = strategy.execute({
                matrixA: "4, 1\n1, 4",
                vectorB: "1, 2",
                tolerance: 0,
            });

            expect(isCalculationError(result)).to.equal(true);
            expect((result as CalculationError).error).to.include("Tolerancja");
        });

        it("should return error when method diverges", () => {
            const result = strategy.execute({
                matrixA: [
                    [1, 10],
                    [10, 1],
                ],
                vectorB: [11, 11],
                maxIterations: 50,
            });

            expect(isCalculationError(result)).to.equal(true);
            expect((result as CalculationError).error).to.include("rozbieżna");
        });
    });

    describe("execute() - Mathematical Logic and Accuracy", () => {
        it("should solve default 3x3 system with high precision", () => {
            const result = solve({
                matrixA: [
                    [4, -1, 1],
                    [-1, 4, -2],
                    [1, -2, 4],
                ],
                vectorB: [1, 9, -7],
                initialGuess: [0, 0, 0],
                tolerance: 0.0001,
            });

            expect(result.value).to.deep.equal([1, 2, -1]);
            expect(result.converged).to.equal(true);
            expect(result.isDiagonallyDominant).to.equal(true);
            expect(result.iterations).to.be.an("array");
            expect(result.iterations!.length).to.be.greaterThan(0);

            // Chart data should be generated properly
            expect(result.chartData).to.exist;
            expect(result.chartData?.data.datasets).to.have.lengthOf(3);
        });

        it("should solve 2x2 system accurately", () => {
            const result = solve({
                matrixA: [
                    [5, -2],
                    [1, 4],
                ],
                vectorB: [7, 10],
                tolerance: 0.0001,
            });

            // 5x - 2y = 7
            // x + 4y = 10
            // x = (10 - 4y) => 5(10 - 4y) - 2y = 7 => 50 - 22y = 7 => 22y = 43 => y ≈ 1.9545, x ≈ 2.1818
            expect(result.converged).to.equal(true);
            const val = result.value as number[];
            expect(val[0]).to.be.closeTo(2.1818, 1e-3);
            expect(val[1]).to.be.closeTo(1.9545, 1e-3);
        });

        it("should reorder equations when a zero appears on the diagonal and preserve the solution", () => {
            const result = solve({
                matrixA: [
                    [0, 2],
                    [2, 4],
                ],
                vectorB: [3, 6],
                tolerance: 0.0001,
            });

            expect(result.value).to.deep.equal([0, 1.5]);
            expect(result.converged).to.equal(true);
            expect(result.rowsReordered).to.equal(true);
            expect(result.rowOrder).to.deep.equal([2, 1]);
            expect(result.message).to.be.a("string").and.include("2, 1");
        });
    });
});
