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

const funcStr = ref("x^3 - x - 2");
const a = ref(1);
const b = ref(2);
const tolerance = ref(0.0001);
const maxIterations = ref(50);

const result = ref<any>(null);

const calculate = async () => {
    if (currentMethod.value?.strategy) {
        result.value = currentMethod.value.strategy.execute({
            funcStr: funcStr.value,
            a: a.value,
            b: b.value,
            tolerance: tolerance.value,
            maxIterations: maxIterations.value,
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
                            Funkcja f(x)
                        </label>
                        <input
                            type="text"
                            v-model="funcStr"
                            placeholder="np. x^3 - x - 2"
                            class="border-analog-dark/30 bg-analog-paper-light text-analog-dark focus:border-analog-orange w-full rounded-lg border px-3 py-2 font-mono text-sm transition focus:outline-none"
                        />
                    </div>

                    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label
                                class="text-analog-dark/80 mb-2 block text-xs font-semibold uppercase"
                            >
                                Początek przedziału (a)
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
                                Koniec przedziału (b)
                            </label>
                            <input
                                type="number"
                                step="any"
                                v-model.number="b"
                                class="border-analog-dark/30 bg-analog-paper-light text-analog-dark focus:border-analog-orange w-full rounded-lg border px-3 py-2 text-sm transition focus:outline-none"
                            />
                        </div>
                    </div>

                    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label
                                class="text-analog-dark/80 mb-2 block text-xs font-semibold uppercase"
                            >
                                Tolerancja (ε)
                            </label>
                            <input
                                type="number"
                                step="any"
                                v-model.number="tolerance"
                                class="border-analog-dark/30 bg-analog-paper-light text-analog-dark focus:border-analog-orange w-full rounded-lg border px-3 py-2 text-sm transition focus:outline-none"
                            />
                        </div>
                        <div>
                            <label
                                class="text-analog-dark/80 mb-2 block text-xs font-semibold uppercase"
                            >
                                Maks. liczba iteracji
                            </label>
                            <input
                                type="number"
                                v-model.number="maxIterations"
                                class="border-analog-dark/30 bg-analog-paper-light text-analog-dark focus:border-analog-orange w-full rounded-lg border px-3 py-2 text-sm transition focus:outline-none"
                            />
                        </div>
                    </div>

                    <button
                        @click="calculate"
                        class="bg-analog-orange text-analog-paper hover:bg-analog-orange-dark w-full rounded-lg py-3 text-xs font-bold tracking-wider uppercase transition active:translate-y-0.5"
                    >
                        Znajdź pierwiastek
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
                    <!-- Wynik główny -->
                    <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div
                            class="border-analog-dark/20 bg-analog-paper-light rounded-lg border p-4"
                        >
                            <span
                                class="text-analog-dark/60 block text-xs font-semibold uppercase"
                                >Znaleziony pierwiastek x*</span
                            >
                            <span
                                class="text-analog-dark font-mono text-base font-bold"
                                >{{ result.root }}</span
                            >
                        </div>
                        <div
                            class="border-analog-dark/20 bg-analog-paper-light rounded-lg border p-4"
                        >
                            <span
                                class="text-analog-dark/60 block text-xs font-semibold uppercase"
                                >Wartość f(x*)</span
                            >
                            <span
                                class="text-analog-dark font-mono text-base font-bold"
                                >{{ result.fxRoot }}</span
                            >
                        </div>
                        <div
                            class="border-analog-dark/20 bg-analog-paper-light rounded-lg border p-4"
                        >
                            <span
                                class="text-analog-orange-dark block text-xs font-semibold uppercase"
                                >Liczba iteracji</span
                            >
                            <span
                                class="text-analog-orange-dark font-mono text-base font-bold"
                                >{{ result.totalIterations }}</span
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

                    <!-- Tabela iteracji -->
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
                                        Iteracja
                                    </th>
                                    <th class="px-4 py-3 font-semibold">a</th>
                                    <th class="px-4 py-3 font-semibold">b</th>
                                    <th
                                        class="text-analog-orange-dark px-4 py-3 font-semibold"
                                    >
                                        Środek c = (a+b)/2
                                    </th>
                                    <th class="px-4 py-3 font-semibold">
                                        f(c)
                                    </th>
                                    <th class="px-4 py-3 font-semibold">
                                        Błąd |b - a|
                                    </th>
                                </tr>
                            </thead>
                            <tbody
                                class="divide-analog-dark/15 bg-analog-paper-light divide-y"
                            >
                                <tr
                                    v-for="row in result.iterations"
                                    :key="row.iter"
                                    class="hover:bg-analog-olive/10 transition-colors"
                                >
                                    <td
                                        class="text-analog-gray-light px-4 py-2.5 font-bold"
                                    >
                                        {{ row.iter }}
                                    </td>
                                    <td
                                        class="text-analog-dark px-4 py-2.5 font-mono"
                                    >
                                        {{ row.a }}
                                    </td>
                                    <td
                                        class="text-analog-dark px-4 py-2.5 font-mono"
                                    >
                                        {{ row.b }}
                                    </td>
                                    <td
                                        class="text-analog-orange-dark px-4 py-2.5 font-mono font-bold"
                                    >
                                        {{ row.c }}
                                    </td>
                                    <td
                                        class="text-analog-dark px-4 py-2.5 font-mono"
                                    >
                                        {{ row.fc }}
                                    </td>
                                    <td
                                        class="text-analog-dark px-4 py-2.5 font-mono"
                                    >
                                        {{ row.error }}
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
