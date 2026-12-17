<script setup lang="ts">
import FormInput from "@/components/common/FormInput.vue";

defineProps<{
    matrixA: number[][];
    vectorB?: number[];
    step?: number | string;
    cellClass?: string;
}>();
</script>

<template>
    <div class="overflow-x-auto py-1">
        <div class="inline-block space-y-2">
            <div
                v-for="(row, rIdx) in matrixA"
                :key="rIdx"
                class="flex items-center gap-2"
            >
                <span
                    aria-hidden="true"
                    class="text-analog-gray-light select-none"
                    >[</span
                >
                <FormInput
                    v-for="(_, cIdx) in row"
                    :key="cIdx"
                    type="number"
                    :step="step"
                    :aria-label="`Element macierzy wiersz ${rIdx + 1}, kolumna ${cIdx + 1}`"
                    v-model="matrixA[rIdx]![cIdx]"
                    :class="cellClass || 'w-28 text-center'"
                />
                <template v-if="vectorB">
                    <span
                        aria-hidden="true"
                        class="text-analog-orange px-1 font-bold select-none"
                    >
                        |
                    </span>
                    <FormInput
                        type="number"
                        :step="step"
                        :aria-label="`Wyraz wolny b${rIdx + 1}`"
                        v-model="vectorB[rIdx]"
                        :class="[
                            'text-analog-orange-dark',
                            cellClass || 'w-28 text-center',
                        ]"
                    />
                </template>
                <span
                    aria-hidden="true"
                    class="text-analog-gray-light select-none"
                    >]</span
                >
            </div>
        </div>
    </div>
</template>
