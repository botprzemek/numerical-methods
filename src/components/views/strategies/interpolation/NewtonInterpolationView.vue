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
import AddButton from "@/components/common/FormButton.vue";
import PrimaryButton from "@/components/common/FormButton.vue";
import FormInput from "@/components/common/FormInput.vue";
import RowControls from "@/components/common/RowControls.vue";
import { useDragReorder } from "@/composables/useDragReorder";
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

const points = ref([
    { x: -1, y: 1 },
    { x: 0, y: 0 },
    { x: 1, y: 1 },
    { x: 2, y: 4 },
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

const result = ref<any>(null);

const addPoint = () => {
    const lastX =
        points.value.length > 0 ? points.value[points.value.length - 1].x : 0;
    points.value.push({ x: lastX + 1, y: 0 });
};

const removePoint = (index: number) => {
    points.value.splice(index, 1);
};

const movePoint = (index: number, direction: "up" | "down") => {
    if (direction === "up" && index > 0) {
        const temp = points.value[index];
        points.value[index] = points.value[index - 1];
        points.value[index - 1] = temp;
    } else if (direction === "down" && index < points.value.length - 1) {
        const temp = points.value[index];
        points.value[index] = points.value[index + 1];
        points.value[index + 1] = temp;
    }
};

const calculate = async () => {
    if (currentMethod.value?.strategy) {
        result.value = currentMethod.value.strategy.execute({
            points: points.value,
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
                        <FieldLabel>Węzły interpolacji (x, y)</FieldLabel>

                        <div class="space-y-2">
                            <div
                                class="text-analog-dark/60 flex gap-2 px-1 text-xs font-semibold uppercase"
                            >
                                <span class="flex-1">Współrzędna x</span>
                                <span class="flex-1">Wartość y = f(x)</span>
                                <span class="w-16"></span>
                            </div>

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
                                    v-model="point.x"
                                    class="flex-1"
                                />
                                <FormInput
                                    type="number"
                                    v-model="point.y"
                                    class="flex-1"
                                />

                                <RowControls @remove="removePoint(index)" />
                            </div>

                            <AddButton @click="addPoint">
                                Dodaj punkt węzłowy
                            </AddButton>
                        </div>
                    </div>

                    <PrimaryButton @click="calculate">
                        Oblicz ilorazy i wygeneruj wykres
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
                    v-if="result.polynomial"
                    class="border-analog-dark/20 bg-analog-paper-light rounded-lg border p-4"
                >
                    <span
                        class="text-analog-dark/60 block text-xs font-semibold uppercase"
                    >
                        Postać Newtona wielomianu N(x)
                    </span>
                    <span
                        class="text-analog-dark mt-1 block text-sm font-bold break-all"
                    >
                        {{ result.polynomial }}
                    </span>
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
                    v-if="result.tableHeaders && result.iterations"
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
                                <th class="px-4 py-3 font-semibold">x_i</th>
                                <th class="px-4 py-3 font-semibold">
                                    f[x_i] (y_i)
                                </th>
                                <th
                                    v-for="(
                                        header, hIdx
                                    ) in result.tableHeaders"
                                    :key="hIdx"
                                    class="text-analog-orange-dark px-4 py-3 font-semibold"
                                >
                                    {{ header }}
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
                                    class="text-analog-gray-light px-4 py-2.5 font-bold"
                                >
                                    {{ row.step }}
                                </td>
                                <td class="text-analog-dark px-4 py-2.5">
                                    {{ row.x }}
                                </td>
                                <td class="text-analog-dark px-4 py-2.5">
                                    {{ row.y }}
                                </td>
                                <td
                                    v-for="(val, vIdx) in row.diffs"
                                    :key="vIdx"
                                    class="text-analog-orange-dark px-4 py-2.5 font-medium"
                                >
                                    {{ val !== null ? val : "-" }}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
</template>
