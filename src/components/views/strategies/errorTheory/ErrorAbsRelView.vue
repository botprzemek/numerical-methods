<script setup lang="ts">
import { computed } from "vue";
import Chart from "@/components/common/Chart.vue";
import FieldLabel from "@/components/common/FieldLabel.vue";
import FormButton from "@/components/common/FormButton.vue";
import FormInput from "@/components/common/FormInput.vue";
import Method from "@/components/common/Method.vue";
import MetricCard from "@/components/common/MetricCard.vue";
import RowControls from "@/components/common/RowControls.vue";
import Table from "@/components/common/Table.vue";
import TableHeader from "@/components/common/TableHeader.vue";
import TableRow from "@/components/common/TableRow.vue";
import { useDragReorder } from "@/composables/useDragReorder";
import { useDynamicList } from "@/composables/useDynamicList";
import { useMethodCalculation } from "@/composables/useMethodCalculation";
import type { ErrorTheoryStrategy } from "@/core/methods/errorTheory/ErrorTheory";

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

let triggerCalc = () => {};

const {
    items: points,
    add: addPoint,
    remove: removePoint,
} = useDynamicList<PointItem>(
    [createPoint(10, 9.8), createPoint(50, 50.5), createPoint(100, 99.1)],
    () => createPoint(0, 0),
    {
        onChange: () => triggerCalc(),
    },
);

const {
    draggedIndex,
    dragOverIndex,
    onDragStart,
    onDragOver,
    onDragLeave,
    onDrop,
    onDragEnd,
} = useDragReorder(points);

const { result, error, isLoading, triggerImmediateCalculation } =
    useMethodCalculation<ErrorTheoryStrategy>(
        () => ({
            dataPoints: points.value,
        }),
        [points],
        {
            placeholderResult: () => {
                const dummyRows = points.value.map((p, index) => ({
                    step: index + 1,
                    x: p.exact,
                    approx: p.approx,
                    bb: 0,
                    bw: 0,
                    bp: "0.00%",
                    bpRaw: 0,
                }));
                return {
                    value: "",
                    iterations: dummyRows,
                    chartData: {
                        data: {
                            labels: dummyRows.map((r) => `Punkt ${r.step}`),
                            datasets: [
                                {
                                    label: "Błąd bezwzględny (BB)",
                                    data: dummyRows.map(() => 0),
                                },
                                {
                                    label: "Błąd procentowy (%)",
                                    data: dummyRows.map(() => 0),
                                },
                            ],
                        },
                    },
                };
            },
        },
    );

triggerCalc = triggerImmediateCalculation;

const kpiSummary = computed(() => {
    const rows = result.value?.iterations;
    if (!rows?.length) return null;
    const avgBb = rows.reduce((sum, r) => sum + r.bb, 0) / rows.length;
    const maxBp = Math.max(...rows.map((r) => r.bpRaw ?? 0));
    return {
        avgBb: avgBb.toFixed(2),
        avgBbFull: Number(avgBb.toFixed(4)).toString(),
        maxBp: `${maxBp.toFixed(2)}%`,
    };
});
</script>

<template>
    <Method :loading="isLoading" :error="error">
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

                    <TransitionGroup
                        name="list"
                        tag="div"
                        class="relative z-0 space-y-2"
                    >
                        <div
                            v-for="(point, index) in points"
                            :key="point.id"
                            draggable="true"
                            @dragstart="onDragStart(index, $event)"
                            @dragover="onDragOver(index, $event)"
                            @dragleave="onDragLeave(index)"
                            @drop="onDrop(index, $event)"
                            @dragend="onDragEnd"
                        >
                            <div
                                :class="[
                                    'group grid min-h-0 grid-cols-[minmax(0,1fr)_minmax(0,1fr)_1rem_1rem] items-center gap-2 overflow-hidden rounded-lg transition-colors active:cursor-grabbing',
                                    draggedIndex === index
                                        ? 'cursor-grabbing opacity-40'
                                        : '',
                                    dragOverIndex === index
                                        ? 'bg-analog-orange/10 ring-analog-orange/40 ring-1'
                                        : '',
                                ]"
                            >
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
                                        index === points.length - 1 &&
                                        addPoint()
                                    "
                                />

                                <RowControls @remove="removePoint(index)" />
                            </div>
                        </div>

                        <FormButton key="add-point-btn" @click="addPoint">
                            Dodaj punkt
                        </FormButton>
                    </TransitionGroup>
                </div>
            </div>
        </template>

        <template #solution>
            <template v-if="result">
                <div v-if="kpiSummary" class="mb-4 grid grid-cols-2 gap-4">
                    <MetricCard>
                        <template #label>Średni błąd bezwzględny</template>
                        <span
                            :title="kpiSummary.avgBbFull"
                            class="tabular-nums"
                            >{{ kpiSummary.avgBb }}</span
                        >
                    </MetricCard>
                    <MetricCard>
                        <template #label>Maksymalny błąd procentowy</template>
                        <span class="text-analog-orange-dark tabular-nums">{{
                            kpiSummary.maxBp
                        }}</span>
                    </MetricCard>
                </div>

                <Chart
                    v-if="result.chartData && result.chartData.data"
                    type="line"
                    height-class="h-52"
                    :data="result.chartData.data"
                    :options="result.chartData.options"
                />

                <Table v-if="result.iterations && result.iterations.length">
                    <template #header>
                        <TableHeader>N</TableHeader>
                        <TableHeader>Dokładna</TableHeader>
                        <TableHeader>Przybliżona</TableHeader>
                        <TableHeader>BB</TableHeader>
                        <TableHeader>BW</TableHeader>
                        <TableHeader>BP (%)</TableHeader>
                    </template>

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
                        <td
                            class="text-analog-orange-dark px-4 py-2.5 font-medium"
                        >
                            {{ row.bb.toFixed(2) }}
                        </td>
                        <td class="text-analog-gray px-4 py-2.5 font-medium">
                            {{ row.bw ?? "—" }}
                        </td>
                        <td
                            class="text-analog-orange-dark px-4 py-2.5 font-bold"
                        >
                            {{ row.bp }}
                        </td>
                    </TableRow>
                </Table>
            </template>
        </template>
    </Method>
</template>
