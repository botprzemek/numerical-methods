<script setup lang="ts">
defineProps<{
    name: string;
}>();

const active = defineModel<boolean>({ default: false });
</script>

<template>
    <li
        :class="[
            'rounded-lg px-3 py-2',
            'group transition-colors duration-150',
            active ? 'bg-analog-orange' : 'hover:bg-analog-gray-light/30',
        ]"
        @click="active = true"
    >
        <button
            type="button"
            :aria-current="active ? 'true' : undefined"
            :class="[
                'flex w-full items-center gap-2 text-xs transition-colors duration-150',
                active ? '' : 'group-hover:cursor-pointer',
            ]"
        >
            <span
                :class="[
                    'truncate',
                    active
                        ? 'text-analog-dark'
                        : 'text-analog-gray group-hover:text-analog-dark-soft',
                ]"
                >{{ name }}</span
            >
        </button>
    </li>
</template>
