<script setup lang="ts">
import {
    BarElement,
    CategoryScale,
    Chart as ChartJS,
    Legend,
    LinearScale,
    Title,
    Tooltip,
    type ChartData,
    type ChartOptions,
} from "chart.js";
import { computed, ref, watch } from "vue";
import { Bar } from "vue-chartjs";
import FieldLabel from "@/components/common/FieldLabel.vue";
import FormInput from "@/components/common/FormInput.vue";
import {
    analyzePerturbation,
    type MatrixNormType,
    type PerturbationAnalysisResult,
} from "@/core/PerturbationAnalysis";

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
);

export type PerturbationMode = "vectorB" | "matrixA" | "both";

export type PerturbedSolverCallback = (
    perturbedA: number[][],
    perturbedB: number[],
) => { solution: number[]; iterations?: number } | { error: string } | null;

const props = defineProps<{
    matrixA: number[][];
    vectorB: number[];
    solvePerturbed?: PerturbedSolverCallback;
    methodLabel?: string;
}>();

const mode = ref<PerturbationMode>("vectorB");
const normType = ref<MatrixNormType>("inf");
const deltaMagnitude = ref<number>(0.01);

const createZeroMatrix = (n: number): number[][] =>
    Array.from({ length: n }, () => new Array<number>(n).fill(0));

const createInitialDeltaB = (n: number): number[] =>
    Array.from({ length: n }, (_, i) => (i === 0 ? 0.01 : 0));

const deltaA = ref<number[][]>(createZeroMatrix(props.matrixA.length));
const deltaB = ref<number[]>(createInitialDeltaB(props.vectorB.length));

watch(
    () => props.matrixA.length,
    (newSize) => {
        deltaA.value = Array.from({ length: newSize }, (_, i) =>
            Array.from(
                { length: newSize },
                (_, j) => deltaA.value[i]?.[j] ?? 0,
            ),
        );
        deltaB.value = Array.from(
            { length: newSize },
            (_, i) => deltaB.value[i] ?? 0,
        );
    },
);

const sanitizeNumber = (val: unknown): number => {
    const num = Number(val);
    return Number.isFinite(num) ? num : 0;
};

const applyUniformDelta = () => {
    const n = props.matrixA.length;
    const mag = sanitizeNumber(deltaMagnitude.value);
    if (mode.value === "vectorB" || mode.value === "both") {
        deltaB.value = Array.from({ length: n }, () => mag);
    }
    if (mode.value === "matrixA" || mode.value === "both") {
        deltaA.value = Array.from({ length: n }, () =>
            Array.from({ length: n }, () => mag),
        );
    }
};

const applyRandomDelta = () => {
    const n = props.matrixA.length;
    const mag = Math.abs(sanitizeNumber(deltaMagnitude.value));
    const randVal = () => Number(((Math.random() * 2 - 1) * mag).toFixed(6));

    if (mode.value === "vectorB" || mode.value === "both") {
        deltaB.value = Array.from({ length: n }, randVal);
    }
    if (mode.value === "matrixA" || mode.value === "both") {
        deltaA.value = Array.from({ length: n }, () =>
            Array.from({ length: n }, randVal),
        );
    }
};

const resetPerturbations = () => {
    const n = props.matrixA.length;
    deltaA.value = createZeroMatrix(n);
    deltaB.value = new Array<number>(n).fill(0);
};

const normLabel = computed(() => (normType.value === "inf" ? "∞" : "1"));

const analysisState = computed<
    | { ok: true; data: PerturbationAnalysisResult; methodIterations?: number }
    | { ok: false; error: string }
>(() => {
    const n = props.matrixA.length;
    if (n === 0 || props.vectorB.length !== n) {
        return { ok: false, error: "Brak poprawnych danych wejściowych." };
    }

    const cleanA = props.matrixA.map((row) => row.map(sanitizeNumber));
    const cleanB = props.vectorB.map(sanitizeNumber);

    const effDeltaA =
        mode.value === "matrixA" || mode.value === "both"
            ? deltaA.value.map((row) => row.map(sanitizeNumber))
            : createZeroMatrix(n);
    const effDeltaB =
        mode.value === "vectorB" || mode.value === "both"
            ? deltaB.value.map(sanitizeNumber)
            : new Array<number>(n).fill(0);

    let methodPerturbedSolution: number[] | undefined;
    let methodIterations: number | undefined;

    if (props.solvePerturbed) {
        const perturbedA = cleanA.map((row, i) =>
            row.map((val, j) => val + effDeltaA[i]![j]!),
        );
        const perturbedB = cleanB.map((val, i) => val + effDeltaB[i]!);
        const solverRes = props.solvePerturbed(perturbedA, perturbedB);
        if (solverRes) {
            if ("error" in solverRes) {
                return {
                    ok: false,
                    error: `Dla zaburzonych danych aktywna metoda zwróciła błąd: ${solverRes.error}`,
                };
            }
            methodPerturbedSolution = solverRes.solution;
            methodIterations = solverRes.iterations;
        }
    }

    const res = analyzePerturbation({
        A: cleanA,
        b: cleanB,
        deltaA: effDeltaA,
        deltaB: effDeltaB,
        normType: normType.value,
        methodPerturbedSolution,
    });

    if ("error" in res) {
        return { ok: false, error: res.error };
    }

    return { ok: true, data: res, methodIterations };
});

const formatNum = (val: number | null, digits = 6): string => {
    if (val === null || !Number.isFinite(val)) return "—";
    if (val === 0) return "0";
    if (Math.abs(val) < 1e-4 || Math.abs(val) >= 1e6) {
        return val.toExponential(3);
    }
    return Number(val.toFixed(digits)).toString();
};

const formatPercent = (val: number | null): string => {
    if (val === null || !Number.isFinite(val)) return "—";
    const pct = val * 100;
    if (pct === 0) return "0%";
    if (Math.abs(pct) < 0.001) return `${pct.toExponential(2)}%`;
    return `${Number(pct.toFixed(3))}%`;
};

const conditioningLabel = computed(() => {
    if (!analysisState.value.ok) return "";
    switch (analysisState.value.data.conditioningLevel) {
        case "good":
            return "Dobrze uwarunkowany";
        case "moderate":
            return "Umiarkowanie uwarunkowany";
        case "poor":
            return "Źle uwarunkowany";
    }
});

const conditioningColorClass = computed(() => {
    if (!analysisState.value.ok) return "";
    switch (analysisState.value.data.conditioningLevel) {
        case "good":
            return "text-emerald-700";
        case "moderate":
            return "text-amber-700";
        case "poor":
            return "text-rose-700";
    }
});

const chartData = computed<ChartData<"bar"> | null>(() => {
    if (!analysisState.value.ok) return null;
    const d = analysisState.value.data;
    if (!d.hasPerturbation) return null;

    const inputRel = d.relDeltaA + d.relDeltaB;
    const labels = [
        "Zaburzenie danych wejściowych",
        "Rzeczywisty błąd rozwiązania",
    ];
    const values = [inputRel * 100, (d.relError ?? 0) * 100];
    const colors = ["#2563eb", "#d97706"];

    if (d.theoreticalBound !== null) {
        labels.push("Oszacowanie teoretyczne");
        values.push(d.theoreticalBound * 100);
        colors.push("#059669");
    }

    return {
        labels,
        datasets: [
            {
                label: "Błąd względny [%]",
                data: values.map((v) => Number(v.toFixed(6))),
                backgroundColor: colors,
                borderRadius: 6,
            },
        ],
    };
});

const chartOptions: ChartOptions<"bar"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: {
            display: false,
        },
        tooltip: {
            callbacks: {
                label: (ctx) => `${ctx.parsed.y}%`,
            },
        },
    },
    scales: {
        y: {
            beginAtZero: true,
            title: {
                display: true,
                text: "Wartość względna [%]",
            },
        },
    },
};
</script>

<template>
    <div class="space-y-5">
        <!-- Controls header -->
        <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
                <FieldLabel>Zaburzane dane</FieldLabel>
                <div class="flex flex-wrap gap-1.5">
                    <button
                        v-for="opt in [
                            { id: 'vectorB', label: 'Wektor b (Δb)' },
                            { id: 'matrixA', label: 'Macierz A (ΔA)' },
                            { id: 'both', label: 'Oba (ΔA i Δb)' },
                        ] as const"
                        :key="opt.id"
                        type="button"
                        @click="mode = opt.id"
                        :class="[
                            'rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors',
                            mode === opt.id
                                ? 'border-analog-orange bg-analog-orange text-white'
                                : 'border-analog-gray-light bg-analog-paper-light text-analog-dark hover:border-analog-orange',
                        ]"
                    >
                        {{ opt.label }}
                    </button>
                </div>
            </div>

            <div>
                <FieldLabel>Norma wektorowa / macierzowa</FieldLabel>
                <div class="flex gap-1.5">
                    <button
                        v-for="opt in [
                            { id: 'inf', label: '||·||∞ (maksimum)' },
                            { id: '1', label: '||·||₁ (kolumnowa)' },
                        ] as const"
                        :key="opt.id"
                        type="button"
                        @click="normType = opt.id"
                        :class="[
                            'rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors',
                            normType === opt.id
                                ? 'border-analog-orange bg-analog-orange text-white'
                                : 'border-analog-gray-light bg-analog-paper-light text-analog-dark hover:border-analog-orange',
                        ]"
                    >
                        {{ opt.label }}
                    </button>
                </div>
            </div>

            <div>
                <FieldLabel>Amplituda zaburzenia (δ)</FieldLabel>
                <div class="flex items-center gap-2">
                    <FormInput
                        type="number"
                        step="any"
                        v-model="deltaMagnitude"
                        class="w-24 text-center"
                    />
                    <button
                        type="button"
                        @click="applyUniformDelta"
                        class="border-analog-gray-light bg-analog-paper-light text-analog-dark hover:border-analog-orange hover:text-analog-orange rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors"
                    >
                        Ustaw +δ
                    </button>
                    <button
                        type="button"
                        @click="applyRandomDelta"
                        class="border-analog-gray-light bg-analog-paper-light text-analog-dark hover:border-analog-orange hover:text-analog-orange rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors"
                    >
                        Losowe ±δ
                    </button>
                    <button
                        type="button"
                        @click="resetPerturbations"
                        class="border-analog-gray-light bg-analog-paper-light text-analog-gray hover:border-rose-400 hover:text-rose-600 rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors"
                    >
                        Wyzeruj
                    </button>
                </div>
            </div>
        </div>

        <!-- Perturbation matrix / vector editors -->
        <div>
            <FieldLabel v-if="mode === 'vectorB'">
                Zaburzenie wektora wyrazów wolnych Δb
            </FieldLabel>
            <FieldLabel v-else-if="mode === 'matrixA'">
                Zaburzenie macierzy współczynników ΔA
            </FieldLabel>
            <FieldLabel v-else>
                Zaburzenie układu [ΔA | Δb]
            </FieldLabel>

            <div class="overflow-x-auto py-1">
                <!-- Only Δb -->
                <div v-if="mode === 'vectorB'" class="flex items-center gap-2">
                    <span class="text-analog-gray-light select-none">[</span>
                    <div
                        v-for="(_, idx) in deltaB"
                        :key="idx"
                        class="flex flex-col items-center gap-1"
                    >
                        <FormInput
                            type="number"
                            step="any"
                            v-model="deltaB[idx]"
                            class="text-analog-orange-dark w-20 text-center font-semibold"
                        />
                        <span class="text-analog-gray-light text-[10px]">
                            Δb<sub>{{ idx + 1 }}</sub>
                        </span>
                    </div>
                    <span class="text-analog-gray-light select-none">]</span>
                </div>

                <!-- ΔA or [ΔA | Δb] -->
                <div v-else class="inline-block space-y-2">
                    <div
                        v-for="(row, rIdx) in deltaA"
                        :key="rIdx"
                        class="flex items-center gap-2"
                    >
                        <span class="text-analog-gray-light select-none"
                            >[</span
                        >
                        <FormInput
                            v-for="(_, cIdx) in row"
                            :key="cIdx"
                            type="number"
                            step="any"
                            v-model="deltaA[rIdx]![cIdx]"
                            class="w-20 text-center"
                        />
                        <template v-if="mode === 'both'">
                            <span
                                class="text-analog-orange px-1 font-bold select-none"
                                >|</span
                            >
                            <FormInput
                                type="number"
                                step="any"
                                v-model="deltaB[rIdx]"
                                class="text-analog-orange-dark w-20 text-center font-semibold"
                            />
                        </template>
                        <span class="text-analog-gray-light select-none"
                            >]</span
                        >
                    </div>
                </div>
            </div>
        </div>

        <!-- Error state -->
        <div
            v-if="!analysisState.ok"
            class="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700"
        >
            {{ analysisState.error }}
        </div>

        <!-- Analysis Results -->
        <div v-else class="space-y-4">
            <!-- Summary metrics cards -->
            <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div
                    class="border-analog-gray-light bg-analog-paper-light rounded-lg border p-3"
                >
                    <span
                        class="text-analog-dark/60 block text-xs font-semibold uppercase"
                    >
                        Uwarunkowanie κ<sub>{{ normLabel }}</sub
                        >(A)
                    </span>
                    <span
                        class="text-analog-dark mt-0.5 block text-base font-bold"
                    >
                        {{ formatNum(analysisState.data.condA, 4) }}
                    </span>
                    <span
                        :class="[
                            'block text-xs font-semibold',
                            conditioningColorClass,
                        ]"
                    >
                        {{ conditioningLabel }}
                    </span>
                    <span class="text-analog-gray mt-0.5 block text-[11px]">
                        ||A||={{ formatNum(analysisState.data.normA, 3) }},
                        ||A<sup>-1</sup>||={{
                            formatNum(analysisState.data.normAInv, 3)
                        }}
                    </span>
                </div>

                <div
                    class="border-analog-gray-light bg-analog-paper-light rounded-lg border p-3"
                >
                    <span
                        class="text-analog-dark/60 block text-xs font-semibold uppercase"
                    >
                        Zaburzenie względne wejścia
                    </span>
                    <span
                        class="mt-0.5 block text-base font-bold text-blue-700"
                    >
                        {{
                            formatPercent(
                                analysisState.data.relDeltaA +
                                    analysisState.data.relDeltaB,
                            )
                        }}
                    </span>
                    <span class="text-analog-gray mt-0.5 block text-[11px]">
                        <template v-if="mode !== 'matrixA'">
                            ||Δb||/||b|| =
                            {{ formatNum(analysisState.data.relDeltaB, 6) }}
                        </template>
                        <template v-if="mode === 'both'"> · </template>
                        <template v-if="mode !== 'vectorB'">
                            ||ΔA||/||A|| =
                            {{ formatNum(analysisState.data.relDeltaA, 6) }}
                        </template>
                    </span>
                </div>

                <div
                    class="border-analog-gray-light bg-analog-paper-light rounded-lg border p-3"
                >
                    <span
                        class="text-analog-dark/60 block text-xs font-semibold uppercase"
                    >
                        Rzeczywisty błąd ||Δx||/||x||
                    </span>
                    <span
                        class="text-analog-orange-dark mt-0.5 block text-base font-bold"
                    >
                        {{ formatPercent(analysisState.data.relError) }}
                    </span>
                    <span class="text-analog-gray mt-0.5 block text-[11px]">
                        Wartość: {{ formatNum(analysisState.data.relError, 6) }}
                        · ||Δx|| =
                        {{ formatNum(analysisState.data.absError, 6) }}
                    </span>
                </div>

                <div
                    class="border-analog-gray-light bg-analog-paper-light rounded-lg border p-3"
                >
                    <span
                        class="text-analog-dark/60 block text-xs font-semibold uppercase"
                    >
                        Oszacowanie teoretyczne
                    </span>
                    <span
                        class="mt-0.5 block text-base font-bold text-emerald-700"
                    >
                        {{
                            formatPercent(analysisState.data.theoreticalBound)
                        }}
                    </span>
                    <span
                        v-if="analysisState.data.withinTheoreticalBound === true"
                        class="block text-xs font-semibold text-emerald-700"
                    >
                        Zgodne z teorią
                        <template
                            v-if="analysisState.data.boundUtilization !== null"
                        >
                            ({{
                                formatPercent(
                                    analysisState.data.boundUtilization,
                                )
                            }}
                            limitu)
                        </template>
                    </span>
                    <span
                        v-else-if="
                            analysisState.data.withinTheoreticalBound === false
                        "
                        class="block text-xs font-semibold text-amber-700"
                    >
                        Przekracza limit (wpływ dokładności metody iteracyjnej)
                    </span>
                    <span
                        v-else
                        class="text-analog-gray block text-xs font-medium"
                    >
                        Brak oszacowania
                    </span>
                </div>
            </div>

            <!-- Formula & note -->
            <div
                class="border-analog-gray-light bg-analog-paper-light rounded-lg border px-3.5 py-2.5 text-xs"
            >
                <div class="text-analog-dark font-medium">
                    <span class="font-bold">Wzór teoretyczny: </span>
                    <span v-if="analysisState.data.normDeltaA === 0">
                        ||Δx||<sub>{{ normLabel }}</sub> / ||x||<sub
                            >{{ normLabel }}</sub
                        >
                        ≤ κ<sub>{{ normLabel }}</sub
                        >(A) · (||Δb||<sub>{{ normLabel }}</sub> / ||b||<sub
                            >{{ normLabel }}</sub
                        >)
                    </span>
                    <span v-else>
                        ||Δx||<sub>{{ normLabel }}</sub> / ||x||<sub
                            >{{ normLabel }}</sub
                        >
                        ≤ [κ<sub>{{ normLabel }}</sub
                        >(A) / (1 − κ<sub>{{ normLabel }}</sub
                        >(A)·||ΔA||/||A||)] · (||ΔA||/||A|| + ||Δb||/||b||)
                    </span>
                    <span
                        v-if="analysisState.methodIterations !== undefined"
                        class="text-analog-gray ml-2"
                    >
                        ({{ methodLabel || "Metoda iteracyjna" }} dla układu
                        zaburzonego: {{ analysisState.methodIterations }}
                        iteracji)
                    </span>
                </div>
                <div
                    v-if="analysisState.data.boundNote"
                    class="mt-1 font-semibold text-amber-800"
                >
                    {{ analysisState.data.boundNote }}
                </div>
                <div
                    v-else-if="!analysisState.data.hasPerturbation"
                    class="text-analog-gray mt-1"
                >
                    Wszystkie zaburzenia są równe 0 — wprowadź wartości ΔA lub
                    Δb powyżej (lub użyj przycisków „Ustaw +δ” / „Losowe ±δ”),
                    aby przeprowadzić eksperyment.
                </div>
            </div>

            <!-- Bar chart comparing input perturbation, actual error, and theoretical bound -->
            <div
                v-if="chartData"
                class="border-analog-gray-light bg-analog-paper-light rounded-lg border p-4"
            >
                <div
                    class="text-analog-gray mb-2 text-xs font-bold tracking-wider uppercase"
                >
                    Porównanie: zaburzenie wejścia vs. błąd rzeczywisty vs.
                    oszacowanie teoretyczne
                </div>
                <div class="h-52">
                    <Bar :data="chartData" :options="chartOptions" />
                </div>
            </div>

            <!-- Per-component error comparison table -->
            <div
                class="border-analog-gray-light bg-analog-paper-light overflow-x-auto rounded-lg border"
            >
                <table class="min-w-full text-left text-xs whitespace-nowrap">
                    <thead
                        class="border-analog-gray-light bg-analog-paper border-b uppercase"
                    >
                        <tr>
                            <th class="px-4 py-2.5 font-semibold">Zmienna</th>
                            <th class="px-4 py-2.5 font-semibold">
                                Bazowe x<sub>i</sub>
                            </th>
                            <th class="px-4 py-2.5 font-semibold">
                                Zaburzone x̃<sub>i</sub>
                            </th>
                            <th class="px-4 py-2.5 font-semibold">
                                Błąd bezwzględny |x̃<sub>i</sub> − x<sub
                                    >i</sub
                                >|
                            </th>
                            <th class="px-4 py-2.5 font-semibold">
                                Błąd względny
                            </th>
                        </tr>
                    </thead>
                    <tbody class="divide-analog-gray-light divide-y">
                        <tr
                            v-for="comp in analysisState.data.components"
                            :key="comp.index"
                            class="hover:bg-analog-paper/50 transition-colors"
                        >
                            <td
                                class="text-analog-orange-dark px-4 py-2 font-bold"
                            >
                                x<sub>{{ comp.index }}</sub>
                            </td>
                            <td class="text-analog-dark px-4 py-2 font-medium">
                                {{ formatNum(comp.xBase, 6) }}
                            </td>
                            <td class="text-analog-dark px-4 py-2 font-medium">
                                {{ formatNum(comp.xPerturbed, 6) }}
                            </td>
                            <td class="text-analog-dark px-4 py-2">
                                {{ formatNum(comp.absError, 6) }}
                            </td>
                            <td class="text-analog-gray px-4 py-2">
                                {{ formatPercent(comp.relError) }}
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</template>
