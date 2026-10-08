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

const points = ref([
    { x: 1, y: 2.1 },
    { x: 2, y: 2.9 },
    { x: 3, y: 3.8 },
    { x: 4, y: 5.1 },
    { x: 5, y: 5.8 },
]);

const result = ref<any>(null);

const addPoint = () => {
    const lastX =
        points.value.length > 0 ? points.value[points.value.length - 1].x : 0;
    points.value.push({ x: lastX + 1, y: 0 });
};

const removePoint = (index: number) => {
    points.value.splice(index, 1);
};

const movePoint = (index: number, direction: "up" | "down") => {
    if (direction === "up" && index > 0) {
        const temp = points.value[index];
        points.value[index] = points.value[index - 1];
        points.value[index - 1] = temp;
    } else if (direction === "down" && index < points.value.length - 1) {
        const temp = points.value[index];
        points.value[index] = points.value[index + 1];
        points.value[index + 1] = temp;
    }
};

const calculate = async () => {
    if (currentMethod.value?.strategy) {
        result.value = currentMethod.value.strategy.execute({
            points: points.value,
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
                            Punkty pomiarowe (x, y)
                        </label>

                        <div class="space-y-2">
                            <div
                                class="text-analog-dark/60 flex gap-2 px-1 text-xs font-semibold uppercase"
                            >
                                <span class="flex-1">Współrzędna x</span>
                                <span class="flex-1">Wartość y</span>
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
                                    v-model.number="point.x"
                                    class="border-analog-dark/30 bg-analog-paper-light text-analog-dark focus:border-analog-orange flex-1 rounded-lg border px-3 py-2 text-sm transition focus:outline-none"
                                />
                                <input
                                    type="number"
                                    step="any"
                                    v-model.number="point.y"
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
                                            :disabled="
                                                index === points.length - 1
                                            "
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
                                class="border-analog-dark/30 bg-analog-paper-light text-analog-dark hover:border-analog-orange hover:text-analog-orange mt-3 flex w-full items-center justify-center rounded-lg border border-dashed py-2.5 text-xs font-semibold transition"
                            >
                                + Dodaj punkt pomiarowy
                            </button>
                        </div>
                    </div>

                    <button
                        @click="calculate"
                        class="bg-analog-orange text-analog-paper hover:bg-analog-orange-dark w-full rounded-lg py-3 text-xs font-bold tracking-wider uppercase transition active:translate-y-0.5"
                    >
                        Wyznacz prostą i wygeneruj wykres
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
                    Wyniki i Wizualizacja
                </h3>

                <!-- Podsumowanie równania i R^2 -->
                <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div
                        class="border-analog-dark/20 bg-analog-paper-light rounded-lg border p-4"
                    >
                        <span
                            class="text-analog-dark/60 block text-xs font-semibold uppercase"
                            >Równanie prostej f(x)</span
                        >
                        <span
                            class="text-analog-dark font-mono text-base font-bold"
                            >{{ result.equation }}</span
                        >
                    </div>
                    <div
                        class="border-analog-dark/20 bg-analog-paper-light rounded-lg border p-4"
                    >
                        <span
                            class="text-analog-orange-dark block text-xs font-semibold uppercase"
                            >Współczynnik determinacji (R²)</span
                        >
                        <span
                            class="text-analog-orange-dark font-mono text-base font-bold"
                            >{{ result.rSquared }}</span
                        >
                    </div>
                </div>

                <!-- Wykres MNK -->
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

                <!-- Tabela iloczynów MNK -->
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
                                <th class="px-4 py-3 font-semibold">i</th>
                                <th class="px-4 py-3 font-semibold">x_i</th>
                                <th class="px-4 py-3 font-semibold">y_i</th>
                                <th class="px-4 py-3 font-semibold">x_i²</th>
                                <th class="px-4 py-3 font-semibold">
                                    x_i · y_i
                                </th>
                                <th
                                    class="text-analog-orange-dark px-4 py-3 font-semibold"
                                >
                                    f(x_i) aproks.
                                </th>
                                <th
                                    class="text-analog-orange-dark px-4 py-3 font-semibold"
                                >
                                    Błąd (y_i - f(x_i))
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
                                <td
                                    class="text-analog-dark px-4 py-2.5 font-mono"
                                >
                                    {{ row.x }}
                                </td>
                                <td
                                    class="text-analog-dark px-4 py-2.5 font-mono"
                                >
                                    {{ row.y }}
                                </td>
                                <td
                                    class="text-analog-dark px-4 py-2.5 font-mono"
                                >
                                    {{ row.x2 }}
                                </td>
                                <td
                                    class="text-analog-dark px-4 py-2.5 font-mono"
                                >
                                    {{ row.xy }}
                                </td>
                                <td
                                    class="text-analog-orange-dark px-4 py-2.5 font-mono font-medium"
                                >
                                    {{ row.yApprox }}
                                </td>
                                <td
                                    class="text-analog-orange-dark px-4 py-2.5 font-mono font-medium"
                                >
                                    {{ row.residual }}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
</template>
