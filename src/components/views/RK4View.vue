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
import { ref, onMounted, nextTick } from "vue";
import { Line } from "vue-chartjs";
import { useMethods } from "@/composables/useMethods";

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
);

const { currentMethod } = useMethods();

const funcStr = ref("x + y");
const x0 = ref(0);
const y0 = ref(1);
const h = ref(0.1);
const stepsCount = ref(10);

const result = ref<any>(null);

const calculate = async () => {
    if (currentMethod.value?.strategy) {
        result.value = currentMethod.value.strategy.execute({
            funcStr: funcStr.value,
            x0: x0.value,
            y0: y0.value,
            h: h.value,
            stepsCount: stepsCount.value,
        });
        await nextTick();
    }
};

onMounted(() => {
    calculate();
});
</script>

<template>
    <div class="bg-analog-bg w-full flex-1 overflow-y-auto p-4">
        <div class="flex w-full flex-col space-y-4">
            <!-- FORMULARZ WEJŚCIOWY -->
            <div
                class="border-analog-dark/20 bg-analog-paper rounded-xl border p-4"
            >
                <h3
                    class="text-analog-dark mb-4 text-sm font-bold tracking-wider uppercase"
                >
                    Dane wejściowe
                </h3>

                <div class="space-y-4">
                    <div>
                        <label
                            class="text-analog-dark/80 mb-2 block text-xs font-semibold uppercase"
                        >
                            Równanie różniczkowe dy/dx = f(x, y)
                        </label>
                        <input
                            type="text"
                            v-model="funcStr"
                            placeholder="np. x + y"
                            class="border-analog-dark/30 bg-analog-paper-light text-analog-dark focus:border-analog-orange w-full rounded-lg border px-3 py-2 font-mono text-sm transition focus:outline-none"
                        />
                    </div>

                    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label
                                class="text-analog-dark/80 mb-2 block text-xs font-semibold uppercase"
                            >
                                Warunek początkowy (x0)
                            </label>
                            <input
                                type="number"
                                step="any"
                                v-model.number="x0"
                                class="border-analog-dark/30 bg-analog-paper-light text-analog-dark focus:border-analog-orange w-full rounded-lg border px-3 py-2 text-sm transition focus:outline-none"
                            />
                        </div>
                        <div>
                            <label
                                class="text-analog-dark/80 mb-2 block text-xs font-semibold uppercase"
                            >
                                Warunek początkowy (y0)
                            </label>
                            <input
                                type="number"
                                step="any"
                                v-model.number="y0"
                                class="border-analog-dark/30 bg-analog-paper-light text-analog-dark focus:border-analog-orange w-full rounded-lg border px-3 py-2 text-sm transition focus:outline-none"
                            />
                        </div>
                    </div>

                    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label
                                class="text-analog-dark/80 mb-2 block text-xs font-semibold uppercase"
                            >
                                Długość kroku (h)
                            </label>
                            <input
                                type="number"
                                step="any"
                                v-model.number="h"
                                class="border-analog-dark/30 bg-analog-paper-light text-analog-dark focus:border-analog-orange w-full rounded-lg border px-3 py-2 text-sm transition focus:outline-none"
                            />
                        </div>
                        <div>
                            <label
                                class="text-analog-dark/80 mb-2 block text-xs font-semibold uppercase"
                            >
                                Liczba kroków (n)
                            </label>
                            <input
                                type="number"
                                v-model.number="stepsCount"
                                class="border-analog-dark/30 bg-analog-paper-light text-analog-dark focus:border-analog-orange w-full rounded-lg border px-3 py-2 text-sm transition focus:outline-none"
                            />
                        </div>
                    </div>

                    <button
                        @click="calculate"
                        class="bg-analog-orange text-analog-paper hover:bg-analog-orange-dark w-full rounded-lg py-3 text-xs font-bold tracking-wider uppercase transition active:translate-y-0.5"
                    >
                        Oblicz trajektorię metodą RK4
                    </button>
                </div>
            </div>

            <!-- WYNIKI -->
            <div
                v-if="result"
                class="border-analog-dark/20 bg-analog-paper space-y-4 rounded-xl border p-4"
            >
                <h3
                    class="text-analog-dark text-sm font-bold tracking-wider uppercase"
                >
                    Wyniki i Trajektoria
                </h3>

                <div
                    v-if="result.error"
                    class="rounded-lg border border-red-300 bg-red-100 p-3 text-xs font-semibold text-red-700"
                >
                    {{ result.error }}
                </div>

                <template v-else>
                    <!-- Podsumowanie wyniku -->
                    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div
                            class="border-analog-dark/20 bg-analog-paper-light rounded-lg border p-4"
                        >
                            <span
                                class="text-analog-dark/60 block text-xs font-semibold uppercase"
                                >Końcowa wartość y(x_n)</span
                            >
                            <span
                                class="text-analog-dark font-mono text-lg font-bold"
                                >{{ result.value ?? result.finalY }}</span
                            >
                        </div>
                        <div
                            class="border-analog-dark/20 bg-analog-paper-light rounded-lg border p-4"
                        >
                            <span
                                class="text-analog-orange-dark block text-xs font-semibold uppercase"
                                >Końcowy punkt x_n</span
                            >
                            <span
                                class="text-analog-orange-dark font-mono text-lg font-bold"
                                >{{
                                    result.finalX ?? x0 + h * stepsCount
                                }}</span
                            >
                        </div>
                    </div>

                    <!-- Wykres -->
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

                    <!-- Tabela kroków RK4 -->
                    <div
                        v-if="result.iterations && result.iterations.length"
                        class="border-analog-dark/20 bg-analog-paper-light overflow-x-auto rounded-lg border"
                    >
                        <table
                            class="min-w-full text-left text-xs whitespace-nowrap"
                        >
                            <thead
                                class="border-analog-dark/20 bg-analog-olive/20 text-analog-dark border-b uppercase"
                            >
                                <tr>
                                    <th class="px-4 py-3 font-semibold">
                                        Krok (n)
                                    </th>
                                    <th class="px-4 py-3 font-semibold">x_n</th>
                                    <th class="px-4 py-3 font-semibold">y_n</th>
                                    <th
                                        class="text-analog-orange-dark px-3 py-3 font-semibold"
                                    >
                                        k1
                                    </th>
                                    <th
                                        class="text-analog-orange-dark px-3 py-3 font-semibold"
                                    >
                                        k2
                                    </th>
                                    <th
                                        class="text-analog-orange-dark px-3 py-3 font-semibold"
                                    >
                                        k3
                                    </th>
                                    <th
                                        class="text-analog-orange-dark px-3 py-3 font-semibold"
                                    >
                                        k4
                                    </th>
                                </tr>
                            </thead>
                            <tbody
                                class="divide-analog-dark/15 bg-analog-paper-light divide-y"
                            >
                                <tr
                                    v-for="row in result.iterations"
                                    :key="row.step ?? row.n"
                                    class="hover:bg-analog-olive/10 transition-colors"
                                >
                                    <td
                                        class="text-analog-gray-light px-4 py-2.5 font-bold"
                                    >
                                        {{ row.step ?? row.n }}
                                    </td>
                                    <td
                                        class="text-analog-dark px-4 py-2.5 font-mono"
                                    >
                                        {{ row.x }}
                                    </td>
                                    <td
                                        class="text-analog-dark px-4 py-2.5 font-mono font-bold"
                                    >
                                        {{ row.y }}
                                    </td>
                                    <td
                                        class="text-analog-orange-dark px-3 py-2.5 font-mono"
                                    >
                                        {{ row.k1 ?? "-" }}
                                    </td>
                                    <td
                                        class="text-analog-orange-dark px-3 py-2.5 font-mono"
                                    >
                                        {{ row.k2 ?? "-" }}
                                    </td>
                                    <td
                                        class="text-analog-orange-dark px-3 py-2.5 font-mono"
                                    >
                                        {{ row.k3 ?? "-" }}
                                    </td>
                                    <td
                                        class="text-analog-orange-dark px-3 py-2.5 font-mono"
                                    >
                                        {{ row.k4 ?? "-" }}
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </template>
            </div>
        </div>
    </div>
</template>
