<script setup lang="ts">
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
} from "chart.js";
import { ref, watch, onMounted, onUnmounted, nextTick } from "vue";
import { Line } from "vue-chartjs";
import Card from "@/components/common/Card.vue";
import SkeletonLoader from "@/components/common/Skeleton.vue";
import { useMethods } from "@/composables/useMethods";
import type { CalculationResult } from "@/types";

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
);

const { getActiveStrategy } = useMethods();

const points = ref([
    { exact: 10, approx: 9.8 },
    { exact: 50, approx: 50.5 },
    { exact: 100, approx: 99.1 },
]);

const result = ref<CalculationResult | null>(null);
const isLoading = ref(true);
let debounceTimer: ReturnType<typeof setTimeout> | null = null;

const calculate = async () => {
    try {
        const strategy = await getActiveStrategy();
        if (strategy) {
            const res = strategy.execute({
                dataPoints: points.value,
            });
            result.value = res;
            await nextTick();
        }
    } finally {
        isLoading.value = false;
    }
};

const triggerImmediateCalculation = () => {
    if (debounceTimer) {
        clearTimeout(debounceTimer);
        debounceTimer = null;
    }
    calculate();
};

const addPoint = () => {
    points.value.push({ exact: 0, approx: 0 });
    triggerImmediateCalculation();
};

const removePoint = (index: number) => {
    points.value.splice(index, 1);
    triggerImmediateCalculation();
};

const movePoint = (index: number, direction: "up" | "down") => {
    if (direction === "up" && index > 0) {
        const temp = points.value[index];
        points.value[index] = points.value[index - 1];
        points.value[index - 1] = temp;
        triggerImmediateCalculation();
    } else if (direction === "down" && index < points.value.length - 1) {
        const temp = points.value[index];
        points.value[index] = points.value[index + 1];
        points.value[index + 1] = temp;
        triggerImmediateCalculation();
    }
};

onMounted(() => {
    calculate();
});

watch(
    points,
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
                <div>
                    <label class="mb-2 text-sm">
                        Wartości punktów pomiarowych
                    </label>

                    <div class="space-y-2">
                        <div
                            class="text-analog-dark/60 flex gap-2 text-xs font-semibold"
                        >
                            <span class="flex-1">Dokładna</span>
                            <span class="flex-1">Przybliżona</span>
                            <span class="w-16"></span>
                        </div>

                        <div
                            v-for="(point, index) in points"
                            :key="index"
                            class="flex items-center gap-2"
                        >
                            <input
                                type="number"
                                step="any"
                                v-model.number="point.exact"
                                class="border-analog-dark/30 bg-analog-paper-light text-analog-dark focus:border-analog-orange flex-1 rounded-lg border px-3 py-2 text-sm transition focus:outline-none"
                            />
                            <input
                                type="number"
                                step="any"
                                v-model.number="point.approx"
                                class="border-analog-dark/30 bg-analog-paper-light text-analog-dark focus:border-analog-orange flex-1 rounded-lg border px-3 py-2 text-sm transition focus:outline-none"
                            />

                            <div
                                class="flex w-16 items-center justify-end gap-1"
                            >
                                <div class="flex flex-col">
                                    <button
                                        @click="movePoint(index, 'up')"
                                        :disabled="index === 0"
                                        class="text-analog-dark/40 hover:text-analog-orange transition-colors disabled:opacity-20"
                                    >
                                        <svg
                                            class="h-3.5 w-3.5"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path
                                                stroke-linecap="round"
                                                stroke-linejoin="round"
                                                stroke-width="2"
                                                d="M5 15l7-7 7 7"
                                            />
                                        </svg>
                                    </button>
                                    <button
                                        @click="movePoint(index, 'down')"
                                        :disabled="index === points.length - 1"
                                        class="text-analog-dark/40 hover:text-analog-orange transition-colors disabled:opacity-20"
                                    >
                                        <svg
                                            class="h-3.5 w-3.5"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path
                                                stroke-linecap="round"
                                                stroke-linejoin="round"
                                                stroke-width="2"
                                                d="M19 9l-7 7-7-7"
                                            />
                                        </svg>
                                    </button>
                                </div>
                                <button
                                    @click="removePoint(index)"
                                    class="text-analog-dark/40 hover:text-analog-orange-dark ml-1 transition-colors"
                                >
                                    <svg
                                        class="h-4 w-4"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            stroke-linecap="round"
                                            stroke-linejoin="round"
                                            stroke-width="2"
                                            d="M6 18L18 6M6 6l12 12"
                                        />
                                    </svg>
                                </button>
                            </div>
                        </div>

                        <button
                            @click="addPoint"
                            class="border-analog-gray-light bg-analog-bg text-analog-dark hover:border-analog-orange hover:text-analog-orange mt-3 flex w-full items-center justify-center rounded-lg border py-2.5 text-xs font-semibold transition hover:cursor-pointer"
                        >
                            Dodaj punkt
                        </button>
                    </div>
                </div>
            </Card>

            <Card title="Rozwiązanie">
                <div v-if="isLoading" class="space-y-4">
                    <SkeletonLoader type="chart" />
                    <SkeletonLoader type="table" :rows="3" />
                </div>

                <template v-else-if="result">
                    <div
                        v-if="result.chartData && result.chartData.data"
                        class="border-analog-dark/20 bg-analog-paper-light rounded-lg border p-4"
                    >
                        <div class="h-64">
                            <Line
                                :data="result.chartData.data"
                                :options="result.chartData.options"
                            />
                        </div>
                    </div>

                    <div
                        v-if="result.iterations && result.iterations.length"
                        class="border-analog-gray-light bg-analog-paper-light overflow-x-auto rounded-lg border"
                    >
                        <table
                            class="min-w-full text-left text-xs whitespace-nowrap"
                        >
                            <thead
                                class="border-analog-gray-light bg-analog-bg text-analog-dark border-b"
                            >
                                <tr>
                                    <th class="px-4 py-3 font-semibold">N</th>
                                    <th class="px-4 py-3 font-semibold">
                                        Dokładna
                                    </th>
                                    <th class="px-4 py-3 font-semibold">
                                        Przybliżona
                                    </th>
                                    <th
                                        class="text-analog-orange-dark px-4 py-3 font-semibold"
                                    >
                                        BB
                                    </th>
                                    <th
                                        class="text-analog-dark px-4 py-3 font-semibold"
                                    >
                                        BW
                                    </th>
                                    <th
                                        class="text-analog-orange px-4 py-3 font-semibold"
                                    >
                                        BP (%)
                                    </th>
                                </tr>
                            </thead>
                            <tbody
                                class="divide-analog-dark/15 bg-analog-paper-light divide-y"
                            >
                                <tr
                                    v-for="row in result.iterations"
                                    :key="row.step"
                                    class="hover:bg-analog-olive/10 transition-colors"
                                >
                                    <td
                                        class="text-analog-gray-light px-4 py-2.5 font-bold"
                                    >
                                        {{ row.step }}
                                    </td>
                                    <td class="text-analog-dark px-4 py-2.5">
                                        {{ row.x }}
                                    </td>
                                    <td class="text-analog-dark px-4 py-2.5">
                                        {{ row.approx }}
                                    </td>
                                    <td
                                        class="text-analog-orange-dark px-4 py-2.5 font-medium"
                                    >
                                        {{ row.bb }}
                                    </td>
                                    <td
                                        class="text-analog-dark px-4 py-2.5 font-medium"
                                    >
                                        {{ row.bw }}
                                    </td>
                                    <td
                                        class="text-analog-orange px-4 py-2.5 font-bold"
                                    >
                                        {{ row.bp }}
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </template>
            </Card>
        </div>
    </div>
</template>
