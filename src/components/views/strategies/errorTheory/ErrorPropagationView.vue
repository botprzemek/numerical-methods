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
import Method from "@/components/common/Method.vue";
import MetricCard from "@/components/common/MetricCard.vue";
import RowControls from "@/components/common/RowControls.vue";
import SkeletonLoader from "@/components/common/Skeleton.vue";
import Table from "@/components/common/Table.vue";
import TableHeader from "@/components/common/TableHeader.vue";
import TableRow from "@/components/common/TableRow.vue";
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
    <Method
        :loading="isLoading"
        solution-title="Wyniki propagacji błędów"
    >
        <template #input>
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
                            class="text-analog-gray flex gap-2 text-xs font-semibold"
                        >
                            <span class="w-16 shrink-0 sm:w-24">Nazwa</span>
                            <span class="min-w-0 flex-1">Wartość</span>
                            <span class="min-w-0 flex-1">Błąd (Δ)</span>
                            <span class="w-10 shrink-0"></span>
                        </div>

                        <TransitionGroup
                            tag="div"
                            class="relative space-y-2"
                            enter-active-class="transition-all duration-200 ease-out"
                            enter-from-class="opacity-0 -translate-y-2"
                            enter-to-class="opacity-100 translate-y-0"
                            leave-active-class="transition-all duration-150 ease-in absolute w-full"
                            leave-from-class="opacity-100 translate-y-0"
                            leave-to-class="opacity-0 -translate-y-2"
                            move-class="transition-transform duration-200 ease-out"
                        >
                            <div
                                v-for="(v, index) in variables"
                                :key="index"
                                class="flex items-center gap-2"
                            >
                                <FormInput
                                    type="text"
                                    v-model="v.name"
                                    class="w-16 shrink-0 sm:w-24"
                                />
                                <FormInput
                                    type="number"
                                    v-model="v.value"
                                    class="min-w-0 flex-1"
                                />
                                <FormInput
                                    type="number"
                                    v-model="v.delta"
                                    class="min-w-0 flex-1"
                                />

                                <RowControls
                                    :movable="false"
                                    @remove="removeVariable(index)"
                                />
                            </div>

                            <FormButton key="add-var-btn" @click="addVariable">
                                Dodaj zmienną
                            </FormButton>
                        </TransitionGroup>
                    </div>
                </div>
            </div>
        </template>

        <template #solution>
            <div v-if="isLoading" class="space-y-4">
                <SkeletonLoader type="chart" />
                <SkeletonLoader type="table" :rows="3" />
            </div>

            <div v-else-if="error" class="text-sm font-medium text-rose-600">
                {{ error }}
            </div>
            <template v-else-if="result">
                <div class="mb-4 grid grid-cols-2 gap-4">
                    <MetricCard>
                        <template #label>Wartość wyliczona f</template>
                        <span class="text-analog-dark text-xl font-bold">
                            {{ result.value }}
                        </span>
                    </MetricCard>
                    <MetricCard v-if="result.errorEstimate !== undefined">
                        <template #label>
                            Szacowany Błąd Maksymalny (Δf)
                        </template>
                        <span class="text-analog-orange-dark text-xl font-bold">
                            ± {{ result.errorEstimate }}
                        </span>
                    </MetricCard>
                </div>

                <div
                    v-if="result.chartData && result.chartData.data"
                    class="border-analog-gray-light bg-analog-paper-light rounded-lg border p-4"
                >
                    <div class="h-64">
                        <Bar
                            :data="result.chartData.data"
                            :options="result.chartData.options"
                        />
                    </div>
                </div>

                <Table v-if="result.iterations && result.iterations.length">
                    <template #header>
                        <TableHeader>Zmienna</TableHeader>
                        <TableHeader>Wartość nominalna</TableHeader>
                        <TableHeader>Niepewność Δ</TableHeader>
                        <TableHeader>Pochodna cząstkowa (∂f/∂x)</TableHeader>
                        <TableHeader>Udział</TableHeader>
                    </template>

                    <TableRow v-for="row in result.iterations" :key="row.step">
                        <td class="text-analog-dark px-4 py-2.5">
                            {{ row.step }}
                        </td>
                        <td class="text-analog-gray px-4 py-2.5">
                            {{ row.val }}
                        </td>
                        <td class="text-analog-gray px-4 py-2.5">
                            {{ row.delta }}
                        </td>
                        <td class="text-analog-gray px-4 py-2.5">
                            {{ row.deriv }}
                        </td>
                        <td
                            class="text-analog-orange-dark px-4 py-2.5 font-bold"
                        >
                            {{ row.contribution }}
                        </td>
                    </TableRow>
                </Table>
            </template>
        </template>
    </Method>
</template>
