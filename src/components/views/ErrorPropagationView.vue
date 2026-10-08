<script setup lang="ts">
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from "chart.js";
import { ref, onMounted, nextTick } from "vue";
import { Bar } from "vue-chartjs";
import { useMethods } from "@/composables/useMethods";

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
);

const { currentMethod } = useMethods();

const expression = ref("x * y^2");
const variables = ref([
    { name: "x", value: 2, delta: 0.01 },
    { name: "y", value: 3, delta: 0.05 },
]);

const result = ref<any>(null);

const addVariable = () => {
    const nextChar = String.fromCharCode(120 + variables.value.length); // z, {, | ... lub v1, v2
    const name =
        variables.value.length < 3
            ? nextChar
            : `v${variables.value.length + 1}`;
    variables.value.push({ name, value: 1, delta: 0.01 });
};

const removeVariable = (index: number) => {
    variables.value.splice(index, 1);
};

const calculate = async () => {
    if (currentMethod.value?.strategy) {
        result.value = currentMethod.value.strategy.execute({
            expression: expression.value,
            variables: variables.value,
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
                    <!-- Wzór funkcji -->
                    <div>
                        <label
                            class="text-analog-dark/80 mb-2 block text-xs font-semibold uppercase"
                        >
                            Wzór funkcji f(x, y, ...)
                        </label>
                        <input
                            type="text"
                            v-model="expression"
                            placeholder="np. x * y^2 + sin(x)"
                            class="border-analog-dark/30 bg-analog-paper-light text-analog-dark focus:border-analog-orange focus:ring-analog-orange w-full rounded-lg border px-4 py-2.5 font-mono text-sm transition focus:ring-1 focus:outline-none"
                        />
                    </div>

                    <!-- Lista zmiennych i niepewności -->
                    <div>
                        <label
                            class="text-analog-dark/80 mb-2 block text-xs font-semibold uppercase"
                        >
                            Zmienne i niepewności pomiarowe
                        </label>

                        <div class="space-y-2">
                            <div
                                class="text-analog-dark/60 flex gap-2 px-1 text-xs font-semibold uppercase"
                            >
                                <span class="w-24">Nazwa</span>
                                <span class="flex-1">Wartość</span>
                                <span class="flex-1">Błąd (Δ)</span>
                                <span class="w-10"></span>
                            </div>

                            <div
                                v-for="(v, index) in variables"
                                :key="index"
                                class="flex items-center gap-2"
                            >
                                <input
                                    type="text"
                                    v-model="v.name"
                                    class="border-analog-dark/30 bg-analog-paper-light text-analog-dark focus:border-analog-orange w-24 rounded-lg border px-3 py-2 text-sm transition focus:outline-none"
                                />
                                <input
                                    type="number"
                                    step="any"
                                    v-model.number="v.value"
                                    class="border-analog-dark/30 bg-analog-paper-light text-analog-dark focus:border-analog-orange flex-1 rounded-lg border px-3 py-2 text-sm transition focus:outline-none"
                                />
                                <input
                                    type="number"
                                    step="any"
                                    v-model.number="v.delta"
                                    class="border-analog-dark/30 bg-analog-paper-light text-analog-dark focus:border-analog-orange flex-1 rounded-lg border px-3 py-2 text-sm transition focus:outline-none"
                                />

                                <button
                                    @click="removeVariable(index)"
                                    class="text-analog-dark/40 hover:text-analog-orange-dark flex w-10 justify-center transition-colors"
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

                            <button
                                @click="addVariable"
                                class="border-analog-dark/30 bg-analog-paper-light text-analog-dark hover:border-analog-orange hover:text-analog-orange mt-3 flex w-full items-center justify-center rounded-lg border border-dashed py-2.5 text-xs font-semibold transition"
                            >
                                + Dodaj zmienną
                            </button>
                        </div>
                    </div>

                    <button
                        @click="calculate"
                        class="bg-analog-orange text-analog-paper hover:bg-analog-orange-dark w-full rounded-lg py-3 text-xs font-bold tracking-wider uppercase transition active:translate-y-0.5"
                    >
                        Oblicz niepewność i wygeneruj wykres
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

                <!-- Podsumowanie liczbowe -->
                <div class="grid grid-cols-2 gap-4">
                    <div
                        class="border-analog-dark/20 bg-analog-paper-light rounded-lg border p-4"
                    >
                        <span
                            class="text-analog-dark/60 block text-xs font-semibold uppercase"
                            >Wartość wyliczona f</span
                        >
                        <span class="text-analog-dark text-xl font-bold">{{
                            result.value
                        }}</span>
                    </div>
                    <div
                        v-if="result.errorEstimate !== undefined"
                        class="border-analog-dark/20 bg-analog-paper-light rounded-lg border p-4"
                    >
                        <span
                            class="text-analog-orange-dark block text-xs font-semibold uppercase"
                            >Szacowany Błąd Maksymalny (Δf)</span
                        >
                        <span class="text-analog-orange-dark text-xl font-bold"
                            >± {{ result.errorEstimate }}</span
                        >
                    </div>
                </div>

                <!-- Wykres udziału błędów cząstkowych -->
                <div
                    v-if="result.chartData && result.chartData.data"
                    class="border-analog-dark/20 bg-analog-paper-light rounded-lg border p-4"
                >
                    <div class="h-64">
                        <Bar
                            :data="result.chartData.data"
                            :options="result.chartData.options"
                        />
                    </div>
                </div>

                <!-- Tabela wyników cząstkowych -->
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
                                <th class="px-4 py-3 font-semibold">Zmienna</th>
                                <th class="px-4 py-3 font-semibold">
                                    Wartość nominalna
                                </th>
                                <th class="px-4 py-3 font-semibold">
                                    Niepewność Δ
                                </th>
                                <th
                                    class="text-analog-dark px-4 py-3 font-semibold"
                                >
                                    Pochodna cząstkowa (∂f/∂x)
                                </th>
                                <th
                                    class="text-analog-orange px-4 py-3 font-semibold"
                                >
                                    Udział w błędzie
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
                                    class="text-analog-dark px-4 py-2.5 font-bold"
                                >
                                    {{ row.step }}
                                </td>
                                <td class="text-analog-dark px-4 py-2.5">
                                    {{ row.val }}
                                </td>
                                <td class="text-analog-dark px-4 py-2.5">
                                    {{ row.delta }}
                                </td>
                                <td
                                    class="text-analog-dark px-4 py-2.5 font-mono"
                                >
                                    {{ row.deriv }}
                                </td>
                                <td
                                    class="text-analog-orange px-4 py-2.5 font-bold"
                                >
                                    {{ row.contribution }}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
</template>
