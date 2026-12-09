<script setup lang="ts">
import { ref } from "vue";
import Chart from "@/components/common/Chart.vue";
import FieldLabel from "@/components/common/FieldLabel.vue";
import FormInput from "@/components/common/FormInput.vue";
import MatrixEditor from "@/components/common/MatrixEditor.vue";
import Method from "@/components/common/Method.vue";
import MetricCard from "@/components/common/MetricCard.vue";
import ResultLabel from "@/components/common/ResultLabel.vue";
import SkeletonLoader from "@/components/common/Skeleton.vue";
import Table from "@/components/common/Table.vue";
import TableHeader from "@/components/common/TableHeader.vue";
import TableRow from "@/components/common/TableRow.vue";
import LinearPerturbationResearch, {
    type PerturbedSolverCallback,
} from "@/components/views/strategies/linearEquations/LinearPerturbationResearch.vue";
import { useMethodCalculation } from "@/composables/useMethodCalculation";
import { resizeSquareMatrix, resizeVector } from "@/core/MatrixUtils";
import type {
    IterativeLinearExtra,
    IterativeLinearStep,
    MethodStrategy,
} from "@/types";
import { isCalculationError } from "@/types";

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

const activeStrategy = ref<MethodStrategy<
    Record<string, any>,
    IterativeLinearStep,
    IterativeLinearExtra
> | null>(null);

const { result, error, isLoading } = useMethodCalculation<
    MethodStrategy<
        Record<string, any>,
        IterativeLinearStep,
        IterativeLinearExtra
    >
>(
    () => ({
        matrixA: matrixA.value,
        vectorB: vectorB.value,
        initialGuess: initialGuess.value,
        tolerance: tolerance.value,
        maxIterations: maxIterations.value,
        ...(props.isSor ? { omega: omega.value } : {}),
    }),
    [matrixA, vectorB, initialGuess, tolerance, maxIterations, omega],
    {
        onStrategyLoaded: (strategy) => {
            activeStrategy.value = strategy;
        },
    },
);

const handleSizeChange = (newSize: number) => {
    const size = Math.max(2, Math.min(6, newSize));
    matrixSize.value = size;
    matrixA.value = resizeSquareMatrix(matrixA.value, size, 4);
    vectorB.value = resizeVector(vectorB.value, size);
    initialGuess.value = resizeVector(initialGuess.value, size);
};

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
    <Method :loading="isLoading" :error="error" :solution-title="solutionTitle">
        <template #input>
            <div class="space-y-4">
                <div class="grid grid-cols-2 gap-4 sm:grid-cols-3">
                    <div>
                        <FieldLabel>Wymiar macierzy A</FieldLabel>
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
                    <MatrixEditor :matrix-a="matrixA" :vector-b="vectorB" />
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
                                    class="w-28 text-center"
                                />
                                <span class="text-analog-gray text-[10px]">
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
                    <MetricCard>
                        <template #label>Status zbieżności</template>
                        <span
                            :class="[
                                result.converged
                                    ? 'text-emerald-700'
                                    : 'text-analog-orange-dark',
                            ]"
                        >
                            {{
                                result.converged
                                    ? "Zbieżna (osiągnięto ε)"
                                    : "Limit iteracji (brak pełnej zbieżności)"
                            }}
                        </span>
                    </MetricCard>

                    <MetricCard>
                        <template #label>Liczba iteracji</template>
                        <span class="text-analog-orange-dark">
                            {{ result.totalIterations }} / {{ maxIterations }}
                        </span>
                    </MetricCard>

                    <MetricCard>
                        <template #label>Dominacja przekątniowa</template>
                        <span
                            :class="[
                                result.isDiagonallyDominant
                                    ? 'text-emerald-700'
                                    : 'text-analog-gray',
                            ]"
                        >
                            {{
                                result.isDiagonallyDominant
                                    ? "Tak (silnie dominująca)"
                                    : "Nie (brak silnej dominacji)"
                            }}
                        </span>
                    </MetricCard>
                </div>

                <!-- Convergence chart -->
                <Chart
                    v-if="result.chartData && result.chartData.data"
                    type="line"
                    title="Zbieżność zmiennych w kolejnych iteracjach"
                    :data="result.chartData.data"
                    :options="result.chartData.options"
                />

                <!-- Iteration table -->
                <Table v-if="result.iterations && result.iterations.length">
                    <template #header>
                        <TableHeader>k</TableHeader>
                        <TableHeader
                            v-for="(_, idx) in matrixSize"
                            :key="idx"
                            class="text-analog-orange-dark"
                        >
                            x<sub>{{ idx + 1 }}</sub
                            ><sup>(k)</sup>
                        </TableHeader>
                        <TableHeader>
                            ||x<sup>(k)</sup> - x<sup>(k-1)</sup>||<sub>∞</sub>
                        </TableHeader>
                        <TableHeader>
                            ||r<sup>(k)</sup>||<sub>∞</sub>
                        </TableHeader>
                    </template>

                    <TableRow
                        v-for="row in result.iterations"
                        :key="row.iteration"
                    >
                        <td class="text-analog-dark px-4 py-2.5">
                            {{ row.iteration }}
                        </td>
                        <td
                            v-for="(val, vIdx) in row.values"
                            :key="vIdx"
                            class="text-analog-gray px-4 py-2.5 font-medium"
                        >
                            {{ val }}
                        </td>
                        <td class="text-analog-gray px-4 py-2.5">
                            {{ row.diff }}
                        </td>
                        <td class="text-analog-gray px-4 py-2.5">
                            {{ row.residualNorm }}
                        </td>
                    </TableRow>
                </Table>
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
