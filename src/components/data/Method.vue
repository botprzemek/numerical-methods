<script setup lang="ts">
import Card from "@/components/data/Card.vue";
import Chart from "@/components/data/Chart.vue";
import ErrorCard from "@/components/data/ErrorCard.vue";
import type { CalculationChartData } from "@/types";

defineProps<{
    inputTitle?: string;
    solutionTitle?: string;
    researchTitle?: string;
    loading?: boolean;
    error?: string | null;
    chartData?: CalculationChartData<"line" | "bar"> | null;
    chartType?: "line" | "bar";
    chartTitle?: string;
    chartHeightClass?: string;
}>();
</script>

<template>
    <div
        :aria-busy="loading || undefined"
        class="no-scrollbar flex w-full flex-1 flex-col space-y-4 overflow-y-auto"
    >
        <Card :title="inputTitle || 'Dane wejściowe'">
            <slot name="input" />
        </Card>

        <Card :title="solutionTitle || 'Dane wyjściowe'">
            <template v-if="$slots['solution-metrics']" #header-actions>
                <slot name="solution-metrics" />
            </template>

            <ErrorCard v-if="error" :message="error" />

            <div
                v-else
                :aria-hidden="loading || undefined"
                :class="[
                    'solution-content space-y-4',
                    loading
                        ? 'is-skeleton pointer-events-none select-none'
                        : '',
                ]"
            >
                <slot name="metrics" />

                <Chart
                    v-if="chartData?.data"
                    :type="chartType ?? 'line'"
                    :title="chartTitle"
                    :height-class="chartHeightClass"
                    :data="chartData.data"
                    :options="chartData.options"
                />

                <slot name="table" />

                <slot name="solution" />
            </div>
        </Card>

        <Card
            v-if="$slots.research"
            :title="researchTitle || 'Analiza zaburzeń'"
        >
            <slot name="research" />
        </Card>
    </div>
</template>
