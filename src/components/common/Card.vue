<script setup lang="ts">
defineProps<{
    title?: string;
    isLoading?: boolean;
    loadingText?: string;
}>();
</script>

<template>
    <div
        class="bg-analog-paper border-analog-gray-light space-y-4 rounded-xl border p-4 transition-opacity duration-200"
    >
        <div
            v-if="title || $slots.title"
            class="flex items-center justify-between"
        >
            <slot name="title">
                <h3 class="text-analog-dark text-sm font-bold">
                    {{ title }}
                </h3>
            </slot>
            <slot name="header-actions" />
        </div>

        <div
            v-if="isLoading"
            class="border-analog-dark/20 flex h-64 animate-pulse items-center justify-center rounded-lg border"
        >
            <span class="text-analog-dark/40 text-xs font-semibold uppercase">
                {{ loadingText || "Obliczanie wyników..." }}
            </span>
        </div>

        <div v-else class="space-y-4">
            <slot />
        </div>
    </div>
</template>
