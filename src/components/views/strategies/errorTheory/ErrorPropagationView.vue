<script setup lang="ts">
import { ref } from "vue";
import Chart from "@/components/common/Chart.vue";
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
import { useDynamicList } from "@/composables/useDynamicList";
import { useMethodCalculation } from "@/composables/useMethodCalculation";
import type { ErrorPropagationStrategy } from "@/core/strategies/errorTheory/ErrorPropagation";
import type { VariableItem } from "@/types";

const expression = ref("x * y^2");
let triggerCalc = () => {};

const {
    items: variables,
    add: addVariable,
    remove: removeVariable,
} = useDynamicList<VariableItem>(
    [
        { name: "x", value: 2, delta: 0.01 },
        { name: "y", value: 3, delta: 0.05 },
    ],
    (items) => {
        const nextChar = String.fromCharCode(120 + items.length);
        const name = items.length < 3 ? nextChar : `v${items.length + 1}`;
        return { name, value: 1, delta: 0.01 };
    },
    {
        onChange: () => triggerCalc(),
    },
);

const { result, error, isLoading, triggerImmediateCalculation } =
    useMethodCalculation<ErrorPropagationStrategy>(
        () => ({
            expression: expression.value,
            variables: variables.value,
        }),
        [expression, variables],
    );

triggerCalc = triggerImmediateCalculation;
</script>

<template>
    <Method
        :loading="isLoading"
        :error="error"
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
                            name="list"
                            tag="div"
                            class="relative space-y-2"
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

                <Chart
                    v-if="result.chartData && result.chartData.data"
                    type="bar"
                    :data="result.chartData.data"
                    :options="result.chartData.options"
                />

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
