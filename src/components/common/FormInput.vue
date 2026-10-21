<script setup lang="ts">
const model = defineModel<string | number>();

const props = withDefaults(
    defineProps<{
        type?: "text" | "number";
    }>(),
    { type: "text" },
);

const onInput = (event: Event) => {
    const raw = (event.target as HTMLInputElement).value;
    if (props.type !== "number") {
        model.value = raw;
        return;
    }
    const parsed = parseFloat(raw);
    model.value = Number.isNaN(parsed) ? raw : parsed;
};
</script>

<template>
    <input
        :type="type"
        :step="type === 'number' ? 'any' : undefined"
        :value="model"
        class="border-analog-dark/30 bg-analog-paper-light text-analog-dark focus:border-analog-orange hover:border-analog-gray rounded-lg border px-3 py-2 text-sm transition-colors duration-150 focus:outline-none"
        @input="onInput"
    />
</template>
