import { expect } from "chai";
import { GaussEliminationStrategy } from "@/core/strategies/linearEquations/GaussElimination";
import { isCalculationError, type CalculationError } from "@/types";

describe("GaussEliminationStrategy", () => {
    let strategy: GaussEliminationStrategy;

    beforeEach(() => {
        strategy = new GaussEliminationStrategy();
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
            expect(strategy.id).to.equal("gauss-elimination");
            expect(strategy.name).to.equal("Eliminacja Gaussa");
            expect(strategy.description).to.be.a("string").that.is.not.empty;
        });

        it("should return required parameters with exact default values", () => {
            const params = strategy.getRequiredParams();
            expect(params).to.be.an("array").with.lengthOf(2);

            const [matrixAParam, vectorBParam] = params;

            expect(matrixAParam.name).to.equal("matrixA");
            expect(matrixAParam.type).to.equal("matrix");
            expect(matrixAParam.defaultValue).to.deep.equal([
                [2, 1, -1],
                [-3, -1, 2],
                [-2, 1, 2],
            ]);

            expect(vectorBParam.name).to.equal("vectorB");
            expect(vectorBParam.type).to.equal("matrix");
            expect(vectorBParam.defaultValue).to.deep.equal([8, -11, -3]);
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
                matrixA: "1, 2\n3, 4",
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

        it("should return error when system is singular or near singular (zero pivot)", () => {
            const result = strategy.execute({
                matrixA: "1, 2\n2, 4",
                vectorB: "3, 6",
            });

            expect(isCalculationError(result)).to.equal(true);
            expect((result as CalculationError).error).to.include("osobliwa");
        });

        it("should return error when a field is empty", () => {
            const result = strategy.execute({
                matrixA: "1, \n0, 1",
                vectorB: "1, 2",
            });

            expect(isCalculationError(result)).to.equal(true);
            expect((result as CalculationError).error).to.include("Błąd:");
        });
    });

    describe("execute() - Elimination Steps and Mathematical Accuracy", () => {
        it("should solve default 3x3 system using partial pivoting and forward elimination", () => {
            const result = solve({
                matrixA: [
                    [2, 1, -1],
                    [-3, -1, 2],
                    [-2, 1, 2],
                ],
                vectorB: [8, -11, -3],
            });

            expect(result.value).to.be.an("array");
            expect(result.value).to.deep.equal([2, 3, -1]);

            expect(result.iterations).to.be.an("array").with.lengthOf(3);

            const step1 = result.iterations![0];
            expect(step1.type).to.equal("elimination");
            expect(step1.step).to.equal(1);
            expect(step1.desc).to.equal("Eliminacja dla kolumny 1");

            const backSubStep = result.iterations![2];
            expect(backSubStep.type).to.equal("back-substitution");
            expect(backSubStep.desc).to.equal(
                "Postępowanie wstecz (rozwiązanie układu trójkątnego)",
            );
        });

        it("should handle partial pivoting correctly when pivot element is initially 0", () => {
            const result = solve({
                matrixA: [
                    [0, 2],
                    [3, 1],
                ],
                vectorB: [4, 5],
            });

            expect(result.value).to.deep.equal([1, 2]);
        });
    });
});
