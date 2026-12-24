<script setup lang="ts">
import { useAttrs } from "vue";
import FormLabel from "@/components/form/FormLabel.vue";

defineOptions({
    inheritAttrs: false,
});

const model = defineModel<string | number>();

const props = withDefaults(
    defineProps<{
        type?: "text" | "number";
        min?: number | string;
        max?: number | string;
        step?: number | string;
        label?: string;
        id?: string;
    }>(),
    { type: "text" },
);

const attrs = useAttrs();

const onInput = (event: Event) => {
    const raw = (event.target as HTMLInputElement).value;
    if (props.type !== "number") {
        model.value = raw;
        return;
    }
    const parsed = parseFloat(raw);
    model.value = Number.isNaN(parsed) ? raw : parsed;
};

const getStepValue = (): number => {
    if (props.step === undefined || props.step === "any") return 1;
    const parsed = Number(props.step);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
};

const roundToStepPrecision = (val: number, step: number): number => {
    const stepStr = step.toString();
    const dotIndex = stepStr.indexOf(".");
    const decimals = dotIndex === -1 ? 0 : stepStr.length - dotIndex - 1;
    return Number(val.toFixed(Math.max(decimals, 0)));
};

const adjust = (direction: 1 | -1) => {
    const step = getStepValue();
    const current = Number(model.value);
    const base = Number.isFinite(current) ? current : 0;
    let next = roundToStepPrecision(base + direction * step, step);

    if (props.min !== undefined && props.min !== "") {
        const minVal = Number(props.min);
        if (Number.isFinite(minVal) && next < minVal) next = minVal;
    }
    if (props.max !== undefined && props.max !== "") {
        const maxVal = Number(props.max);
        if (Number.isFinite(maxVal) && next > maxVal) next = maxVal;
    }

    model.value = next;
};
</script>

<template>
    <FormLabel v-if="label" :for="id">{{ label }}</FormLabel>

    <div
        v-if="type === 'number'"
        :class="[
            'group border-analog-gray-light bg-analog-paper-light text-analog-gray inline-flex items-stretch overflow-hidden rounded-lg border transition-colors duration-150',
            attrs.class,
        ]"
    >
        <button
            type="button"
            tabindex="-1"
            title="Zmniejsz wartość"
            aria-label="Zmniejsz wartość"
            class="text-analog-gray hover:bg-analog-paper border-analog-gray-light flex w-7 shrink-0 items-center justify-center text-sm font-bold opacity-0 transition-all select-none group-focus-within:opacity-100 group-hover:opacity-100"
            @click="adjust(-1)"
        >
            −
        </button>
        <input
            v-bind="{ ...attrs, class: undefined }"
            :id="id"
            type="number"
            :min="min"
            :max="max"
            :step="step ?? 'any'"
            :value="model"
            class="text-analog-gray focus:text-analog-dark hover:text-analog-dark min-w-0 flex-1 [appearance:textfield] bg-transparent px-1.5 py-2 text-center text-sm focus:outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            @input="onInput"
        />
        <button
            type="button"
            tabindex="-1"
            title="Zwiększ wartość"
            aria-label="Zwiększ wartość"
            class="text-analog-gray hover:bg-analog-paper border-analog-gray-light flex w-7 shrink-0 items-center justify-center text-sm font-bold opacity-0 transition-all select-none group-focus-within:opacity-100 group-hover:opacity-100"
            @click="adjust(1)"
        >
            +
        </button>
    </div>

    <input
        v-else
        v-bind="attrs"
        :id="id"
        :type="type"
        :value="model"
        class="text-analog-gray border-analog-gray-light bg-analog-paper-light focus:text-analog-dark rounded-lg border px-3 py-2 text-sm transition-colors duration-150 focus:outline-none"
        @input="onInput"
    />
</template>
