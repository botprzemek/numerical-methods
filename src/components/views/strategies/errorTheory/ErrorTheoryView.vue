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
import { ref, watch, onMounted, onUnmounted, nextTick } from "vue";
import { Line } from "vue-chartjs";
import FieldLabel from "@/components/common/FieldLabel.vue";
import FormButton from "@/components/common/FormButton.vue";
import FormInput from "@/components/common/FormInput.vue";
import Method from "@/components/common/Method.vue";
import RowControls from "@/components/common/RowControls.vue";
import SkeletonLoader from "@/components/common/Skeleton.vue";
import Table from "@/components/common/Table.vue";
import TableHeader from "@/components/common/TableHeader.vue";
import TableRow from "@/components/common/TableRow.vue";
import { useDragReorder } from "@/composables/useDragReorder";
import { useMethods } from "@/composables/useMethods";
import type { ErrorTheoryStrategy } from "@/core/strategies/errorTheory/ErrorTheory";
import {
    isCalculationError,
    type CalculationResult,
    type AbsRelErrorIteration,
} from "@/types";

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
);

const { getActive } = useMethods();

const points = ref([
    { exact: 10, approx: 9.8 },
    { exact: 50, approx: 50.5 },
    { exact: 100, approx: 99.1 },
]);

const {
    draggedIndex,
    dragOverIndex,
    onDragStart,
    onDragOver,
    onDragLeave,
    onDrop,
    onDragEnd,
} = useDragReorder(points);

const result = ref<CalculationResult<AbsRelErrorIteration> | null>(null);
const error = ref<string | null>(null);
const isLoading = ref(true);
let debounceTimer: ReturnType<typeof setTimeout> | null = null;

const calculate = async () => {
    try {
        const strategy = await getActive<ErrorTheoryStrategy>();
        if (strategy) {
            const res = strategy.execute({
                dataPoints: points.value,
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

const addPoint = () => {
    points.value.push({ exact: 0, approx: 0 });
    triggerImmediateCalculation();
};

const removePoint = (index: number) => {
    points.value.splice(index, 1);
    triggerImmediateCalculation();
};

const movePoint = (index: number, direction: "up" | "down") => {
    const target = direction === "up" ? index - 1 : index + 1;
    const current = points.value[index];
    const other = points.value[target];

    if (!current || !other) {
        return;
    }

    points.value[index] = other;
    points.value[target] = current;
    triggerImmediateCalculation();
};

onMounted(() => {
    calculate();
});

watch(
    points,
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
        solution-title="Wyniki obliczeń błędów"
    >
        <template #input>
            <div>
                <FieldLabel>Wartości punktów pomiarowych</FieldLabel>

                <div class="space-y-2">
                    <div
                        class="text-analog-gray flex gap-2 text-xs font-semibold"
                    >
                        <span class="min-w-0 flex-1">Dokładna</span>
                        <span class="min-w-0 flex-1">Przybliżona</span>
                        <span class="w-16 shrink-0"></span>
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
                            v-for="(point, index) in points"
                            :key="index"
                            draggable="true"
                            :class="[
                                'group flex items-center gap-2 rounded-lg transition-colors active:cursor-grabbing',
                                draggedIndex === index
                                    ? 'cursor-grabbing opacity-40'
                                    : '',
                                dragOverIndex === index
                                    ? 'bg-analog-orange/10 ring-analog-orange/40 ring-1'
                                    : '',
                            ]"
                            @dragstart="onDragStart(index, $event)"
                            @dragover="onDragOver(index, $event)"
                            @dragleave="onDragLeave(index)"
                            @drop="onDrop(index, $event)"
                            @dragend="onDragEnd"
                        >
                            <FormInput
                                type="number"
                                v-model="point.exact"
                                class="min-w-0 flex-1"
                            />
                            <FormInput
                                type="number"
                                v-model="point.approx"
                                class="min-w-0 flex-1"
                            />

                            <RowControls @remove="removePoint(index)" />
                        </div>

                        <FormButton key="add-point-btn" @click="addPoint">
                            Dodaj punkt
                        </FormButton>
                    </TransitionGroup>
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
                <div
                    v-if="result.chartData && result.chartData.data"
                    class="border-analog-gray-light bg-analog-paper-light rounded-lg border p-4"
                >
                    <div class="h-64">
                        <Line
                            :data="result.chartData.data"
                            :options="result.chartData.options"
                        />
                    </div>
                </div>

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
                            {{ row.bb }}
                        </td>
                        <td class="text-analog-gray px-4 py-2.5 font-medium">
                            {{ row.bw }}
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
