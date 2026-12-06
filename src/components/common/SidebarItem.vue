<script setup lang="ts">
defineProps<{
    name: string;
}>();

const active = defineModel<boolean>({ default: false });
</script>

<template>
    <li
        :class="[
            'min-w-0 rounded-lg px-3 py-2',
            'group transition-colors duration-150',
            active
                ? 'bg-analog-orange'
                : 'hover:bg-analog-gray-light/30 cursor-pointer',
        ]"
        @click="active = true"
    >
        <button
            type="button"
            :aria-current="active ? 'true' : undefined"
            class="flex w-full min-w-0 items-center gap-2 text-xs transition-colors duration-150"
        >
            <span
                :class="[
                    'truncate transition-colors duration-150',
                    active
                        ? 'text-analog-dark'
                        : 'text-analog-gray group-hover:text-analog-dark-soft',
                ]"
                >{{ name }}</span
            >
        </button>
    </li>
</template>
