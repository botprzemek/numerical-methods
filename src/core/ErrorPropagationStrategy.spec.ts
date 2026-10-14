import "mocha";
import { expect } from "chai";
import { ErrorPropagationStrategy } from "./ErrorPropagationStrategy";

describe("ErrorPropagationStrategy", () => {
    let strategy: ErrorPropagationStrategy;

    beforeEach(() => {
        strategy = new ErrorPropagationStrategy();
    });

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
                value: "Brak danych wejściowych",
            });

            expect(
                strategy.execute({ expression: "x + y", variables: null }),
            ).to.deep.equal({
                value: "Brak danych wejściowych",
            });

            expect(
                strategy.execute({ expression: "x + y", variables: "invalid" }),
            ).to.deep.equal({
                value: "Brak danych wejściowych",
            });

            expect(
                strategy.execute({ expression: "x + y", variables: [] }),
            ).to.deep.equal({
                value: "Brak danych wejściowych",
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
                    value: "Błąd w składni funkcji lub wartościach",
                });
            }
        });

        it("should return syntax error when expression references undefined variables", () => {
            const result = strategy.execute({
                expression: "x + y + z", // 'z' is missing from variables
                variables: [
                    { name: "x", value: 1, delta: 0.1 },
                    { name: "y", value: 2, delta: 0.1 },
                ],
            });

            expect(result).to.deep.equal({
                value: "Błąd w składni funkcji lub wartościach",
            });
        });

        it("should return syntax error when nominal evaluation yields NaN or Infinity (division by zero)", () => {
            const divByZeroResult = strategy.execute({
                expression: "x / y",
                variables: [
                    { name: "x", value: 1, delta: 0.1 },
                    { name: "y", value: 0, delta: 0.1 }, // y = 0 causes division by zero
                ],
            });

            expect(divByZeroResult).to.deep.equal({
                value: "Błąd w składni funkcji lub wartościach",
            });
        });

        it("should handle non-numeric or malformed variable values and deltas by falling back to 0", () => {
            const result = strategy.execute({
                expression: "x + y",
                variables: [
                    { name: "x", value: "invalid_num", delta: "invalid_delta" },
                    { name: "y", value: null, delta: undefined },
                ],
            });

            // Evaluation at x=0, y=0 => f(0,0) = 0
            expect(result.value).to.equal("0.0000");
            expect(result.errorEstimate).to.equal(0);
            expect(result.iterations).to.have.lengthOf(2);

            expect(result.iterations![0].val).to.equal(0);
            expect(result.iterations![0].delta).to.equal(0);
            expect(result.iterations![1].val).to.equal(0);
            expect(result.iterations![1].delta).to.equal(0);
        });

        it("should convert numeric string inputs for values and deltas properly", () => {
            const result = strategy.execute({
                expression: "x * y",
                variables: [
                    { name: "x", value: "3", delta: "0.1" },
                    { name: "y", value: "4", delta: "0.2" },
                ],
            });

            expect(result.value).to.equal("12.0000");
            // df/dx = 4 => contribution = 0.4
            // df/dy = 3 => contribution = 0.6
            // maxAbsoluteError = 1.0
            expect(result.errorEstimate).to.equal(1.0);
        });
    });

    describe("execute() - Mathematical Calculations & Partial Derivatives", () => {
        it("should correctly compute multi-variable error propagation (f(x, y) = x * y^2)", () => {
            // f(x, y) = x * y^2
            // x = 2, delta_x = 0.01
            // y = 3, delta_y = 0.05
            // Nominal: 2 * 3^2 = 18.0000
            // df/dx = y^2 = 9 => contribution = 9 * 0.01 = 0.09
            // df/dy = 2*x*y = 12 => contribution = 12 * 0.05 = 0.60
            // Total max absolute error = 0.69
            const result = strategy.execute({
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
            // f(x) = x^3 for x = 2 (2^3 = 8), delta = 0.1
            // df/dx = 3 * x^2 = 12
            // Contribution: 12 * 0.1 = 1.2
            const result = strategy.execute({
                expression: "x^3",
                variables: [{ name: "x", value: 2, delta: 0.1 }],
            });

            expect(result.value).to.equal("8.0000");
            expect(result.errorEstimate).to.equal(1.2);
        });

        it("should apply Math.abs to negative deltas", () => {
            const result = strategy.execute({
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

        it("should evaluate standard JavaScript Math functions (e.g., Math.sin, Math.cos)", () => {
            // f(x) = Math.sin(x) for x = 0, delta = 0.1
            // Nominal value: sin(0) = 0
            // df/dx = cos(0) = 1 => Contribution = 1 * 0.1 = 0.1
            const result = strategy.execute({
                expression: "Math.sin(x)",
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
            const result = strategy.execute({
                expression: "2 * x",
                variables: [{ name: "x", value: 5, delta: 0.2 }],
            });

            expect(result.value).to.equal("10.0000");
            expect(result.errorEstimate).to.equal(0.4);
            expect(result.iterations).to.have.lengthOf(1);
        });

        it("should handle three or more variables simultaneously", () => {
            // f(a, b, c) = a + 2*b + 3*c
            // a=1 (delta=0.1), b=2 (delta=0.1), c=3 (delta=0.1)
            // df/da = 1, df/db = 2, df/dc = 3
            // Contributions: 0.1 + 0.2 + 0.3 = 0.6
            const result = strategy.execute({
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
            const result = strategy.execute({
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

            // df/dx = 5 => contribution = 0.5
            // df/dy = 4 => contribution = 0.8
            expect(dataset?.data).to.deep.equal([0.5, 0.8]);

            expect(result.chartData?.options).to.deep.equal({
                responsive: true,
                maintainAspectRatio: false,
            });
        });
    });
});
