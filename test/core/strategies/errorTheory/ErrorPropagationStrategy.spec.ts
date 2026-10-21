import { expect } from "chai";
import { ErrorPropagationStrategy } from "@/core/strategies/errorTheory/ErrorPropagation";
import { isCalculationError } from "@/types";

describe("ErrorPropagationStrategy", () => {
    let strategy: ErrorPropagationStrategy;

    beforeEach(() => {
        strategy = new ErrorPropagationStrategy();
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
            expect(strategy.id).to.equal("error-propagation");
            expect(strategy.name).to.equal("Propagacja błędów");
            expect(strategy.description).to.be.a("string").that.is.not.empty;
        });

        it("should return required parameters with exact default values and structure", () => {
            const params = strategy.getRequiredParams();
            expect(params).to.be.an("array").with.lengthOf(2);

            const [exprParam, varsParam] = params;

            expect(exprParam.name).to.equal("expression");
            expect(exprParam.type).to.equal("function");
            expect(exprParam.defaultValue).to.equal("x * y^2");

            expect(varsParam.name).to.equal("variables");
            expect(varsParam.type).to.equal("data-points");
            expect(varsParam.defaultValue).to.deep.equal([
                { name: "x", value: 2, delta: 0.01 },
                { name: "y", value: 3, delta: 0.05 },
            ]);
        });
    });

    describe("execute() - Validation and Input Edge Cases", () => {
        it("should return error when variables parameter is missing, null, or not an array", () => {
            expect(strategy.execute({ expression: "x + y" })).to.deep.equal({
                error: "Brak danych wejściowych",
            });

            expect(
                strategy.execute({ expression: "x + y", variables: null }),
            ).to.deep.equal({
                error: "Brak danych wejściowych",
            });

            expect(
                strategy.execute({ expression: "x + y", variables: "invalid" }),
            ).to.deep.equal({
                error: "Brak danych wejściowych",
            });

            expect(
                strategy.execute({ expression: "x + y", variables: [] }),
            ).to.deep.equal({
                error: "Brak danych wejściowych",
            });
        });

        it("should handle syntax errors and invalid mathematical expressions gracefully", () => {
            const invalidExpressions = [
                "x ++ y /// 2",
                "Math.invalidFunc(x)",
                "x * ",
                "((x + y)",
            ];

            for (const expr of invalidExpressions) {
                const result = strategy.execute({
                    expression: expr,
                    variables: [{ name: "x", value: 2, delta: 0.1 }],
                });

                expect(result).to.deep.equal({
                    error: "Błąd w składni funkcji lub wartościach",
                });
            }
        });

        it("should return syntax error when expression references undefined variables", () => {
            const result = strategy.execute({
                expression: "x + y + z",
                variables: [
                    { name: "x", value: 1, delta: 0.1 },
                    { name: "y", value: 2, delta: 0.1 },
                ],
            });

            expect(result).to.deep.equal({
                error: "Błąd w składni funkcji lub wartościach",
            });
        });

        it("should return syntax error when nominal evaluation yields NaN or Infinity (division by zero)", () => {
            const divByZeroResult = strategy.execute({
                expression: "x / y",
                variables: [
                    { name: "x", value: 1, delta: 0.1 },
                    { name: "y", value: 0, delta: 0.1 },
                ],
            });

            expect(divByZeroResult).to.deep.equal({
                error: "Błąd w składni funkcji lub wartościach",
            });
        });

        it("should handle non-numeric or malformed variable values and deltas by falling back to 0", () => {
            const result = solve({
                expression: "x + y",
                variables: [
                    { name: "x", value: "invalid_num", delta: "invalid_delta" },
                    { name: "y", value: null, delta: undefined },
                ],
            });

            expect(result.value).to.equal("0.0000");
            expect(result.errorEstimate).to.equal(0);
            expect(result.iterations).to.have.lengthOf(2);

            expect(result.iterations![0].val).to.equal(0);
            expect(result.iterations![0].delta).to.equal(0);
            expect(result.iterations![1].val).to.equal(0);
            expect(result.iterations![1].delta).to.equal(0);
        });

        it("should convert numeric string inputs for values and deltas properly", () => {
            const result = solve({
                expression: "x * y",
                variables: [
                    { name: "x", value: "3", delta: "0.1" },
                    { name: "y", value: "4", delta: "0.2" },
                ],
            });

            expect(result.value).to.equal("12.0000");
            expect(result.errorEstimate).to.equal(1.0);
        });
    });

    describe("execute() - Mathematical Calculations & Partial Derivatives", () => {
        it("should correctly compute multi-variable error propagation (f(x, y) = x * y^2)", () => {
            const result = solve({
                expression: "x * y^2",
                variables: [
                    { name: "x", value: 2, delta: 0.01 },
                    { name: "y", value: 3, delta: 0.05 },
                ],
            });

            expect(result.value).to.equal("18.0000");
            expect(result.errorEstimate).to.equal(0.69);
            expect(result.iterations).to.have.lengthOf(2);

            const [iterX, iterY] = result.iterations!;

            expect(iterX.step).to.equal("x");
            expect(iterX.val).to.equal(2);
            expect(iterX.delta).to.equal(0.01);
            expect(Number(iterX.deriv)).to.be.closeTo(9.0, 1e-3);
            expect(Number(iterX.contribution)).to.be.closeTo(0.09, 1e-3);

            expect(iterY.step).to.equal("y");
            expect(iterY.val).to.equal(3);
            expect(iterY.delta).to.equal(0.05);
            expect(Number(iterY.deriv)).to.be.closeTo(12.0, 1e-3);
            expect(Number(iterY.contribution)).to.be.closeTo(0.6, 1e-3);
        });

        it("should replace '^' operator with JS exponentiation '**'", () => {
            const result = solve({
                expression: "x^3",
                variables: [{ name: "x", value: 2, delta: 0.1 }],
            });

            expect(result.value).to.equal("8.0000");
            expect(result.errorEstimate).to.equal(1.2);
        });

        it("should apply Math.abs to negative deltas", () => {
            const result = solve({
                expression: "x + y",
                variables: [
                    { name: "x", value: 10, delta: -0.5 },
                    { name: "y", value: 5, delta: -0.2 },
                ],
            });

            expect(result.errorEstimate).to.equal(0.7);
            expect(result.iterations![0].delta).to.equal(0.5);
            expect(result.iterations![1].delta).to.equal(0.2);
        });

        it("should evaluate math functions (e.g., sin, cos)", () => {
            const result = solve({
                expression: "sin(x)",
                variables: [{ name: "x", value: 0, delta: 0.1 }],
            });

            expect(result.value).to.equal("0.0000");
            expect(result.errorEstimate).to.equal(0.1);
            expect(Number(result.iterations![0].deriv)).to.be.closeTo(
                1.0,
                1e-3,
            );
        });

        it("should calculate correctly for a single variable strategy", () => {
            const result = solve({
                expression: "2 * x",
                variables: [{ name: "x", value: 5, delta: 0.2 }],
            });

            expect(result.value).to.equal("10.0000");
            expect(result.errorEstimate).to.equal(0.4);
            expect(result.iterations).to.have.lengthOf(1);
        });

        it("should handle three or more variables simultaneously", () => {
            const result = solve({
                expression: "a + 2*b + 3*c",
                variables: [
                    { name: "a", value: 1, delta: 0.1 },
                    { name: "b", value: 2, delta: 0.1 },
                    { name: "c", value: 3, delta: 0.1 },
                ],
            });

            expect(result.value).to.equal("14.0000");
            expect(result.errorEstimate).to.equal(0.6);
            expect(result.iterations).to.have.lengthOf(3);
        });
    });

    describe("execute() - Chart Data Generation", () => {
        it("should generate proper chartData structure with formatted labels and contributions", () => {
            const result = solve({
                expression: "x * y",
                variables: [
                    { name: "x", value: 4, delta: 0.1 },
                    { name: "y", value: 5, delta: 0.2 },
                ],
            });

            expect(result.chartData).to.exist;
            expect(result.chartData?.data.labels).to.deep.equal(["Δx", "Δy"]);
            expect(result.chartData?.data.datasets).to.have.lengthOf(1);

            const dataset = result.chartData?.data.datasets[0];
            expect(dataset?.label).to.equal(
                "Udział zmiennej w błędzie całkowitym",
            );
            expect(dataset?.backgroundColor).to.equal("rgba(217, 119, 6, 0.6)");
            expect(dataset?.borderColor).to.equal("rgba(217, 119, 6, 1)");

            expect(dataset?.data).to.deep.equal([0.5, 0.8]);

            expect(result.chartData?.options).to.deep.equal({
                responsive: true,
                maintainAspectRatio: false,
            });
        });
    });
});
