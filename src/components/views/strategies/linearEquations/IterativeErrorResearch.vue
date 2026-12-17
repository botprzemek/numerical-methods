<script setup lang="ts">
import { computed, ref } from "vue";
import FieldLabel from "@/components/common/FieldLabel.vue";
import MetricCard from "@/components/common/MetricCard.vue";
import { formatNumber } from "@/core/FormatUtils";
import {
    analyzeIterativeErrorBounds,
    type IterativeErrorBoundsResult,
    type IterativeMethodType,
    type MatrixNormType,
} from "@/core/PerturbationAnalysis";

const props = defineProps<{
    matrixA: number[][];
    vectorB: number[];
    xApprox: number[];
    xPrev?: number[];
    method: IterativeMethodType;
    omega?: number;
}>();

const normType = ref<MatrixNormType>("inf");

const normLabel = computed(() => (normType.value === "inf" ? "∞" : "1"));

const methodMatrixDesc = computed(() => {
    if (props.method === "jacobi") {
        return {
            name: "Metoda Jacobiego",
            qFormula: "Q = D",
            gFormula: "G = −D⁻¹(L + U)",
        };
    }
    if (props.method === "gauss-seidel") {
        return {
            name: "Metoda Gaussa-Seidla",
            qFormula: "Q = D + L",
            gFormula: "G = −(D + L)⁻¹U",
        };
    }
    return {
        name: "Metoda nadrelaksacji (SOR)",
        qFormula: "Q = (1/ω)(D + ωL)",
        gFormula: "G = (D + ωL)⁻¹(−ωU + (1 − ω)D)",
    };
});

const analysis = computed<
    | { ok: true; data: IterativeErrorBoundsResult }
    | { ok: false; error: string }
>(() => {
    const res = analyzeIterativeErrorBounds({
        A: props.matrixA,
        b: props.vectorB,
        xApprox: props.xApprox,
        xPrev: props.xPrev,
        method: props.method,
        omega: props.omega,
        normType: normType.value,
    });

    if ("error" in res) {
        return { ok: false, error: res.error };
    }
    return { ok: true, data: res };
});
</script>

<template>
    <div class="space-y-5">
        <div>
            <FieldLabel>Norma wektorowa / macierzowa</FieldLabel>
            <div
                role="tablist"
                aria-label="Norma wektorowa / macierzowa"
                class="border-analog-gray-light bg-analog-paper-light flex w-full gap-1 rounded-lg border p-1"
            >
                <button
                    v-for="opt in [
                        { value: 'inf' as const, label: '||·||∞ (maksimum)' },
                        { value: '1' as const, label: '||·||₁ (kolumnowa)' },
                    ]"
                    :key="opt.value"
                    type="button"
                    role="tab"
                    :aria-selected="normType === opt.value"
                    @click="normType = opt.value"
                    :class="[
                        'flex-1 rounded-md py-1.5 text-xs transition-colors',
                        normType === opt.value
                            ? 'bg-analog-orange text-white'
                            : 'text-analog-gray hover:text-analog-dark',
                    ]"
                >
                    {{ opt.label }}
                </button>
            </div>
        </div>

        <div
            v-if="!analysis.ok"
            class="rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
        >
            {{ analysis.error }}
        </div>

        <template v-else>
            <!-- Twierdzenie 13 (gdy ||G|| >= 1) -->
            <template v-if="!analysis.data.tw18Applicable">
                <div class="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div
                        class="border-analog-gray-light bg-analog-paper-light space-y-1 rounded-lg border p-3.5"
                    >
                        <div class="text-analog-dark text-xs font-bold">
                            Twierdzenie 13 — oszacowanie niezależne od metody
                        </div>
                        <div class="text-analog-gray text-xs tabular-nums">
                            Uwarunkowanie: κ<sub>{{ normLabel }}</sub>(A) =
                            {{ formatNumber(analysis.data.condA, 4) }},
                            Rezyduum: ||r<sup>(k)</sup>||<sub>{{
                                normLabel
                            }}</sub>
                            = {{ formatNumber(analysis.data.normR) }}
                        </div>
                    </div>

                    <div
                        class="border-analog-gray-light bg-analog-paper-light flex items-center rounded-lg border p-3.5 text-xs"
                    >
                        <div>
                            <span class="text-analog-gray mr-1.5">Wzór:</span>
                            <span class="text-analog-dark">
                                (1 / κ<sub>{{ normLabel }}</sub>(A)) ·
                                (||r<sup>(k)</sup>|| / ||b||) ≤ ||x<sup
                                    >(k)</sup
                                >
                                − x|| / ||x|| ≤ κ<sub>{{ normLabel }}</sub>(A) ·
                                (||r<sup>(k)</sup>|| / ||b||)
                            </span>
                        </div>
                    </div>
                </div>

                <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div
                        class="border-analog-gray-light bg-analog-paper rounded-lg border p-3"
                    >
                        <span class="text-analog-gray block text-xs">
                            Dolne oszacowanie (Tw. 13)
                        </span>
                        <span class="text-analog-dark text-sm font-bold">
                            {{ formatNumber(analysis.data.tw13RelLower) }}
                        </span>
                        <span class="text-analog-gray block text-[11px]">
                            ||r|| / ||A|| =
                            {{ formatNumber(analysis.data.tw13AbsLower) }}
                        </span>
                    </div>

                    <div
                        class="border-analog-gray-light bg-analog-paper rounded-lg border p-3"
                    >
                        <span class="text-analog-gray block text-xs">
                            Rzeczywisty błąd względny
                        </span>
                        <span class="text-analog-orange-dark text-sm font-bold">
                            {{ formatNumber(analysis.data.actualRelError) }}
                        </span>
                        <span class="text-analog-gray block text-[11px]">
                            ||x<sup>(k)</sup> − x|| =
                            {{ formatNumber(analysis.data.actualAbsError) }}
                        </span>
                    </div>

                    <div
                        class="border-analog-gray-light bg-analog-paper rounded-lg border p-3"
                    >
                        <span class="text-analog-gray block text-xs">
                            Górne oszacowanie (Tw. 13)
                        </span>
                        <span class="text-analog-dark text-sm font-bold">
                            {{ formatNumber(analysis.data.tw13RelUpper) }}
                        </span>
                        <span class="text-analog-gray block text-[11px]">
                            ||A⁻¹|| · ||r|| =
                            {{ formatNumber(analysis.data.tw13AbsUpper) }}
                        </span>
                    </div>
                </div>
            </template>

            <!-- Twierdzenie 18 (gdy ||G|| < 1) -->
            <template v-else>
                <div class="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <MetricCard>
                        <template #label>Macierz podziału</template>
                        <span class="tabular-nums">{{
                            methodMatrixDesc.qFormula
                        }}</span>
                    </MetricCard>
                    <MetricCard>
                        <template #label>Macierz iteracji</template>
                        <span class="tabular-nums">{{
                            methodMatrixDesc.gFormula
                        }}</span>
                    </MetricCard>
                </div>

                <MetricCard>
                    <template #label>Wzór</template>
                    <span>
                        ||x<sup>(k)</sup> − x||<sub>{{ normLabel }}</sub> ≤
                        (||G||<sub>{{ normLabel }}</sub> / (1 − ||G||<sub>{{
                            normLabel
                        }}</sub
                        >)) · ||x<sup>(k)</sup> − x<sup>(k−1)</sup>||<sub>{{
                            normLabel
                        }}</sub>
                    </span>
                </MetricCard>

                <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <MetricCard>
                        <template #label>
                            Norma macierzy iteracji ||G||<sub>{{
                                normLabel
                            }}</sub>
                        </template>
                        <span class="tabular-nums">
                            {{ formatNumber(analysis.data.normG, 4) }}
                        </span>
                    </MetricCard>

                    <MetricCard>
                        <template #label>
                            Różnica kroku ||x<sup>(k)</sup> −
                            x<sup>(k−1)</sup>||<sub>{{ normLabel }}</sub>
                        </template>
                        <span class="tabular-nums">
                            {{ formatNumber(analysis.data.stepDiff) }}
                        </span>
                    </MetricCard>

                    <MetricCard>
                        <template #label>
                            Górne oszacowanie błędu (Tw. 18)
                        </template>
                        <span
                            :class="[
                                'tabular-nums',
                                analysis.data.tw18Applicable
                                    ? 'text-emerald-700'
                                    : 'text-amber-700',
                            ]"
                        >
                            {{
                                analysis.data.tw18Applicable
                                    ? formatNumber(analysis.data.tw18AbsUpper)
                                    : "Nie dotyczy"
                            }}
                        </span>
                    </MetricCard>
                </div>

                <div
                    v-if="analysis.data.tw18Note"
                    class="text-xs font-semibold text-amber-800"
                >
                    {{ analysis.data.tw18Note }}
                </div>
            </template>
        </template>
    </div>
</template>
