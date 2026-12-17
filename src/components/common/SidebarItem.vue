<script setup lang="ts">
defineProps<{
    name: string;
}>();

const active = defineModel<boolean>({ default: false });
</script>

<template>
    <li class="min-w-0">
        <button
            type="button"
            :title="name"
            :aria-current="active ? 'page' : undefined"
            :class="[
                'group flex w-full min-w-0 items-center gap-2 rounded-lg border px-3 py-2 text-left transition-colors duration-150',
                active
                    ? 'bg-analog-paper border-analog-gray-light'
                    : 'cursor-pointer border-transparent',
            ]"
            @click="active = true"
        >
            <span
                :class="[
                    'truncate text-xs transition-colors duration-150',
                    active
                        ? 'text-analog-dark'
                        : 'text-analog-gray group-hover:text-analog-dark',
                ]"
                >{{ name }}</span
            >
        </button>
    </li>
</template>
