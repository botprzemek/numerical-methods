<script setup lang="ts">
import Chevron from "@/components/icons/Chevron.vue";

defineProps<{
    title: string;
}>();

const open = defineModel<boolean>({ default: false });
</script>

<template>
    <section
        class="border-analog-gray-light overflow-hidden rounded-xl border transition-colors hover:cursor-pointer"
    >
        <button
            type="button"
            :aria-expanded="open"
            :class="[
                'border-analog-gray-light bg-analog-bg flex w-full items-center justify-between border-b px-4 py-3 hover:cursor-pointer',
                open ? '' : 'border-none',
            ]"
            @click="open = !open"
        >
            <span class="text-analog-dark text-xs font-bold uppercase">{{
                title
            }}</span>
            <Chevron
                :class="[
                    'text-analog-gray transition-transform duration-200',
                    open ? 'rotate-180' : '',
                ]"
            />
        </button>

        <ul v-show="open" class="bg-analog-paper grid gap-2 p-2">
            <slot />
        </ul>
    </section>
</template>
