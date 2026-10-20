<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted, nextTick } from "vue";
import FieldLabel from "@/components/common/FieldLabel.vue";
import FormInput from "@/components/common/FormInput.vue";
import Method from "@/components/common/Method.vue";
import SkeletonLoader from "@/components/common/Skeleton.vue";
import { useMethods } from "@/composables/useMethods";
import type { GaussEliminationStrategy } from "@/core/strategies/linearEquations/GaussElimination";
import {
    isCalculationError,
    type CalculationResult,
    type GaussEliminationStep,
} from "@/types";

const { getActive } = useMethods();

const matrixSize = ref(3);
const matrixA = ref<number[][]>([
    [2, 1, -1],
    [-3, -1, 2],
    [-2, 1, 2],
]);
const vectorB = ref<number[]>([8, -11, -3]);

const result = ref<CalculationResult<GaussEliminationStep> | null>(null);
const error = ref<string | null>(null);
const isLoading = ref(true);
let debounceTimer: ReturnType<typeof setTimeout> | null = null;

const handleSizeChange = (newSize: number) => {
    const size = Math.max(2, Math.min(6, newSize));
    matrixSize.value = size;

    const newA: number[][] = [];
    const newB: number[] = [];

    for (let i = 0; i < size; i++) {
        const row: number[] = [];
        for (let j = 0; j < size; j++) {
            row.push(matrixA.value[i]?.[j] ?? (i === j ? 1 : 0));
        }
        newA.push(row);
        newB.push(vectorB.value[i] ?? 0);
    }

    matrixA.value = newA;
    vectorB.value = newB;
};

const serializeMatrix = (): string => {
    return matrixA.value.map((row) => row.join(", ")).join("\n");
};

const serializeVector = (): string => {
    return vectorB.value.join(", ");
};

const calculate = async () => {
    try {
        const strategy = await getActive<GaussEliminationStrategy>();
        if (strategy) {
            const res = strategy.execute({
                matrixA: serializeMatrix(),
                vectorB: serializeVector(),
            });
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
    [matrixA, vectorB],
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
</script>

<template>
    <Method>
        <template #input>
            <div class="space-y-4">
                <div>
                    <FieldLabel>Wymiar macierzy (N x N)</FieldLabel>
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
            </div>
        </template>

        <template #solution>
            <div v-if="isLoading" class="space-y-4">
                <SkeletonLoader type="table" :rows="3" />
            </div>

            <div v-else-if="error" class="text-sm font-medium text-rose-600">
                {{ error }}
            </div>
            <template v-else-if="result">
                <div
                    v-if="typeof result.value === 'string'"
                    class="text-sm font-medium text-rose-600"
                >
                    {{ result.value }}
                </div>

                <div v-else class="space-y-4">
                    <div
                        class="border-analog-dark/20 bg-analog-paper-light rounded-lg border p-4"
                    >
                        <span class="text-analog-gray mb-2 block text-xs">
                            Wektor rozwiązań (x)
                        </span>
                        <div
                            class="text-analog-dark flex flex-wrap gap-3 text-base font-bold"
                        >
                            <span
                                v-for="(val, idx) in result.value"
                                :key="idx"
                                class="bg-analog-orange/10 border-analog-orange/30 text-analog-orange-dark rounded border px-3 py-1"
                            >
                                x<sub>{{ idx + 1 }}</sub> = {{ val }}
                            </span>
                        </div>
                    </div>

                    <div
                        v-if="result.iterations && result.iterations.length"
                        class="space-y-3"
                    >
                        <FieldLabel>Przebieg algorytmu</FieldLabel>

                        <div
                            v-for="step in result.iterations"
                            :key="step.step"
                            class="border-analog-dark/20 bg-analog-paper-light rounded-lg border p-4 text-xs"
                        >
                            <div
                                class="border-analog-dark/15 text-analog-dark mb-2 border-b pb-2 font-semibold"
                            >
                                {{ step.desc }}
                            </div>

                            <div
                                v-if="step.type === 'elimination'"
                                class="overflow-x-auto py-1 text-sm leading-relaxed"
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
                                        class="text-analog-orange px-1 font-bold select-none"
                                        >|</span
                                    >
                                    <span
                                        class="text-analog-orange-dark w-12 text-right font-semibold"
                                    >
                                        {{ step.vectorState[rIdx]?.toFixed(2) }}
                                    </span>
                                    <span
                                        class="text-analog-gray-light select-none"
                                        >]</span
                                    >
                                </div>
                            </div>

                            <div v-else class="space-y-2 py-1 text-sm">
                                <div
                                    v-for="(sub, idx) in step.backSubSteps"
                                    :key="idx"
                                    class="text-analog-dark flex items-center gap-3"
                                >
                                    <span
                                        class="text-analog-orange-dark w-10 font-bold"
                                        >{{ sub.varName }}</span
                                    >
                                    <span>=</span>
                                    <span class="text-analog-gray">{{
                                        sub.expression
                                    }}</span>
                                    <span>=</span>
                                    <span class="font-bold">{{ sub.val }}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </template>
        </template>
    </Method>
</template>
