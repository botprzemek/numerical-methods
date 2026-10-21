import { expect } from "chai";
import { LUDecompositionStrategy } from "@/core/strategies/linearEquations/LUDecomposition";
import { isCalculationError, type CalculationError } from "@/types";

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
        const expectError = (
            result: ReturnType<LUDecompositionStrategy["execute"]>,
            fragment: string,
        ) => {
            expect(isCalculationError(result)).to.equal(true);
            expect((result as CalculationError).error).to.include(fragment);
        };

        it("should return error message for non-square matrix A", () => {
            const result = strategy.execute({
                matrixA: "1, 2, 3\n4, 5, 6",
                vectorsB: "1, 2",
            });

            expectError(result, "Błąd:");
        });

        it("should return error message when vector b dimension does not match matrix A", () => {
            const result = strategy.execute({
                matrixA: "2, 1\n1, 2",
                vectorsB: "1, 2, 3",
            });

            expectError(result, "Błąd:");
        });

        it("should return error message when input data format is invalid or malformed", () => {
            const result = strategy.execute({
                matrixA: null,
                vectorsB: "invalid",
            });

            expect(result).to.deep.equal({
                error: "Nieprawidłowy format danych wejściowych.",
            });
        });

        it("should return error when the matrix is singular", () => {
            const result = strategy.execute({
                matrixA: "1, 2\n2, 4",
                vectorsB: "1, 2",
            });

            expectError(result, "osobliwa");
        });

        it("should return error when a field is empty", () => {
            const result = strategy.execute({
                matrixA: "1, \n0, 1",
                vectorsB: "1, 2",
            });

            expectError(result, "Błąd:");
        });
    });

    describe("execute() - Mathematical Logic and Decomposition", () => {
        const solve = (params: Record<string, unknown>) => {
            const result = strategy.execute(params);
            if (isCalculationError(result)) {
                throw new Error(result.error);
            }
            return result;
        };

        const expectClose = (actual: unknown, expected: number[][]) => {
            const matrix = actual as number[][];
            expect(matrix).to.have.lengthOf(expected.length);
            expected.forEach((row, i) =>
                row.forEach((v, j) => expect(matrix[i]![j]).to.be.closeTo(v, 1e-9)),
            );
        };

        it("should compute PA = LU with partial pivoting and solve 3x3 system", () => {
            const result = solve({
                matrixA: [
                    [2, -1, 1],
                    [3, 3, 9],
                    [3, 3, 5],
                ],
                vectorsB: [[1, 0, 4]],
            });

            expectClose(result.value, [[5 / 3, 4 / 3, -1]]);

            expect(result.iterations).to.be.an("array").with.lengthOf(1);
            const decomposition = result.iterations![0]!;

            expect(decomposition.P).to.deep.equal([
                [0, 1, 0],
                [1, 0, 0],
                [0, 0, 1],
            ]);
            expectClose(decomposition.L, [
                [1, 0, 0],
                [2 / 3, 1, 0],
                [1, 0, 1],
            ]);
            expectClose(decomposition.U, [
                [3, 3, 9],
                [0, -3, -5],
                [0, 0, -4],
            ]);

            const [solution] = decomposition.solutions;
            expect(solution!.pb).to.deep.equal([0, 1, 4]);
            expectClose([solution!.y], [[0, 1, 4]]);
        });

        it("should solve a system whose first pivot is 0", () => {
            const result = solve({
                matrixA: "0, 1\n1, 0",
                vectorsB: "1, 2",
            });

            expectClose(result.value, [[2, 1]]);
        });

        it("should correctly solve a 2x2 system of linear equations", () => {
            const result = solve({
                matrixA: [
                    [4, 3],
                    [2, 1],
                ],
                vectorsB: [[10, 4]],
            });

            expectClose(result.value, [[1, 2]]);
        });

        it("should solve system with multiple right-hand side vectors (multiple b vectors)", () => {
            const result = solve({
                matrixA: [
                    [4, 3],
                    [2, 1],
                ],
                vectorsB: [
                    [10, 4],
                    [7, 3],
                ],
            });

            expectClose(result.value, [
                [1, 2],
                [1, 1],
            ]);
        });
    });
});
