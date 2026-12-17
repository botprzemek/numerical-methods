<script setup lang="ts">
import { ref } from "vue";
import FieldLabel from "@/components/common/FieldLabel.vue";
import FormButton from "@/components/common/FormButton.vue";
import FormInput from "@/components/common/FormInput.vue";
import MatrixEditor from "@/components/common/MatrixEditor.vue";
import Method from "@/components/common/Method.vue";
import ResultLabel from "@/components/common/ResultLabel.vue";
import RowControls from "@/components/common/RowControls.vue";
import LinearPerturbationResearch from "@/components/views/strategies/linearEquations/LinearPerturbationResearch.vue";
import { useDynamicList } from "@/composables/useDynamicList";
import { useMethodCalculation } from "@/composables/useMethodCalculation";
import { formatValue } from "@/core/FormatUtils";
import { resizeSquareMatrix, resizeVector } from "@/core/MatrixUtils";
import type { LUDecompositionStrategy } from "@/core/methods/linearEquations/LUDecomposition";
import type { LUDecompositionIteration, LUSolveResult } from "@/types";

const matrixSize = ref(3);
const matrixA = ref<number[][]>([
    [2, -1, 1],
    [3, 3, 9],
    [3, 3, 5],
]);
const {
    items: vectorsB,
    add: addVectorB,
    remove: removeVectorBFromList,
} = useDynamicList<number[]>(
    [
        [1, 0, 4],
        [2, 1, 0],
    ],
    () => new Array(matrixSize.value).fill(0),
    { minLength: 1 },
);

const researchVectorIdx = ref(0);

const { result, error, isLoading } =
    useMethodCalculation<LUDecompositionStrategy>(
        () => ({
            matrixA: matrixA.value,
            vectorsB: vectorsB.value,
        }),
        [matrixA, vectorsB],
        {
            placeholderResult: () => {
                const n = matrixSize.value;
                const zeroMatrix = Array.from({ length: n }, () =>
                    new Array<number>(n).fill(0),
                );
                const zeroVec = new Array<number>(n).fill(0);
                return {
                    value: vectorsB.value.map(() => zeroVec),
                    iterations: [
                        {
                            P: zeroMatrix,
                            L: zeroMatrix,
                            U: zeroMatrix,
                            solutions: vectorsB.value.map(() => ({
                                b: zeroVec,
                                pb: zeroVec,
                                y: zeroVec,
                                x: zeroVec,
                            })),
                        },
                    ],
                };
            },
        },
    );

const handleSizeChange = (newSize: number) => {
    const size = Math.max(2, Math.min(6, newSize));
    matrixSize.value = size;
    matrixA.value = resizeSquareMatrix(matrixA.value, size, 1);
    vectorsB.value = vectorsB.value.map((vec) => resizeVector(vec, size));
};

const removeVectorB = (index: number) => {
    removeVectorBFromList(index);
    if (researchVectorIdx.value >= vectorsB.value.length) {
        researchVectorIdx.value = vectorsB.value.length - 1;
    }
};

const decompositionMatrices = ({ L, U }: LUDecompositionIteration) => [
    { label: "Macierz dolna (L)", values: L },
    { label: "Macierz górna (U)", values: U },
];

const solutionVectors = (sol: LUSolveResult) => [
    { label: "b", values: sol.b },
    { label: "Pb", values: sol.pb },
    { label: "y", values: sol.y, accent: true },
];
</script>

<template>
    <Method :loading="isLoading" :error="error">
        <template #input>
            <div class="space-y-4">
                <div>
                    <FieldLabel>Wymiar macierzy A (N x N)</FieldLabel>
                    <FormInput
                        type="number"
                        min="2"
                        max="6"
                        :model-value="matrixSize"
                        @update:model-value="handleSizeChange(Number($event))"
                        class="w-20 text-center"
                    />
                </div>

                <div>
                    <FieldLabel>Macierz A</FieldLabel>
                    <MatrixEditor :matrix-a="matrixA" />
                </div>

                <div>
                    <FieldLabel>Wektory wyrazów wolnych (b)</FieldLabel>
                    <TransitionGroup
                        name="list"
                        tag="div"
                        class="relative z-0 space-y-2"
                    >
                        <div v-for="(vRow, vIdx) in vectorsB" :key="vIdx">
                            <div
                                class="flex min-h-0 items-center gap-2 overflow-hidden"
                            >
                                <span
                                    class="text-analog-orange-dark text-xs font-bold"
                                >
                                    b<sub>{{ vIdx + 1 }}</sub> =
                                </span>
                                <span
                                    aria-hidden="true"
                                    class="text-analog-gray-light select-none"
                                    >[</span
                                >
                                <FormInput
                                    v-for="(_, cIdx) in vRow"
                                    :key="cIdx"
                                    type="number"
                                    :aria-label="`Wektor b${vIdx + 1}, element ${cIdx + 1}`"
                                    v-model="vectorsB[vIdx]![cIdx]"
                                    class="w-28 text-center"
                                />
                                <span
                                    aria-hidden="true"
                                    class="text-analog-gray-light select-none"
                                    >]</span
                                >
                                <RowControls
                                    v-if="vectorsB.length > 1"
                                    :movable="false"
                                    @remove="removeVectorB(vIdx)"
                                />
                            </div>
                        </div>

                        <FormButton key="add-vector-btn" @click="addVectorB">
                            Dodaj wektor b
                        </FormButton>
                    </TransitionGroup>
                </div>
            </div>
        </template>

        <template #solution>
            <div
                v-if="result && result.iterations && result.iterations[0]"
                class="grid grid-cols-1 gap-4 md:grid-cols-2"
            >
                <div
                    v-for="matrix in decompositionMatrices(
                        result.iterations[0],
                    )"
                    :key="matrix.label"
                >
                    <FieldLabel>{{ matrix.label }}</FieldLabel>
                    <div
                        class="border-analog-gray-light bg-analog-paper-light overflow-x-auto rounded-lg border p-4 text-sm leading-relaxed transition-colors duration-150"
                    >
                        <div
                            v-for="(row, i) in matrix.values"
                            :key="i"
                            class="flex items-center gap-3 whitespace-nowrap"
                        >
                            <span class="text-analog-gray-light select-none"
                                >[</span
                            >
                            <div class="flex gap-3">
                                <span
                                    v-for="(val, j) in row"
                                    :key="j"
                                    class="w-12 text-right"
                                    :class="
                                        i === j
                                            ? 'text-analog-orange-dark font-semibold'
                                            : 'text-analog-dark'
                                    "
                                >
                                    {{ val.toFixed(2) }}
                                </span>
                            </div>
                            <span class="text-analog-gray-light select-none"
                                >]</span
                            >
                        </div>
                    </div>
                </div>

                <div
                    v-for="(sol, idx) in result.iterations[0].solutions"
                    :key="idx"
                >
                    <FieldLabel>
                        Rozwiązanie dla wektora b<sub>{{ idx + 1 }}</sub>
                    </FieldLabel>
                    <div
                        class="border-analog-gray-light bg-analog-paper-light space-y-3 rounded-lg border p-4 transition-colors duration-150"
                    >
                        <div class="overflow-x-auto text-sm leading-relaxed">
                            <div
                                v-for="vector in solutionVectors(sol)"
                                :key="vector.label"
                                class="flex items-center gap-3 whitespace-nowrap"
                            >
                                <span
                                    class="text-analog-orange-dark w-28 text-xs font-bold"
                                >
                                    {{ vector.label }}
                                </span>
                                <span class="text-analog-gray-light select-none"
                                    >[</span
                                >
                                <div class="flex gap-3">
                                    <span
                                        v-for="(val, j) in vector.values"
                                        :key="j"
                                        class="w-12 text-right"
                                        :class="
                                            vector.accent
                                                ? 'text-analog-orange-dark font-semibold'
                                                : 'text-analog-dark'
                                        "
                                    >
                                        {{ val.toFixed(2) }}
                                    </span>
                                </div>
                                <span class="text-analog-gray-light select-none"
                                    >]</span
                                >
                            </div>
                        </div>

                        <div
                            class="text-analog-dark flex flex-wrap gap-3 text-base font-medium"
                        >
                            <ResultLabel v-for="(val, j) in sol.x" :key="j">
                                x<sub>{{ j + 1 }}</sub> =
                                {{ formatValue(val) }}
                            </ResultLabel>
                        </div>
                    </div>
                </div>
            </div>
        </template>

        <template #research>
            <div class="space-y-4">
                <div v-if="vectorsB.length > 1">
                    <FieldLabel>Badany wektor wyrazów wolnych</FieldLabel>
                    <div
                        role="tablist"
                        aria-label="Badany wektor wyrazów wolnych"
                        class="border-analog-gray-light bg-analog-paper-light flex w-full gap-1 rounded-lg border p-1"
                    >
                        <button
                            v-for="(_, idx) in vectorsB"
                            :key="idx"
                            type="button"
                            role="tab"
                            :aria-selected="researchVectorIdx === idx"
                            @click="researchVectorIdx = idx"
                            :class="[
                                'flex-1 rounded-md py-1.5 text-xs font-semibold transition-colors',
                                researchVectorIdx === idx
                                    ? 'bg-analog-orange text-white'
                                    : 'text-analog-gray hover:text-analog-dark',
                            ]"
                        >
                            b<sub>{{ idx + 1 }}</sub>
                        </button>
                    </div>
                </div>

                <LinearPerturbationResearch
                    :matrix-a="matrixA"
                    :vector-b="vectorsB[researchVectorIdx] ?? vectorsB[0] ?? []"
                />
            </div>
        </template>
    </Method>
</template>
