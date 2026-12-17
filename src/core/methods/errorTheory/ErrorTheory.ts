import type {
    AbsRelErrorIteration,
    CalculationResult,
    MethodStrategy,
} from "@/types";

export class ErrorTheoryStrategy implements MethodStrategy<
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

            const bb = Math.abs(exact - approx);
            const bw = exact !== 0 ? bb / Math.abs(exact) : null;
            const bp = bw !== null ? bw * 100 : null;

            return {
                step: index + 1,
                x: exact,
                approx: approx,
                bb: Number(bb.toFixed(4)),
                bw: bw !== null ? Number(bw.toFixed(6)) : null,
                bp: bp !== null ? `${bp.toFixed(2)}%` : "—",
                bpRaw: bp !== null ? Number(bp.toFixed(2)) : 0,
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
                            data: iterations.map((item) => item.bb),
                            borderColor: "rgba(194, 65, 12, 1)",
                            backgroundColor: "rgba(194, 65, 12, 0.2)",
                            tension: 0.3,
                            fill: true,
                        },
                        {
                            label: "Błąd procentowy (%)",
                            data: iterations.map((item) => item.bpRaw),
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
