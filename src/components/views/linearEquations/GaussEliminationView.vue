<script setup lang="ts">
import { ref } from "vue";
import Method from "@/components/data/Method.vue";
import ResultLabel from "@/components/data/ResultLabel.vue";
import FormInput from "@/components/form/FormInput.vue";
import FieldLabel from "@/components/form/FormLabel.vue";
import MatrixEditor from "@/components/form/MatrixEditor.vue";
import LinearPerturbationResearch from "@/components/views/linearEquations/LinearPerturbationResearch.vue";
import { useMethodCalculation } from "@/composables/useMethodCalculation";
import { resizeSquareMatrix, resizeVector } from "@/core/MatrixUtils";
import {
    createPlaceholder,
    type GaussEliminationStrategy,
} from "@/core/methods/linearEquations/GaussElimination";

const matrixSize = ref(3);
const matrixA = ref<number[][]>([
    [2, 1, -1],
    [-3, -1, 2],
    [-2, 1, 2],
]);
const vectorB = ref<number[]>([8, -11, -3]);

const { result, error, isLoading } =
    useMethodCalculation<GaussEliminationStrategy>(
        () => ({
            matrixA: matrixA.value,
            vectorB: vectorB.value,
        }),
        [matrixA, vectorB],
        {
            placeholderResult: () => createPlaceholder(matrixSize.value),
        },
    );

const handleSizeChange = (newSize: number) => {
    const size = Math.max(2, Math.min(6, newSize));
    matrixSize.value = size;
    matrixA.value = resizeSquareMatrix(matrixA.value, size, 1);
    vectorB.value = resizeVector(vectorB.value, size);
};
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
                    <FieldLabel>Macierz rozszerzona [A | b]</FieldLabel>
                    <MatrixEditor :matrix-a="matrixA" :vector-b="vectorB" />
                </div>
            </div>
        </template>

        <template #solution>
            <div v-if="result" class="space-y-4">
                <div
                    class="text-analog-dark flex flex-wrap gap-3 text-base font-medium"
                >
                    <ResultLabel v-for="(val, idx) in result.value" :key="idx">
                        x<sub>{{ idx + 1 }}</sub> = {{ val }}
                    </ResultLabel>
                </div>

                <div
                    v-if="result.iterations && result.iterations.length"
                    class="space-y-3"
                >
                    <template
                        v-for="step in result.iterations"
                        :key="step.step"
                    >
                        <FieldLabel>{{ step.desc }}</FieldLabel>
                        <div
                            class="border-analog-gray-light bg-analog-paper-light rounded-lg border p-4 text-xs transition-colors duration-150"
                        >
                            <div
                                v-if="step.type === 'elimination'"
                                class="overflow-x-auto text-sm leading-relaxed"
                            >
                                <div
                                    v-for="(row, rIdx) in step.matrixState"
                                    :key="rIdx"
                                    class="flex items-center gap-3 whitespace-nowrap"
                                >
                                    <span
                                        class="text-analog-gray-light select-none"
                                        >[</span
                                    >
                                    <div class="flex gap-3">
                                        <span
                                            v-for="(val, cIdx) in row"
                                            :key="cIdx"
                                            class="text-analog-dark w-12 text-right"
                                        >
                                            {{ val.toFixed(2) }}
                                        </span>
                                    </div>
                                    <span
                                        class="text-analog-orange px-1 select-none"
                                        >|</span
                                    >
                                    <span
                                        class="text-analog-orange-dark w-12 text-right"
                                    >
                                        {{ step.vectorState[rIdx]?.toFixed(2) }}
                                    </span>
                                    <span
                                        class="text-analog-gray-light select-none"
                                        >]</span
                                    >
                                </div>
                            </div>

                            <div v-else class="space-y-2 text-sm">
                                <div
                                    v-for="(sub, idx) in step.backSubSteps"
                                    :key="idx"
                                    class="text-analog-dark flex items-center gap-3"
                                >
                                    <span
                                        class="text-analog-orange-dark font-bold"
                                        >x<sub>{{ idx + 1 }}</sub></span
                                    >
                                    <span>=</span>
                                    <span class="text-analog-gray">{{
                                        sub.expression
                                    }}</span>
                                    <span>=</span>
                                    <span>{{ sub.val }}</span>
                                </div>
                            </div>
                        </div>
                    </template>
                </div>
            </div>
        </template>

        <template #research>
            <LinearPerturbationResearch
                :matrix-a="matrixA"
                :vector-b="vectorB"
            />
        </template>
    </Method>
</template>
