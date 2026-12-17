<script setup lang="ts">
import FieldLabel from "@/components/common/FieldLabel.vue";
import FormDropdown, {
    type DropdownAction,
} from "@/components/common/FormDropdown.vue";
import FormInput from "@/components/common/FormInput.vue";
import FormSelect from "@/components/common/FormSelect.vue";
import type { PerturbationMode } from "@/components/views/strategies/linearEquations/LinearPerturbationResearch.vue";
import type { MatrixNormType } from "@/core/PerturbationAnalysis";

const mode = defineModel<PerturbationMode>("mode", { required: true });
const normType = defineModel<MatrixNormType>("normType", { required: true });
const deltaMagnitude = defineModel<number>("deltaMagnitude", {
    required: true,
});

const emit = defineEmits<{
    (e: "apply-uniform"): void;
    (e: "apply-random"): void;
    (e: "reset"): void;
}>();

const deltaActions: DropdownAction[] = [
    { id: "uniform", label: "Ustaw +δ" },
    { id: "random", label: "Losowe ±δ" },
    { id: "reset", label: "Wyzeruj", variant: "danger" },
];

const handleDeltaAction = (id: string) => {
    if (id === "uniform") emit("apply-uniform");
    else if (id === "random") emit("apply-random");
    else if (id === "reset") emit("reset");
};
</script>

<template>
    <div class="space-y-4">
        <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div>
                <FieldLabel>Zaburzane dane</FieldLabel>
                <FormSelect
                    v-model="mode"
                    :options="[
                        { value: 'vectorB', label: 'Wektor b (Δb)' },
                        { value: 'matrixA', label: 'Macierz A (ΔA)' },
                        { value: 'both', label: 'Oba (ΔA i Δb)' },
                    ]"
                />
            </div>

            <div>
                <FieldLabel>Norma wektorowa / macierzowa</FieldLabel>
                <FormSelect
                    v-model="normType"
                    :options="[
                        { value: 'inf', label: '||·||∞ (maksimum)' },
                        { value: '1', label: '||·||₁ (kolumnowa)' },
                    ]"
                />
            </div>
        </div>

        <div>
            <FieldLabel>Amplituda zaburzenia (δ)</FieldLabel>
            <div class="flex items-center gap-2">
                <FormInput
                    type="number"
                    step="0.01"
                    aria-label="Amplituda zaburzenia δ"
                    v-model="deltaMagnitude"
                    class="w-24 text-center"
                />
                <FormDropdown
                    label="Zastosuj"
                    :actions="deltaActions"
                    @select="handleDeltaAction"
                />
            </div>
        </div>
    </div>
</template>
