<script setup lang="ts">
import { computed } from "vue";
import Method from "@/components/data/Method.vue";
import MetricCard from "@/components/data/MetricCard.vue";
import Table from "@/components/data/Table.vue";
import TableRow from "@/components/data/table/TableRow.vue";
import DynamicList from "@/components/form/DynamicList.vue";
import FormInput from "@/components/form/FormInput.vue";
import FieldLabel from "@/components/form/FormLabel.vue";
import { useDynamicList } from "@/composables/useDynamicList";
import { useMethodCalculation } from "@/composables/useMethodCalculation";
import {
    createPlaceholder,
    type ErrorAbsRelStrategy,
} from "@/core/methods/errorTheory/ErrorAbsRel";

interface PointItem {
    id: number;
    exact: number;
    approx: number;
}

let nextId = 1;
const createPoint = (exact = 0, approx = 0): PointItem => ({
    id: nextId++,
    exact,
    approx,
});

const {
    items: points,
    add: addPoint,
    remove: removePoint,
} = useDynamicList<PointItem>(
    [createPoint(10, 9.8), createPoint(50, 50.5), createPoint(100, 99.1)],
    () => createPoint(0, 0),
    {
        onChange: () => triggerImmediateCalculation(),
    },
);

const { result, error, isLoading, triggerImmediateCalculation } =
    useMethodCalculation<ErrorAbsRelStrategy>(
        () => ({
            dataPoints: points.value,
        }),
        [points],
        {
            placeholderResult: () => createPlaceholder(points.value),
        },
    );

const kpiSummary = computed(() => {
    const rows = result.value?.iterations;
    if (!rows?.length) {
        return null;
    }

    const avgAbsError = rows.reduce((sum, r) => sum + r.absError, 0) / rows.length;
    const maxPctError = Math.max(...rows.map((r) => r.pctErrorRaw ?? 0));
    return {
        avgAbsError: avgAbsError.toFixed(2),
        avgAbsErrorFull: Number(avgAbsError.toFixed(4)).toString(),
        maxPctError: `${maxPctError.toFixed(2)}%`,
    };
});
</script>

<template>
    <Method
        :loading="isLoading"
        :error="error"
        :chart-data="result?.chartData"
        chart-type="line"
        chart-height-class="h-52"
    >
        <template #input>
            <div class="space-y-3">
                <FieldLabel no-margin>Wartości punktów pomiarowych</FieldLabel>

                <div class="space-y-2">
                    <div
                        class="text-analog-gray grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_1rem_1rem] gap-2 text-xs font-semibold"
                    >
                        <span>Dokładna</span>
                        <span>Przybliżona</span>
                        <span aria-hidden="true"></span>
                        <span aria-hidden="true"></span>
                    </div>

                    <DynamicList
                        :items="points"
                        add-label="Dodaj punkt"
                        @add="addPoint"
                        @remove="removePoint"
                        @reorder="
                            (from, to) => {
                                const [moved] = points.splice(from, 1);
                                if (moved) {
                                    points.splice(to, 0, moved);
                                    triggerImmediateCalculation();
                                }
                            }
                        "
                    >
                        <template #default="{ item: point, index }">
                            <FormInput
                                type="number"
                                step="0.1"
                                aria-label="Wartość dokładna"
                                v-model="point.exact"
                                class="w-full min-w-0 tabular-nums"
                            />
                            <FormInput
                                type="number"
                                step="0.1"
                                aria-label="Wartość przybliżona"
                                v-model="point.approx"
                                class="w-full min-w-0 tabular-nums"
                                @keydown.enter="
                                    index === points.length - 1 && addPoint()
                                "
                            />
                        </template>
                    </DynamicList>
                </div>
            </div>
        </template>

        <template #metrics>
            <div v-if="result && kpiSummary" class="grid grid-cols-2 gap-4">
                    <MetricCard>
                        <template #label>Średni błąd bezwzględny</template>
                        <span
                            :title="kpiSummary.avgAbsErrorFull"
                            class="tabular-nums"
                            >{{ kpiSummary.avgAbsError }}</span
                        >
                    </MetricCard>
                    <MetricCard>
                        <template #label>Maksymalny błąd procentowy</template>
                        <span class="text-analog-orange-dark tabular-nums">{{
                            kpiSummary.maxPctError
                        }}</span>
                    </MetricCard>
                </div>
        </template>

        <template #table>
            <Table
                v-if="result?.iterations && result.iterations.length"
                :headers="[
                    'N',
                    'Dokładna',
                    'Przybliżona',
                    'BB',
                    'BW',
                    'BP (%)',
                ]"
            >
                    <TableRow v-for="row in result.iterations" :key="row.step">
                        <td class="text-analog-dark px-4 py-2.5">
                            {{ row.step }}
                        </td>
                        <td class="text-analog-gray px-4 py-2.5">
                            {{ row.x }}
                        </td>
                        <td class="text-analog-gray px-4 py-2.5">
                            {{ row.approx }}
                        </td>
                        <td class="text-analog-orange-dark px-4 py-2.5">
                            {{ row.absError.toFixed(2) }}
                        </td>
                        <td class="text-analog-gray px-4 py-2.5">
                            {{ row.relError ?? "—" }}
                        </td>
                        <td class="text-analog-orange-dark px-4 py-2.5">
                            {{ row.pctError }}
                        </td>
                    </TableRow>
            </Table>
        </template>
    </Method>
</template>
