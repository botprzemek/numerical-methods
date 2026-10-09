import "mocha";
import { expect } from "chai";
import { ErrorPropagationStrategy } from "./ErrorPropagationStrategy";

describe("ErrorPropagationStrategy", () => {
    let strategy: ErrorPropagationStrategy;

    beforeEach(() => {
        strategy = new ErrorPropagationStrategy();
    });

    describe("Właściwości podstawowe i getRequiredParams", () => {
        it("powinien posiadać poprawny identyfikator i nazwę", () => {
            expect(strategy.id).to.equal("error-propagation");
            expect(strategy.name).to.equal("Propagacja błędów");
            expect(strategy.description).to.be.a("string").that.is.not.empty;
        });

        it("powinien zwracać wymagane parametry wraz z wartościami domyślnymi", () => {
            const params = strategy.getRequiredParams();
            expect(params).to.be.an("array").with.lengthOf(2);

            const exprParam = params[0];
            expect(exprParam.name).to.equal("expression");
            expect(exprParam.type).to.equal("function");
            expect(exprParam.defaultValue).to.equal("x * y^2");

            const varsParam = params[1];
            expect(varsParam.name).to.equal("variables");
            expect(varsParam.type).to.equal("data-points");
            expect(varsParam.defaultValue).to.deep.equal([
                { name: "x", value: 2, delta: 0.01 },
                { name: "y", value: 3, delta: 0.05 },
            ]);
        });
    });

    describe("execute", () => {
        it("powinien zwrócić 'Brak danych wejściowych' gdy brak zmiennych lub przekazano pustą tablicę", () => {
            expect(strategy.execute({ expression: "x + y" })).to.deep.equal({
                value: "Brak danych wejściowych",
            });
            expect(
                strategy.execute({ expression: "x + y", variables: [] }),
            ).to.deep.equal({
                value: "Brak danych wejściowych",
            });
            expect(
                strategy.execute({ expression: "x + y", variables: null }),
            ).to.deep.equal({
                value: "Brak danych wejściowych",
            });
        });

        it("powinien zwrócić komunikaty o błędzie dla niepoprawnego wyrażenia matematycznego", () => {
            const result = strategy.execute({
                expression: "x ++ y /// 2",
                variables: [{ name: "x", value: 2, delta: 0.1 }],
            });

            expect(result).to.deep.equal({
                value: "Błąd w składni funkcji lub wartościach",
            });
        });

        it("powinien poprawnie obliczyć propagację błędu dla funkcji wielu zmiennych (np. f(x, y) = x * y^2)", () => {
            // f(x, y) = x * y^2
            // x = 2, delta_x = 0.01
            // y = 3, delta_y = 0.05
            // Wartość nominalna: 2 * 3^2 = 18
            // df/dx = y^2 = 9 => udział = 9 * 0.01 = 0.09
            // df/dy = 2*x*y = 2 * 2 * 3 = 12 => udział = 12 * 0.05 = 0.60
            // Całkowity błąd = 0.09 + 0.60 = 0.69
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
            expect(Number(iterX.deriv)).to.be.closeTo(9.0, 0.001);
            expect(Number(iterX.contribution)).to.be.closeTo(0.09, 0.001);

            expect(iterY.step).to.equal("y");
            expect(iterY.val).to.equal(3);
            expect(iterY.delta).to.equal(0.05);
            expect(Number(iterY.deriv)).to.be.closeTo(12.0, 0.001);
            expect(Number(iterY.contribution)).to.be.closeTo(0.6, 0.001);
        });

        it("powinien poprawnie obsłużyć potęgowanie z operatorem '^'", () => {
            // f(x) = x^3 dla x = 2 (2^3 = 8), delta = 0.1
            // df/dx = 3 * x^2 = 12
            // Udział: 12 * 0.1 = 1.2
            const result = strategy.execute({
                expression: "x^3",
                variables: [{ name: "x", value: 2, delta: 0.1 }],
            });

            expect(result.value).to.equal("8.0000");
            expect(result.errorEstimate).to.equal(1.2);
        });

        it("powinien uwzględniać wartość bezwzględną dla ujemnych wartości delty", () => {
            const result = strategy.execute({
                expression: "x + y",
                variables: [
                    { name: "x", value: 10, delta: -0.5 },
                    { name: "y", value: 5, delta: 0.2 },
                ],
            });

            expect(result.errorEstimate).to.equal(0.7);
            expect(result.iterations![0].delta).to.equal(0.5);
        });

        it("powinien generować poprawną strukturę danych dla wykresu (chartData)", () => {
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

            // df/dx = 5 => udział = 0.5
            // df/dy = 4 => udział = 0.8
            expect(dataset?.data).to.deep.equal([0.5, 0.8]);
        });
    });
});
