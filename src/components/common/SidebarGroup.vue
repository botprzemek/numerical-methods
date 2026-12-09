<script setup lang="ts">
import Chevron from "@/components/icons/Chevron.vue";

defineProps<{
    title: string;
}>();

const open = defineModel<boolean>({ default: false });
</script>

<template>
    <section
        class="border-analog-gray-light overflow-hidden rounded-xl border transition-colors"
    >
        <button
            type="button"
            :aria-expanded="open"
            :class="[
                'border-analog-gray-light bg-analog-bg hover:bg-analog-gray-light/30 flex w-full cursor-pointer items-center justify-between gap-2 px-4 py-3 transition-colors duration-150',
                open ? 'border-b' : 'border-b-0',
            ]"
            @click="open = !open"
        >
            <span
                class="text-analog-dark min-w-0 flex-1 truncate text-left text-xs font-bold uppercase"
                >{{ title }}</span
            >
            <Chevron
                :class="[
                    'text-analog-gray shrink-0 transition-transform duration-200',
                    open ? 'rotate-180' : '',
                ]"
            />
        </button>

        <div
            :class="[
                'grid transition-[grid-template-rows] duration-200 ease-out',
                open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
            ]"
        >
            <div class="overflow-hidden">
                <ul class="bg-analog-paper grid gap-2 p-2">
                    <slot />
                </ul>
            </div>
        </div>
    </section>
</template>
