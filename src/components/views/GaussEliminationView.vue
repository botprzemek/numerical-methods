<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted, nextTick } from "vue";
import Card from "@/components/common/Card.vue";
import SkeletonLoader from "@/components/common/Skeleton.vue";
import { useMethods } from "@/composables/useMethods";
import type { CalculationResult } from "@/types";

const { getActiveStrategy } = useMethods();

const matrixA = ref("2, 1, -1\n-3, -1, 2\n-2, 1, 2");
const vectorB = ref("8, -11, -3");

const result = ref<CalculationResult | null>(null);
const isLoading = ref(true);
let debounceTimer: ReturnType<typeof setTimeout> | null = null;

const calculate = async () => {
    try {
        const strategy = await getActiveStrategy();
        if (strategy) {
            const res = strategy.execute({
                matrixA: matrixA.value,
                vectorB: vectorB.value,
            });
            result.value = res;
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
    <div class="w-full flex-1 overflow-y-auto p-4">
        <div class="flex w-full flex-col space-y-4">
            <Card title="Dane wejściowe">
                <div class="space-y-4">
                    <div>
                        <label class="mb-2 block text-sm">
                            Macierz A (wiersze oddzielone nową linią, kolumny
                            przecinkami)
                        </label>
                        <textarea
                            v-model="matrixA"
                            rows="4"
                            class="border-analog-dark/30 bg-analog-paper-light text-analog-dark focus:border-analog-orange w-full rounded-lg border p-3 text-sm transition focus:outline-none"
                        ></textarea>
                    </div>

                    <div>
                        <label class="mb-2 block text-sm">
                            Wektor wyrazów wolnych b (rozdzielany przecinkami)
                        </label>
                        <input
                            type="text"
                            v-model="vectorB"
                            class="border-analog-dark/30 bg-analog-paper-light text-analog-dark focus:border-analog-orange w-full rounded-lg border px-4 py-2.5 text-sm transition focus:outline-none"
                        />
                    </div>
                </div>
            </Card>

            <Card title="Rozwiązanie">
                <div v-if="isLoading" class="space-y-4">
                    <SkeletonLoader type="table" :rows="3" />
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
                            <span class="text-analog-gray mb-2 text-xs">
                                Wektor rozwiązań (x)
                            </span>
                            <div
                                class="text-analog-dark flex flex-wrap gap-3 text-base font-bold"
                            >
                                <span
                                    v-for="(val, idx) in result.value"
                                    :key="idx"
                                    class="bg-analog-olive/20 rounded px-3 py-1"
                                >
                                    x<sub>{{ idx + 1 }}</sub> = {{ val }}
                                </span>
                            </div>
                        </div>

                        <div
                            v-if="result.iterations && result.iterations.length"
                            class="space-y-3"
                        >
                            <h4
                                class="text-analog-dark text-xs font-bold tracking-wider uppercase"
                            >
                                Kroki eliminacji w przód
                            </h4>

                            <div class="space-y-3">
                                <div
                                    v-for="step in result.iterations"
                                    :key="step.step"
                                    class="border-analog-dark/15 bg-analog-paper-light rounded-lg border p-3.5 text-xs"
                                >
                                    <div
                                        class="border-analog-dark/10 mb-2 flex items-center justify-between border-b pb-2"
                                    >
                                        <span class="text-analog-dark-soft">
                                            {{ step.step }}.
                                            {{ step.desc }}
                                        </span>
                                    </div>

                                    <div
                                        class="overflow-x-auto py-1 text-sm leading-relaxed"
                                    >
                                        <div
                                            v-for="(
                                                row, rIdx
                                            ) in step.matrixState"
                                            :key="rIdx"
                                            class="flex items-center gap-3 whitespace-nowrap"
                                        >
                                            <span
                                                class="text-analog-dark/40 select-none"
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

                                            <!-- Separator pomiędzy A i b -->
                                            <span
                                                class="text-analog-orange/60 px-1 font-bold select-none"
                                                >|</span
                                            >

                                            <span
                                                class="text-analog-orange-dark w-12 text-right font-semibold"
                                            >
                                                {{
                                                    step.vectorState[
                                                        rIdx
                                                    ]?.toFixed(2)
                                                }}
                                            </span>

                                            <span
                                                class="text-analog-dark/40 select-none"
                                                >]</span
                                            >
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </template>
            </Card>
        </div>
    </div>
</template>
