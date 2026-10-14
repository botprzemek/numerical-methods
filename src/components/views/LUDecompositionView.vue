<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted, nextTick } from "vue";
import Card from "@/components/common/Card.vue";
import SkeletonLoader from "@/components/common/Skeleton.vue";
import { useMethods } from "@/composables/useMethods";
import type { CalculationResult } from "@/types";

const { getActiveStrategy } = useMethods();

const matrixA = ref("2, -1, 1\n3, 3, 9\n3, 3, 5");
const vectorB = ref("1, 0, 4");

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
                            Macierz A (n x n)
                        </label>
                        <textarea
                            v-model="matrixA"
                            rows="4"
                            class="border-analog-dark/30 bg-analog-paper-light text-analog-dark focus:border-analog-orange w-full rounded-lg border p-3 text-sm transition focus:outline-none"
                        ></textarea>
                    </div>

                    <div>
                        <label class="mb-2 block text-sm">
                            Wektor wyrazów wolnych b
                        </label>
                        <input
                            type="text"
                            v-model="vectorB"
                            class="border-analog-dark/30 bg-analog-paper-light text-analog-dark focus:border-analog-orange w-full rounded-lg border px-4 py-2.5 text-sm transition focus:outline-none"
                        />
                    </div>
                </div>
            </Card>

            <Card title="Wyniki Rozkładu">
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

                    <div
                        v-else-if="result.iterations && result.iterations[0]"
                        class="space-y-4"
                    >
                        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div
                                class="border-analog-dark/20 bg-analog-paper-light rounded-lg border p-4"
                            >
                                <span class="text-analog-gray mb-2 text-xs">
                                    Macierz Dolna (L)
                                </span>
                                <div
                                    v-for="(row, i) in result.iterations[0].L"
                                    :key="i"
                                    class="text-analog-dark text-sm"
                                >
                                    [ {{ row.join(", ") }} ]
                                </div>
                            </div>

                            <div
                                class="border-analog-dark/20 bg-analog-paper-light rounded-lg border p-4"
                            >
                                <span class="text-analog-gray mb-2 text-xs">
                                    Macierz Górna (U)
                                </span>
                                <div
                                    v-for="(row, i) in result.iterations[0].U"
                                    :key="i"
                                    class="text-analog-dark text-sm"
                                >
                                    [ {{ row.join(", ") }} ]
                                </div>
                            </div>
                        </div>

                        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div
                                class="border-analog-dark/20 bg-analog-paper-light rounded-lg border p-4"
                            >
                                <span class="text-analog-gray text-xs">
                                    Wektor pomocniczy y (Ly = b)
                                </span>
                                <div class="text-analog-dark">
                                    [ {{ result.iterations[0].y.join(", ") }} ]
                                </div>
                            </div>

                            <div
                                class="border-analog-dark/20 bg-analog-paper-light rounded-lg border p-4"
                            >
                                <span class="text-analog-orange-dark text-xs">
                                    Rozwiązanie x (Ux = y)
                                </span>
                                <div
                                    class="text-analog-orange-dark text-base font-bold"
                                >
                                    [ {{ result.value.join(", ") }} ]
                                </div>
                            </div>
                        </div>
                    </div>
                </template>
            </Card>
        </div>
    </div>
</template>
