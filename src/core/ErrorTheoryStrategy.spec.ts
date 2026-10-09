import "mocha";
import { expect } from "chai";
import { ErrorTheoryStrategy } from "./ErrorTheoryStrategy";

describe("ErrorTheoryStrategy", () => {
    let strategy: ErrorTheoryStrategy;

    beforeEach(() => {
        strategy = new ErrorTheoryStrategy();
    });

    describe("Właściwości podstawowe i getRequiredParams", () => {
        it("powinien posiadać poprawny identyfikator i nazwę", () => {
            expect(strategy.id).to.equal("abs-rel-error");
            expect(strategy.name).to.equal("Błąd bezwzględny i względny");
            expect(strategy.description).to.be.a("string").that.is.not.empty;
        });

        it("powinien zwracać wymagane parametry wraz z wartościami domyślnymi", () => {
            const params = strategy.getRequiredParams();
            expect(params).to.be.an("array").with.lengthOf(1);

            const dataPointsParam = params[0];
            expect(dataPointsParam.name).to.equal("dataPoints");
            expect(dataPointsParam.type).to.equal("data-points");
            expect(dataPointsParam.defaultValue).to.deep.equal([
                { exact: 10, approx: 9.8 },
                { exact: 50, approx: 50.5 },
                { exact: 100, approx: 99.1 },
            ]);
        });
    });

    describe("execute", () => {
        it("powinien zwrócić 'Brak danych' gdy przekazano pustą tablicę lub brak punktów", () => {
            expect(strategy.execute({})).to.deep.equal({
                value: "Brak danych",
            });
            expect(strategy.execute({ dataPoints: [] })).to.deep.equal({
                value: "Brak danych",
            });
            expect(strategy.execute({ dataPoints: null })).to.deep.equal({
                value: "Brak danych",
            });
        });

        it("powinien poprawnie obliczyć błędy dla pojedynczego punktu pomiarowego", () => {
            // exact: 10, approx: 9.8
            // bb = |10 - 9.8| = 0.2
            // bw = 0.2 / 10 = 0.02
            // bp = 2%
            const result = strategy.execute({
                dataPoints: [{ exact: 10, approx: 9.8 }],
            });

            expect(result.value).to.equal("Obliczono pomyślnie");
            expect(result.iterations).to.have.lengthOf(1);

            const item = result.iterations![0];
            expect(item).to.deep.equal({
                step: 1,
                x: 10,
                approx: 9.8,
                bb: 0.2,
                bw: 0.02,
                bp: "2.00%",
                bpRaw: 2,
            });
        });

        it("powinien poprawnie obsłużyć parametr w postaci 'points' zamiast 'dataPoints'", () => {
            const result = strategy.execute({
                points: [{ exact: 50, approx: 50.5 }],
            });

            expect(result.value).to.equal("Obliczono pomyślnie");
            expect(result.iterations).to.have.lengthOf(1);
            expect(result.iterations![0].bb).to.equal(0.5);
        });

        it("powinien zabezpieczyć dzielenie przez zero gdy wartoć dokładna (exact) wynosi 0", () => {
            const result = strategy.execute({
                dataPoints: [{ exact: 0, approx: 0.5 }],
            });

            const item = result.iterations![0];
            expect(item.bb).to.equal(0.5);
            expect(item.bw).to.equal(0);
            expect(item.bp).to.equal("0.00%");
            expect(item.bpRaw).to.equal(0);
        });

        it("powinien konwertować wartości tekstowe na liczby", () => {
            const result = strategy.execute({
                dataPoints: [{ exact: "100", approx: "99.1" }],
            });

            const item = result.iterations![0];
            expect(item.x).to.equal(100);
            expect(item.approx).to.equal(99.1);
            expect(item.bb).to.equal(0.9);
        });

        it("powinien generować strukturę wykresu (chartData)", () => {
            const result = strategy.execute({
                dataPoints: [
                    { exact: 10, approx: 9.8 },
                    { exact: 50, approx: 50.5 },
                ],
            });

            expect(result.chartData).to.exist;
            expect(result.chartData?.data.labels).to.deep.equal([
                "Punkt 1",
                "Punkt 2",
            ]);
            expect(result.chartData?.data.datasets).to.have.lengthOf(2);

            const bbDataset = result.chartData?.data.datasets[0];
            const bpDataset = result.chartData?.data.datasets[1];

            expect(bbDataset?.label).to.equal("Błąd bezwzględny (BB)");
            expect(bbDataset?.data).to.deep.equal([0.2, 0.5]);

            expect(bpDataset?.label).to.equal("Błąd procentowy (%)");
            expect(bpDataset?.data).to.deep.equal([2, 1]);
        });
    });
});
