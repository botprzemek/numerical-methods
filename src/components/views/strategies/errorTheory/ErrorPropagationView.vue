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
import { ref, watch, onMounted, onUnmounted, nextTick } from "vue";
import { Bar } from "vue-chartjs";
import Card from "@/components/common/Card.vue";
import FieldLabel from "@/components/common/FieldLabel.vue";
import FormButton from "@/components/common/FormButton.vue";
import FormInput from "@/components/common/FormInput.vue";
import RowControls from "@/components/common/RowControls.vue";
import SkeletonLoader from "@/components/common/Skeleton.vue";
import { useMethods } from "@/composables/useMethods";
import type { ErrorPropagationStrategy } from "@/core/strategies/errorTheory/ErrorPropagation";
import {
    isCalculationError,
    type CalculationResult,
    type ErrorPropagationIteration,
} from "@/types";

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
);

const { getActive } = useMethods();

const expression = ref("x * y^2");
const variables = ref([
    { name: "x", value: 2, delta: 0.01 },
    { name: "y", value: 3, delta: 0.05 },
]);

const result = ref<CalculationResult<
    ErrorPropagationIteration,
    {},
    "bar"
> | null>(null);
const error = ref<string | null>(null);
const isLoading = ref(true);
let debounceTimer: ReturnType<typeof setTimeout> | null = null;

const calculate = async () => {
    try {
        const strategy = await getActive<ErrorPropagationStrategy>();
        if (strategy) {
            const res = strategy.execute({
                expression: expression.value,
                variables: variables.value,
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

const triggerImmediateCalculation = () => {
    if (debounceTimer) {
        clearTimeout(debounceTimer);
        debounceTimer = null;
    }
    calculate();
};

const addVariable = () => {
    const nextChar = String.fromCharCode(120 + variables.value.length);
    const name =
        variables.value.length < 3
            ? nextChar
            : `v${variables.value.length + 1}`;
    variables.value.push({ name, value: 1, delta: 0.01 });
    triggerImmediateCalculation();
};

const removeVariable = (index: number) => {
    variables.value.splice(index, 1);
    triggerImmediateCalculation();
};

onMounted(() => {
    calculate();
});

watch(
    [expression, variables],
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
                        <FieldLabel>Wzór funkcji f(x, y, ...)</FieldLabel>
                        <FormInput
                            type="text"
                            v-model="expression"
                            placeholder="np. x * y^2 + sin(x)"
                            class="w-full"
                        />
                    </div>

                    <div>
                        <FieldLabel>Zmienne i niepewności pomiarowe</FieldLabel>

                        <div class="space-y-2">
                            <div
                                class="text-analog-dark/60 flex gap-2 text-xs font-semibold"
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
                                <FormInput
                                    type="text"
                                    v-model="v.name"
                                    class="w-24"
                                />
                                <FormInput
                                    type="number"
                                    v-model="v.value"
                                    class="flex-1"
                                />
                                <FormInput
                                    type="number"
                                    v-model="v.delta"
                                    class="flex-1"
                                />

                                <RowControls
                                    class="w-10"
                                    :movable="false"
                                    @remove="removeVariable(index)"
                                />
                            </div>

                            <FormButton @click="addVariable">
                                Dodaj zmienną
                            </FormButton>
                        </div>
                    </div>
                </div>
            </Card>

            <Card title="Rozwiązanie">
                <div v-if="isLoading" class="space-y-4">
                    <SkeletonLoader type="chart" />
                    <SkeletonLoader type="table" :rows="3" />
                </div>

                <div
                    v-else-if="error"
                    class="text-sm font-medium text-rose-600"
                >
                    {{ error }}
                </div>
                <template v-else-if="result">
                    <div class="mb-4 grid grid-cols-2 gap-4">
                        <div
                            class="border-analog-dark/20 bg-analog-paper-light rounded-lg border p-4"
                        >
                            <span class="text-analog-gray block text-xs">
                                Wartość wyliczona f
                            </span>
                            <span class="text-analog-dark text-xl font-bold">
                                {{ result.value }}
                            </span>
                        </div>
                        <div
                            v-if="result.errorEstimate !== undefined"
                            class="border-analog-dark/20 bg-analog-paper-light rounded-lg border p-4"
                        >
                            <span class="text-analog-orange-dark block text-xs">
                                Szacowany Błąd Maksymalny (Δf)
                            </span>
                            <span
                                class="text-analog-orange-dark text-xl font-bold"
                            >
                                ± {{ result.errorEstimate }}
                            </span>
                        </div>
                    </div>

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
                                    <th class="px-4 py-3 font-semibold">
                                        Zmienna
                                    </th>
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
                                        Udział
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
                                    <td class="text-analog-dark px-4 py-2.5">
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
                </template>
            </Card>
        </div>
    </div>
</template>
