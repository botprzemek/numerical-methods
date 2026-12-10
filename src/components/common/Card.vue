<script setup lang="ts">
defineProps<{
    title?: string;
    isLoading?: boolean;
    loadingText?: string;
}>();
</script>

<template>
    <section
        class="bg-analog-paper border-analog-gray-light space-y-4 rounded-xl border p-4 transition-[opacity,width,height] duration-200 ease-out"
    >
        <section
            v-if="title || $slots.title"
            class="flex items-center justify-between"
        >
            <slot name="title">
                <h3 class="text-analog-dark text-sm font-bold">
                    {{ title }}
                </h3>
            </slot>
            <slot name="header-actions" />
        </section>

        <section
            v-if="isLoading"
            class="border-analog-gray flex h-64 animate-pulse items-center justify-center rounded-lg border"
        >
            <span class="text-analog-gray text-xs font-semibold uppercase">
                {{ loadingText || "Obliczanie wyników..." }}
            </span>
        </section>

        <section v-else class="space-y-4">
            <slot />
        </section>
    </section>
</template>
