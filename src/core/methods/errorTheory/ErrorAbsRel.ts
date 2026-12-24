import type {
    AbsRelErrorIteration,
    CalculationResult,
    MethodStrategy,
} from "@/types";

export class ErrorAbsRelStrategy implements MethodStrategy<
    Record<string, any>,
    AbsRelErrorIteration
> {
    id = "abs-rel-error";
    name = "Błąd bezwzględny i względny";
    description =
        "Obliczanie błędu bezwzględnego, względnego oraz procentowego dla podanych punktów pomiarowych.";

    getRequiredParams() {
        return [
            {
                name: "dataPoints",
                label: "Punkty pomiarowe",
                type: "data-points" as const,
                defaultValue: [
                    { exact: 10, approx: 9.8 },
                    { exact: 50, approx: 50.5 },
                    { exact: 100, approx: 99.1 },
                ],
            },
        ];
    }

    execute(
        params: Record<string, any>,
    ): CalculationResult<AbsRelErrorIteration> {
        const points = params.dataPoints || params.points || [];

        if (!Array.isArray(points) || points.length === 0) {
            return { value: "Brak danych" };
        }

        const iterations = points.map((p, index) => {
            const exact = Number(p.exact) || 0;
            const approx = Number(p.approx) || 0;

            const absError = Math.abs(exact - approx);
            const relError = exact !== 0 ? absError / Math.abs(exact) : null;
            const pctError = relError !== null ? relError * 100 : null;

            return {
                step: index + 1,
                x: exact,
                approx: approx,
                absError: Number(absError.toFixed(4)),
                relError: relError !== null ? Number(relError.toFixed(6)) : null,
                pctError: pctError !== null ? `${pctError.toFixed(2)}%` : "—",
                pctErrorRaw:
                    pctError !== null ? Number(pctError.toFixed(2)) : 0,
            };
        });

        const labels = iterations.map((item) => `Punkt ${item.step}`);

        return {
            value: "Obliczono pomyślnie",
            iterations: iterations,
            chartData: {
                data: {
                    labels: labels,
                    datasets: [
                        {
                            label: "Błąd bezwzględny (BB)",
                            data: iterations.map((item) => item.absError),
                            borderColor: "rgba(194, 65, 12, 1)",
                            backgroundColor: "rgba(194, 65, 12, 0.2)",
                            tension: 0.3,
                            fill: true,
                        },
                        {
                            label: "Błąd procentowy (%)",
                            data: iterations.map((item) => item.pctErrorRaw),
                            borderColor: "rgba(217, 119, 6, 1)",
                            backgroundColor: "rgba(217, 119, 6, 0.2)",
                            tension: 0.3,
                        },
                    ],
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: "top" as const,
                        },
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                        },
                    },
                },
            },
        };
    }
}

export function createPlaceholder(points: { exact: number; approx: number }[]) {
    const dummyRows: AbsRelErrorIteration[] = points.map((p, index) => ({
        step: index + 1,
        x: p.exact,
        approx: p.approx,
        absError: 0,
        relError: 0,
        pctError: "0.00%",
        pctErrorRaw: 0,
    }));
    return {
        value: "",
        iterations: dummyRows,
        chartData: {
            data: {
                labels: dummyRows.map((r) => `Punkt ${r.step}`),
                datasets: [
                    {
                        label: "Błąd bezwzględny (BB)",
                        data: dummyRows.map(() => 0),
                    },
                    {
                        label: "Błąd procentowy (%)",
                        data: dummyRows.map(() => 0),
                    },
                ],
            },
        },
    };
}
