<script setup lang="ts">
defineProps<{
    type?: "chart" | "table" | "card";
    rows?: number;
}>();
</script>

<template>
    <div class="flex-1 animate-pulse space-y-4">
        <div
            v-if="type === 'chart'"
            class="border-analog-dark/10 bg-analog-paper-light/50 flex h-64 flex-col justify-between rounded-lg border p-4"
        >
            <div class="flex items-center justify-between">
                <div class="bg-analog-dark/15 h-3 w-28 rounded"></div>
                <div class="flex gap-2">
                    <div class="bg-analog-dark/10 h-3 w-12 rounded"></div>
                    <div class="bg-analog-dark/10 h-3 w-12 rounded"></div>
                </div>
            </div>

            <div class="flex h-40 items-end gap-3 px-2">
                <div class="bg-analog-dark/10 h-1/3 flex-1 rounded-t"></div>
                <div class="bg-analog-dark/15 h-2/3 flex-1 rounded-t"></div>
                <div class="bg-analog-dark/10 h-1/2 flex-1 rounded-t"></div>
                <div class="bg-analog-dark/20 h-4/5 flex-1 rounded-t"></div>
                <div class="bg-analog-dark/10 h-2/5 flex-1 rounded-t"></div>
            </div>
            <div class="bg-analog-dark/10 h-2 w-full rounded"></div>
        </div>

        <div
            v-else-if="type === 'table'"
            class="border-analog-dark/10 bg-analog-paper-light/50 overflow-hidden rounded-lg border"
        >
            <div
                class="border-analog-dark/15 bg-analog-olive/10 flex h-9 items-center gap-4 border-b px-4"
            >
                <div class="bg-analog-dark/20 h-3 w-8 rounded"></div>
                <div class="bg-analog-dark/15 h-3 flex-1 rounded"></div>
                <div class="bg-analog-dark/15 h-3 flex-1 rounded"></div>
                <div class="bg-analog-dark/15 h-3 flex-1 rounded"></div>
            </div>
            <div class="divide-analog-dark/10 divide-y">
                <div
                    v-for="i in rows || 3"
                    :key="i"
                    class="flex h-9 items-center gap-4 px-4"
                >
                    <div class="bg-analog-dark/10 h-3 w-8 rounded"></div>
                    <div class="bg-analog-dark/10 h-3 flex-1 rounded"></div>
                    <div class="bg-analog-dark/10 h-3 flex-1 rounded"></div>
                    <div class="bg-analog-dark/10 h-3 flex-1 rounded"></div>
                </div>
            </div>
        </div>
    </div>
</template>
