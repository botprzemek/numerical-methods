<script setup lang="ts">
defineProps<{
    name: string;
}>();

const active = defineModel<boolean>({ default: false });
</script>

<template>
    <li>
        <button
            type="button"
            :title="name"
            :aria-current="active ? 'page' : undefined"
            :class="[
                'flex w-full items-center gap-2 truncate rounded-lg border px-3 py-2 text-xs transition-colors duration-150',
                active
                    ? 'text-analog-dark bg-analog-paper border-analog-gray-light'
                    : 'text-analog-gray hover:text-analog-dark cursor-pointer border-transparent',
            ]"
            @click="active = true"
        >
            {{ name }}
        </button>
    </li>
</template>
