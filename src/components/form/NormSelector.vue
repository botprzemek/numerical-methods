<script setup lang="ts">
import type { MatrixNormType } from "@/core/PerturbationAnalysis";

const model = defineModel<MatrixNormType>({ required: true });
</script>

<template>
    <div
        role="tablist"
        aria-label="Norma wektorowa / macierzowa"
        class="border-analog-gray-light bg-analog-paper-light flex w-full gap-1 rounded-lg border p-1"
    >
        <button
            v-for="opt in [
                { value: 'inf' as const, label: '||·||∞ (maksimum)' },
                { value: '1' as const, label: '||·||₁ (pierwsza)' },
            ]"
            :key="opt.value"
            type="button"
            role="tab"
            :aria-selected="model === opt.value"
            @click="model = opt.value"
            :class="[
                'flex-1 rounded-md py-1.5 text-xs transition-colors',
                model === opt.value
                    ? 'bg-analog-orange text-white'
                    : 'text-analog-gray hover:text-analog-dark',
            ]"
        >
            {{ opt.label }}
        </button>
    </div>
</template>
