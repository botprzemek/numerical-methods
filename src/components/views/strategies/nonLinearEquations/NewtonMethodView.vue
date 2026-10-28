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
import FieldLabel from "@/components/common/FieldLabel.vue";
import PrimaryButton from "@/components/common/FormButton.vue";
import FormInput from "@/components/common/FormInput.vue";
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
const x0 = ref(1.5);
const tolerance = ref(0.0001);
const maxIterations = ref(50);

const result = ref<any>(null);

const calculate = async () => {
    if (currentMethod.value?.strategy) {
        result.value = currentMethod.value.strategy.execute({
            funcStr: funcStr.value,
            x0: x0.value,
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
            <div
                class="border-analog-dark/20 bg-analog-paper rounded-xl border p-4"
            >
                <h3 class="text-analog-dark mb-4 text-sm font-bold uppercase">
                    Dane wejściowe
                </h3>

                <div class="space-y-4">
                    <div>
                        <FieldLabel>Funkcja f(x)</FieldLabel>
                        <FormInput
                            type="text"
                            v-model="funcStr"
                            placeholder="np. x^3 - x - 2"
                            class="w-full"
                        />
                    </div>

                    <div>
                        <FieldLabel>Punkt startowy (x₀)</FieldLabel>
                        <FormInput type="number" v-model="x0" class="w-full" />
                    </div>

                    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <FieldLabel>Tolerancja (ε)</FieldLabel>
                            <FormInput
                                type="number"
                                v-model="tolerance"
                                class="w-full"
                            />
                        </div>
                        <div>
                            <FieldLabel>Maks. liczba iteracji</FieldLabel>
                            <FormInput
                                type="number"
                                v-model="maxIterations"
                                class="w-full"
                            />
                        </div>
                    </div>

                    <PrimaryButton @click="calculate">
                        Znajdź pierwiastek stycznymi
                    </PrimaryButton>
                </div>
            </div>

            <div
                v-if="result"
                class="border-analog-dark/20 bg-analog-paper space-y-4 rounded-xl border p-4"
            >
                <h3 class="text-analog-dark text-sm font-bold uppercase">
                    Wyniki i Wizualizacja
                </h3>

                <div
                    v-if="result.error"
                    class="rounded-lg border border-red-300 bg-red-100 p-3 text-xs font-semibold text-red-700"
                >
                    {{ result.error }}
                </div>

                <template v-else>
                    <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div
                            class="border-analog-dark/20 bg-analog-paper-light rounded-lg border p-4"
                        >
                            <span
                                class="text-analog-dark/60 block text-xs font-semibold uppercase"
                                >Znaleziony pierwiastek x*</span
                            >
                            <span
                                class="text-analog-dark text-base font-bold"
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
                                class="text-analog-dark text-base font-bold"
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
                                class="text-analog-orange-dark text-base font-bold"
                                >{{ result.totalIterations }}</span
                            >
                        </div>
                    </div>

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
                        class="border-analog-dark/20 bg-analog-paper-light overflow-x-auto rounded-lg border"
                    >
                        <table
                            class="min-w-full text-left text-xs whitespace-nowrap"
                        >
                            <thead
                                class="border-analog-dark/20 bg-analog-olive/20 text-analog-dark border-b uppercase"
                            >
                                <tr>
                                    <th class="px-4 py-3 font-semibold">k</th>
                                    <th class="px-4 py-3 font-semibold">x_k</th>
                                    <th class="px-4 py-3 font-semibold">
                                        f(x_k)
                                    </th>
                                    <th class="px-4 py-3 font-semibold">
                                        f'(x_k)
                                    </th>
                                    <th
                                        class="text-analog-orange-dark px-4 py-3 font-semibold"
                                    >
                                        Krok -f(x_k)/f'(x_k)
                                    </th>
                                    <th class="px-4 py-3 font-semibold">
                                        x_{k+1}
                                    </th>
                                </tr>
                            </thead>
                            <tbody
                                class="divide-analog-dark/15 bg-analog-paper-light divide-y"
                            >
                                <tr
                                    v-for="row in result.iterations"
                                    :key="row.k"
                                    class="hover:bg-analog-olive/10 transition-colors"
                                >
                                    <td
                                        class="text-analog-gray-light px-4 py-2.5 font-bold"
                                    >
                                        {{ row.k }}
                                    </td>
                                    <td class="text-analog-dark px-4 py-2.5">
                                        {{ row.xk }}
                                    </td>
                                    <td class="text-analog-dark px-4 py-2.5">
                                        {{ row.fx }}
                                    </td>
                                    <td class="text-analog-dark px-4 py-2.5">
                                        {{ row.dfx }}
                                    </td>
                                    <td
                                        class="text-analog-orange-dark px-4 py-2.5 font-medium"
                                    >
                                        {{ row.step }}
                                    </td>
                                    <td
                                        class="text-analog-dark px-4 py-2.5 font-bold"
                                    >
                                        {{ row.nextX }}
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
