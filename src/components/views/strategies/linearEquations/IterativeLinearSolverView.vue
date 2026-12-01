<script setup lang="ts">
import {
    CategoryScale,
    Chart as ChartJS,
    Legend,
    LinearScale,
    LineElement,
    PointElement,
    Title,
    Tooltip,
} from "chart.js";
import { nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import { Line } from "vue-chartjs";
import FieldLabel from "@/components/common/FieldLabel.vue";
import FormInput from "@/components/common/FormInput.vue";
import Method from "@/components/common/Method.vue";
import ResultLabel from "@/components/common/ResultLabel.vue";
import SkeletonLoader from "@/components/common/Skeleton.vue";
import LinearPerturbationResearch, {
    type PerturbedSolverCallback,
} from "@/components/views/strategies/linearEquations/LinearPerturbationResearch.vue";
import { useMethods } from "@/composables/useMethods";
import type {
    CalculationResult,
    IterativeLinearExtra,
    IterativeLinearStep,
    MethodStrategy,
} from "@/types";
import { isCalculationError } from "@/types";

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
);

const props = withDefaults(
    defineProps<{
        isSor?: boolean;
        defaultOmega?: number;
        solutionTitle?: string;
    }>(),
    {
        isSor: false,
        defaultOmega: 1.25,
        solutionTitle: "Rozwiązanie i przebieg iteracji",
    },
);

const { getActive } = useMethods();

const matrixSize = ref(3);
const matrixA = ref<number[][]>([
    [4, -1, 1],
    [-1, 4, -2],
    [1, -2, 4],
]);
const vectorB = ref<number[]>([1, 9, -7]);
const initialGuess = ref<number[]>([0, 0, 0]);
const tolerance = ref(0.0001);
const maxIterations = ref(50);
const omega = ref(props.defaultOmega);

const result = ref<CalculationResult<
    IterativeLinearStep,
    IterativeLinearExtra
> | null>(null);
const error = ref<string | null>(null);
const isLoading = ref(true);
const activeStrategy = ref<MethodStrategy<
    Record<string, any>,
    IterativeLinearStep,
    IterativeLinearExtra
> | null>(null);
let debounceTimer: ReturnType<typeof setTimeout> | null = null;

const handleSizeChange = (newSize: number) => {
    const size = Math.max(2, Math.min(6, newSize));
    matrixSize.value = size;

    const newA: number[][] = [];
    const newB: number[] = [];
    const newGuess: number[] = [];

    for (let i = 0; i < size; i++) {
        const row: number[] = [];
        for (let j = 0; j < size; j++) {
            row.push(matrixA.value[i]?.[j] ?? (i === j ? 4 : 0));
        }
        newA.push(row);
        newB.push(vectorB.value[i] ?? 0);
        newGuess.push(initialGuess.value[i] ?? 0);
    }

    matrixA.value = newA;
    vectorB.value = newB;
    initialGuess.value = newGuess;
};

const serializeMatrix = (): string => {
    return matrixA.value.map((row) => row.join(", ")).join("\n");
};

const serializeVector = (): string => {
    return vectorB.value.join(", ");
};

const serializeInitialGuess = (): string => {
    return initialGuess.value.join(", ");
};

const calculate = async () => {
    try {
        const strategy =
            await getActive<
                MethodStrategy<
                    Record<string, any>,
                    IterativeLinearStep,
                    IterativeLinearExtra
                >
            >();
        if (strategy) {
            activeStrategy.value = strategy;
            const params: Record<string, any> = {
                matrixA: serializeMatrix(),
                vectorB: serializeVector(),
                initialGuess: serializeInitialGuess(),
                tolerance: tolerance.value,
                maxIterations: maxIterations.value,
            };
            if (props.isSor) {
                params.omega = omega.value;
            }

            const res = strategy.execute(params);
            if (isCalculationError(res)) {
                error.value = res.error;
                result.value = null;
            } else {
                error.value = null;
                result.value = res;
            }
            await nextTick();
        }
    } finally {
        isLoading.value = false;
    }
};

onMounted(() => {
    calculate();
});

watch(
    [matrixA, vectorB, initialGuess, tolerance, maxIterations, omega],
    () => {
        if (debounceTimer) clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
            calculate();
        }, 300);
    },
    { deep: true },
);

onUnmounted(() => {
    if (debounceTimer) clearTimeout(debounceTimer);
});

const solvePerturbedForResearch: PerturbedSolverCallback = (
    perturbedA,
    perturbedB,
) => {
    const strategy = activeStrategy.value;
    if (!strategy) return null;

    const params: Record<string, any> = {
        matrixA: perturbedA,
        vectorB: perturbedB,
        initialGuess: initialGuess.value,
        tolerance: tolerance.value,
        maxIterations: maxIterations.value,
    };
    if (props.isSor) {
        params.omega = omega.value;
    }

    const res = strategy.execute(params);
    if (isCalculationError(res)) {
        return { error: res.error };
    }

    const lastStep = res.iterations?.[res.iterations.length - 1];
    const solution = lastStep ? lastStep.values : (res.value as number[]);
    return {
        solution,
        iterations: res.totalIterations,
    };
};
</script>

<template>
    <Method :loading="isLoading" :solution-title="solutionTitle">
        <template #input>
            <div class="space-y-4">
                <div class="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    <div>
                        <FieldLabel>Wymiar macierzy A (N x N)</FieldLabel>
                        <FormInput
                            type="number"
                            min="2"
                            max="6"
                            :model-value="matrixSize"
                            @update:model-value="
                                handleSizeChange(Number($event))
                            "
                            class="w-full text-center"
                        />
                    </div>

                    <div>
                        <FieldLabel>Tolerancja (ε)</FieldLabel>
                        <FormInput
                            type="number"
                            step="any"
                            v-model="tolerance"
                            class="w-full text-center"
                        />
                    </div>

                    <div>
                        <FieldLabel>Maks. iteracji</FieldLabel>
                        <FormInput
                            type="number"
                            min="1"
                            max="500"
                            v-model="maxIterations"
                            class="w-full text-center"
                        />
                    </div>

                    <div v-if="isSor">
                        <FieldLabel>Współczynnik relaksacji (ω)</FieldLabel>
                        <FormInput
                            type="number"
                            step="0.05"
                            min="0.01"
                            max="1.99"
                            v-model="omega"
                            class="w-full text-center font-bold"
                        />
                    </div>
                </div>

                <div>
                    <FieldLabel>Macierz rozszerzona [A | b]</FieldLabel>
                    <div class="overflow-x-auto py-1">
                        <div class="inline-block space-y-2">
                            <div
                                v-for="(row, rIdx) in matrixA"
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
                                    v-model="matrixA[rIdx]![cIdx]"
                                    class="w-16 text-center"
                                />
                                <span
                                    class="text-analog-orange px-1 font-bold select-none"
                                    >|</span
                                >
                                <FormInput
                                    type="number"
                                    v-model="vectorB[rIdx]"
                                    class="text-analog-orange-dark w-16 text-center font-semibold"
                                />
                                <span class="text-analog-gray-light select-none"
                                    >]</span
                                >
                            </div>
                        </div>
                    </div>
                </div>

                <div>
                    <FieldLabel
                        >Przybliżenie początkowe x<sup>(0)</sup></FieldLabel
                    >
                    <div class="overflow-x-auto py-1">
                        <div class="flex items-center gap-2">
                            <span class="text-analog-gray-light select-none"
                                >[</span
                            >
                            <div
                                v-for="(_, idx) in initialGuess"
                                :key="idx"
                                class="flex flex-col items-center gap-1"
                            >
                                <FormInput
                                    type="number"
                                    v-model="initialGuess[idx]"
                                    class="w-16 text-center"
                                />
                                <span
                                    class="text-analog-gray-light text-[10px]"
                                >
                                    x<sub>{{ idx + 1 }}</sub
                                    ><sup>(0)</sup>
                                </span>
                            </div>
                            <span class="text-analog-gray-light select-none"
                                >]</span
                            >
                        </div>
                    </div>
                </div>
            </div>
        </template>

        <template #solution>
            <div v-if="isLoading" class="space-y-4">
                <SkeletonLoader type="table" :rows="4" />
            </div>

            <div v-else-if="error" class="text-sm font-medium text-rose-600">
                {{ error }}
            </div>

            <div v-else-if="result" class="space-y-4">
                <!-- Solutions badges -->
                <div
                    class="text-analog-dark flex flex-wrap gap-3 text-base font-medium"
                >
                    <ResultLabel
                        v-for="(val, idx) in result.value as number[]"
                        :key="idx"
                    >
                        x<sub>{{ idx + 1 }}</sub> = {{ val }}
                    </ResultLabel>
                </div>

                <!-- Reordering notice -->
                <div
                    v-if="result.message"
                    class="rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900"
                >
                    {{ result.message }}
                </div>

                <!-- Info metrics -->
                <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div
                        class="border-analog-gray-light bg-analog-paper-light rounded-lg border p-3"
                    >
                        <span
                            class="text-analog-dark/60 block text-xs font-semibold uppercase"
                        >
                            Status zbieżności
                        </span>
                        <span
                            :class="[
                                'text-sm font-bold',
                                result.converged
                                    ? 'text-emerald-700'
                                    : 'text-amber-700',
                            ]"
                        >
                            {{
                                result.converged
                                    ? "Zbieżna (osiągnięto ε)"
                                    : "Limit iteracji (brak pełnej zbieżności)"
                            }}
                        </span>
                    </div>

                    <div
                        class="border-analog-gray-light bg-analog-paper-light rounded-lg border p-3"
                    >
                        <span
                            class="text-analog-dark/60 block text-xs font-semibold uppercase"
                        >
                            Liczba iteracji
                        </span>
                        <span class="text-analog-orange-dark text-sm font-bold">
                            {{ result.totalIterations }} / {{ maxIterations }}
                        </span>
                    </div>

                    <div
                        class="border-analog-gray-light bg-analog-paper-light rounded-lg border p-3"
                    >
                        <span
                            class="text-analog-dark/60 block text-xs font-semibold uppercase"
                        >
                            Dominacja przekątniowa
                        </span>
                        <span
                            :class="[
                                'text-sm font-bold',
                                result.isDiagonallyDominant
                                    ? 'text-emerald-700'
                                    : 'text-analog-dark/70',
                            ]"
                        >
                            {{
                                result.isDiagonallyDominant
                                    ? "Tak (silnie dominująca)"
                                    : "Nie (brak silnej dominacji)"
                            }}
                        </span>
                    </div>
                </div>

                <!-- Convergence chart -->
                <div
                    v-if="result.chartData && result.chartData.data"
                    class="border-analog-gray-light bg-analog-paper-light rounded-lg border p-4"
                >
                    <div
                        class="text-analog-gray mb-2 text-xs font-bold tracking-wider uppercase"
                    >
                        Zbieżność zmiennych w kolejnych iteracjach
                    </div>
                    <div class="h-64">
                        <Line
                            :data="result.chartData.data"
                            :options="result.chartData.options"
                        />
                    </div>
                </div>

                <!-- Iteration table -->
                <div
                    v-if="result.iterations && result.iterations.length"
                    class="border-analog-gray-light bg-analog-paper-light overflow-x-auto rounded-lg border"
                >
                    <table
                        class="min-w-full text-left text-xs whitespace-nowrap"
                    >
                        <thead
                            class="border-analog-gray-light bg-analog-paper border-b uppercase"
                        >
                            <tr>
                                <th class="px-4 py-3 font-semibold">k</th>
                                <th
                                    v-for="(_, idx) in matrixSize"
                                    :key="idx"
                                    class="text-analog-orange-dark px-4 py-3 font-semibold"
                                >
                                    x<sub>{{ idx + 1 }}</sub
                                    ><sup>(k)</sup>
                                </th>
                                <th class="px-4 py-3 font-semibold">
                                    ||x<sup>(k)</sup> - x<sup>(k-1)</sup>||<sub
                                        >∞</sub
                                    >
                                </th>
                                <th class="px-4 py-3 font-semibold">
                                    ||r<sup>(k)</sup>||<sub>∞</sub>
                                </th>
                            </tr>
                        </thead>
                        <tbody class="divide-analog-gray-light divide-y">
                            <tr
                                v-for="row in result.iterations"
                                :key="row.iteration"
                                class="hover:bg-analog-paper/50 transition-colors"
                            >
                                <td
                                    class="text-analog-gray-light px-4 py-2.5 font-bold"
                                >
                                    {{ row.iteration }}
                                </td>
                                <td
                                    v-for="(val, vIdx) in row.values"
                                    :key="vIdx"
                                    class="text-analog-dark px-4 py-2.5 font-medium"
                                >
                                    {{ val }}
                                </td>
                                <td class="text-analog-dark px-4 py-2.5">
                                    {{ row.diff }}
                                </td>
                                <td class="text-analog-gray px-4 py-2.5">
                                    {{ row.residualNorm }}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </template>

        <template #research>
            <LinearPerturbationResearch
                :matrix-a="matrixA"
                :vector-b="vectorB"
                :solve-perturbed="solvePerturbedForResearch"
                :method-label="activeStrategy?.name"
            />
        </template>
    </Method>
</template>
