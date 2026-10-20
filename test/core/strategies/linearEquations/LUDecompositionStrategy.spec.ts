import { expect } from "chai";
import { LUDecompositionStrategy } from "@/core/strategies/linearEquations/LUDecomposition";

describe("LUDecompositionStrategy", () => {
    let strategy: LUDecompositionStrategy;

    beforeEach(() => {
        strategy = new LUDecompositionStrategy();
    });

    describe("Basic properties and getRequiredParams", () => {
        it("should have correct ID, name, and description", () => {
            expect(strategy.id).to.equal("lu-decomposition");
            expect(strategy.name).to.equal("Rozkład LU");
            expect(strategy.description).to.be.a("string").that.is.not.empty;
        });

        it("should return required parameters with expected structure and default values", () => {
            const params = strategy.getRequiredParams();
            expect(params).to.be.an("array").with.lengthOf(2);

            const [matrixAParam, vectorsBParam] = params;

            expect(matrixAParam.name).to.equal("matrixA");
            expect(matrixAParam.type).to.equal("matrix");
            expect(matrixAParam.defaultValue).to.deep.equal([
                [2, -1, 1],
                [3, 3, 9],
                [3, 3, 5],
            ]);

            expect(vectorsBParam.name).to.equal("vectorsB");
            expect(vectorsBParam.type).to.equal("matrix");
            expect(vectorsBParam.defaultValue).to.deep.equal([
                [1, 0, 4],
                [2, 1, 0],
            ]);
        });
    });

    describe("execute() - Validation and Input Edge Cases", () => {
        it("should return error message for non-square matrix A", () => {
            const result = strategy.execute({
                matrixA: "1, 2, 3\n4, 5, 6",
                vectorsB: "1, 2",
            });

            expect(result.value).to.be.a("string");
            expect(result.value as string).to.include("Błąd:");
        });

        it("should return error message when vector b dimension does not match matrix A", () => {
            const result = strategy.execute({
                matrixA: "2, 1\n1, 2",
                vectorsB: "1, 2, 3",
            });

            expect(result.value).to.be.a("string");
            expect(result.value as string).to.include("Błąd:");
        });

        it("should return error message when input data format is invalid or malformed", () => {
            const result = strategy.execute({
                matrixA: null,
                vectorsB: "invalid",
            });

            expect(result).to.deep.equal({
                value: "Nieprawidłowy format danych wejściowych.",
            });
        });

        it("should return error when principal minor determinant is 0 without pivoting", () => {
            const result = strategy.execute({
                matrixA: "0, 1\n1, 1",
                vectorsB: "1, 2",
            });

            expect(result.value).to.be.a("string");
            expect(result.value as string).to.include(
                "wymagany wybór elementu głównego",
            );
        });
    });

    describe("execute() - Mathematical Logic and Decomposition", () => {
        it("should correctly compute LU decomposition and solve 3x3 system", () => {
            const result = strategy.execute({
                matrixA: [
                    [2, -1, 1],
                    [3, 3, 9],
                    [3, 3, 5],
                ],
                vectorsB: [[1, 0, 4]],
            });

            expect(result.value).to.be.an("array");
            expect(result.value).to.deep.equal([[1.6667, 1.3333, -1]]);

            expect(result.iterations).to.be.an("array").with.lengthOf(1);
            const decomposition = result.iterations![0];

            expect(decomposition.L).to.deep.equal([
                [1, 0, 0],
                [1.5, 1, 0],
                [1.5, 1, 1],
            ]);

            expect(decomposition.U).to.deep.equal([
                [2, -1, 1],
                [0, 4.5, 7.5],
                [0, 0, -4],
            ]);

            expect(decomposition.solutions).to.have.lengthOf(1);
            expect(decomposition.solutions[0].y).to.deep.equal([1, -1.5, 4]);
            expect(decomposition.solutions[0].x).to.deep.equal([
                1.6667, 1.3333, -1,
            ]);
        });

        it("should correctly solve a 2x2 system of linear equations", () => {
            const result = strategy.execute({
                matrixA: [
                    [4, 3],
                    [2, 1],
                ],
                vectorsB: [[10, 4]],
            });

            expect(result.value).to.deep.equal([[1, 2]]);
        });

        it("should solve system with multiple right-hand side vectors (multiple b vectors)", () => {
            const result = strategy.execute({
                matrixA: [
                    [4, 3],
                    [2, 1],
                ],
                vectorsB: [
                    [10, 4],
                    [7, 3],
                ],
            });

            expect(result.value).to.deep.equal([
                [1, 2],
                [1, 1],
            ]);
        });
    });
});
