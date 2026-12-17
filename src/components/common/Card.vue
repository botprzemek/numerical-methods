<script setup lang="ts">
defineProps<{
    title?: string;
    isLoading?: boolean;
    loadingText?: string;
}>();
</script>

<template>
    <section
        class="border-analog-gray-light bg-analog-paper space-y-4 rounded-xl border p-4 transition-[opacity,width,height] duration-200 ease-out"
    >
        <header
            v-if="title || $slots.title"
            :class="[
                'grid items-center gap-2',
                $slots['header-actions']
                    ? 'grid-cols-1 sm:grid-cols-[1fr_1fr]'
                    : 'grid-cols-1',
            ]"
        >
            <slot name="title">
                <h2 class="text-analog-dark text-xl">
                    {{ title }}
                </h2>
            </slot>
            <slot name="header-actions" />
        </header>

        <div
            v-if="isLoading"
            role="status"
            aria-live="polite"
            class="border-analog-gray flex h-64 animate-pulse items-center justify-center rounded-lg border"
        >
            <p class="text-analog-gray text-xs font-semibold uppercase">
                {{ loadingText || "Obliczanie wyników..." }}
            </p>
        </div>

        <div v-else class="space-y-4">
            <slot />
        </div>
    </section>
</template>
