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

const funcStr = ref("x^3 + 1");
const a = ref(0);
const b = ref(2);
const pointsCount = ref<2 | 3>(3);

const result = ref<any>(null);

const calculate = async () => {
    if (currentMethod.value?.strategy) {
        result.value = currentMethod.value.strategy.execute({
            funcStr: funcStr.value,
            a: a.value,
            b: b.value,
            pointsCount: pointsCount.value,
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
                            Funkcja podcałkowa f(x)
                        </label>
                        <input
                            type="text"
                            v-model="funcStr"
                            placeholder="np. x^3 + 1"
                            class="border-analog-dark/30 bg-analog-paper-light text-analog-dark focus:border-analog-orange w-full rounded-lg border px-3 py-2 font-mono text-sm transition focus:outline-none"
                        />
                    </div>

                    <div>
                        <label
                            class="text-analog-dark/80 mb-2 block text-xs font-semibold uppercase"
                        >
                            Liczba punktów kwadratury (n)
                        </label>
                        <div class="flex gap-4">
                            <label
                                class="text-analog-dark flex items-center space-x-2 text-xs font-bold"
                            >
                                <input
                                    type="radio"
                                    :value="2"
                                    v-model="pointsCount"
                                    class="text-analog-orange focus:ring-0"
                                />
                                <span>2-punktowa</span>
                            </label>
                            <label
                                class="text-analog-dark flex items-center space-x-2 text-xs font-bold"
                            >
                                <input
                                    type="radio"
                                    :value="3"
                                    v-model="pointsCount"
                                    class="text-analog-orange focus:ring-0"
                                />
                                <span>3-punktowa</span>
                            </label>
                        </div>
                    </div>

                    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label
                                class="text-analog-dark/80 mb-2 block text-xs font-semibold uppercase"
                            >
                                Dolna granica (a)
                            </label>
                            <input
                                type="number"
                                step="any"
                                v-model.number="a"
                                class="border-analog-dark/30 bg-analog-paper-light text-analog-dark focus:border-analog-orange w-full rounded-lg border px-3 py-2 text-sm transition focus:outline-none"
                            />
                        </div>
                        <div>
                            <label
                                class="text-analog-dark/80 mb-2 block text-xs font-semibold uppercase"
                            >
                                Górna granica (b)
                            </label>
                            <input
                                type="number"
                                step="any"
                                v-model.number="b"
                                class="border-analog-dark/30 bg-analog-paper-light text-analog-dark focus:border-analog-orange w-full rounded-lg border px-3 py-2 text-sm transition focus:outline-none"
                            />
                        </div>
                    </div>

                    <button
                        @click="calculate"
                        class="bg-analog-orange text-analog-paper hover:bg-analog-orange-dark w-full rounded-lg py-3 text-xs font-bold tracking-wider uppercase transition active:translate-y-0.5"
                    >
                        Oblicz kwadraturą Gaussa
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
                                >Obliczona całka I</span
                            >
                            <span
                                class="text-analog-dark font-mono text-lg font-bold"
                                >{{ result.integralValue }}</span
                            >
                        </div>
                        <div
                            class="border-analog-dark/20 bg-analog-paper-light rounded-lg border p-4"
                        >
                            <span
                                class="text-analog-orange-dark block text-xs font-semibold uppercase"
                                >Jakobian przekształcenia (b-a)/2</span
                            >
                            <span
                                class="text-analog-orange-dark font-mono text-lg font-bold"
                                >{{ result.jacobian }}</span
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

                    <!-- Tabela punktów Gaussa -->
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
                                    <th class="px-4 py-3 font-semibold">
                                        Węzeł t_i [-1, 1]
                                    </th>
                                    <th class="px-4 py-3 font-semibold">
                                        Przetransformowany x_i
                                    </th>
                                    <th class="px-4 py-3 font-semibold">
                                        f(x_i)
                                    </th>
                                    <th
                                        class="text-analog-orange-dark px-4 py-3 font-semibold"
                                    >
                                        Waga w_i
                                    </th>
                                    <th
                                        class="text-analog-orange-dark px-4 py-3 font-semibold"
                                    >
                                        Iloczyn w_i · f(x_i)
                                    </th>
                                </tr>
                            </thead>
                            <tbody
                                class="divide-analog-dark/15 bg-analog-paper-light divide-y"
                            >
                                <tr
                                    v-for="row in result.iterations"
                                    :key="row.i"
                                    class="hover:bg-analog-olive/10 transition-colors"
                                >
                                    <td
                                        class="text-analog-gray-light px-4 py-2.5 font-bold"
                                    >
                                        {{ row.i }}
                                    </td>
                                    <td
                                        class="text-analog-dark px-4 py-2.5 font-mono"
                                    >
                                        {{ row.ti }}
                                    </td>
                                    <td
                                        class="text-analog-dark px-4 py-2.5 font-mono font-medium"
                                    >
                                        {{ row.xi }}
                                    </td>
                                    <td
                                        class="text-analog-dark px-4 py-2.5 font-mono"
                                    >
                                        {{ row.fxi }}
                                    </td>
                                    <td
                                        class="text-analog-orange-dark px-4 py-2.5 font-mono font-medium"
                                    >
                                        {{ row.wi }}
                                    </td>
                                    <td
                                        class="text-analog-orange-dark px-4 py-2.5 font-mono font-bold"
                                    >
                                        {{ row.product }}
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
