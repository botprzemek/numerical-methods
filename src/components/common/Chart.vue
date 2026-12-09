<script setup lang="ts" generic="TType extends ChartType = 'line'">
import {
    BarElement,
    CategoryScale,
    Chart as ChartJS,
    Legend,
    LinearScale,
    LineElement,
    PointElement,
    Title,
    Tooltip,
    type ChartData,
    type ChartOptions,
    type ChartType,
} from "chart.js";
import { Bar, Line } from "vue-chartjs";

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
);

withDefaults(
    defineProps<{
        type?: TType;
        data: ChartData<TType>;
        options?: ChartOptions<TType>;
        title?: string;
        heightClass?: string;
    }>(),
    {
        type: "line" as TType,
        heightClass: "h-64",
    },
);
</script>

<template>
    <div
        class="border-analog-gray-light bg-analog-paper-light rounded-lg border p-4"
    >
        <div v-if="title || $slots.title" class="text-analog-gray mb-2 text-xs">
            <slot name="title">{{ title }}</slot>
        </div>
        <div :class="heightClass">
            <Bar
                v-if="type === 'bar'"
                :data="data as ChartData<'bar'>"
                :options="options as ChartOptions<'bar'>"
            />
            <Line
                v-else
                :data="data as ChartData<'line'>"
                :options="options as ChartOptions<'line'>"
            />
        </div>
    </div>
</template>
