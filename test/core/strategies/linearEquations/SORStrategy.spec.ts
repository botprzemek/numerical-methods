import { expect } from "chai";
import { GaussSeidelStrategy } from "@/core/strategies/linearEquations/GaussSeidel";
import { SORStrategy } from "@/core/strategies/linearEquations/SOR";
import { isCalculationError, type CalculationError } from "@/types";

describe("SORStrategy", () => {
    let strategy: SORStrategy;

    beforeEach(() => {
        strategy = new SORStrategy();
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
            expect(strategy.id).to.equal("sor");
            expect(strategy.name).to.equal("Metoda nadrelaksacji (SOR)");
            expect(strategy.description).to.be.a("string").that.is.not.empty;
        });

        it("should return required parameters with exact default values including omega", () => {
            const params = strategy.getRequiredParams();
            expect(params).to.be.an("array").with.lengthOf(6);

            const [
                matrixA,
                vectorB,
                initialGuess,
                omega,
                tolerance,
                maxIterations,
            ] = params;

            expect(matrixA.name).to.equal("matrixA");
            expect(matrixA.type).to.equal("matrix");

            expect(vectorB.name).to.equal("vectorB");

            expect(initialGuess.name).to.equal("initialGuess");

            expect(omega.name).to.equal("omega");
            expect(omega.type).to.equal("number");
            expect(omega.defaultValue).to.equal(1.25);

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

        it("should return error when omega is <= 0 or >= 2", () => {
            const resNegative = strategy.execute({
                matrixA: "4, 1\n1, 4",
                vectorB: "1, 2",
                omega: 0,
            });
            expect(isCalculationError(resNegative)).to.equal(true);
            expect((resNegative as CalculationError).error).to.include("ω");

            const resTooLarge = strategy.execute({
                matrixA: "4, 1\n1, 4",
                vectorB: "1, 2",
                omega: 2.1,
            });
            expect(isCalculationError(resTooLarge)).to.equal(true);
            expect((resTooLarge as CalculationError).error).to.include("ω");
        });

        it("should return error when diagonal zeros cannot be eliminated by row reordering", () => {
            const result = strategy.execute({
                matrixA: "0, 2\n0, 4",
                vectorB: "3, 6",
            });

            expect(isCalculationError(result)).to.equal(true);
            expect((result as CalculationError).error).to.include("przekątnej");
        });

        it("should return error when method diverges", () => {
            const result = strategy.execute({
                matrixA: [
                    [1, 10],
                    [10, 1],
                ],
                vectorB: [11, 11],
                omega: 1.5,
                maxIterations: 50,
            });

            expect(isCalculationError(result)).to.equal(true);
            expect((result as CalculationError).error).to.include("rozbieżna");
        });
    });

    describe("execute() - Mathematical Logic and Accuracy", () => {
        it("should solve default 3x3 system with high precision using SOR", () => {
            const result = solve({
                matrixA: [
                    [4, -1, 1],
                    [-1, 4, -2],
                    [1, -2, 4],
                ],
                vectorB: [1, 9, -7],
                initialGuess: [0, 0, 0],
                omega: 1.15,
                tolerance: 0.0001,
            });

            expect(result.value).to.deep.equal([1, 2, -1]);
            expect(result.converged).to.equal(true);
            expect(result.omega).to.equal(1.15);
            expect(result.iterations).to.be.an("array");
            expect(result.iterations!.length).to.be.greaterThan(0);
        });

        it("should match Gauss-Seidel when omega = 1", () => {
            const gsStrategy = new GaussSeidelStrategy();
            const matrixA = [
                [4, -1, 1],
                [-1, 4, -2],
                [1, -2, 4],
            ];
            const vectorB = [1, 9, -7];

            const sorResult = solve({
                matrixA,
                vectorB,
                omega: 1.0,
                tolerance: 0.0001,
            });

            const gsResult = gsStrategy.execute({
                matrixA,
                vectorB,
                tolerance: 0.0001,
            });

            expect(isCalculationError(gsResult)).to.equal(false);
            if (!isCalculationError(gsResult)) {
                expect(sorResult.totalIterations).to.equal(
                    gsResult.totalIterations,
                );
                expect(sorResult.value).to.deep.equal(gsResult.value);
            }
        });

        it("should reorder equations when a zero appears on the diagonal and preserve the solution", () => {
            const result = solve({
                matrixA: [
                    [0, 1, 5],
                    [5, 1, 0],
                    [1, 5, 1],
                ],
                vectorB: [-3, 7, 10],
                omega: 1.1,
                tolerance: 0.0001,
            });

            expect(result.value).to.deep.equal([1, 2, -1]);
            expect(result.converged).to.equal(true);
            expect(result.isDiagonallyDominant).to.equal(true);
            expect(result.rowsReordered).to.equal(true);
            expect(result.rowOrder).to.deep.equal([2, 3, 1]);
            expect(result.message).to.be.a("string").and.include("2, 3, 1");
        });
    });
});
