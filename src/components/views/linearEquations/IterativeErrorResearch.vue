<script setup lang="ts">
import { computed, ref } from "vue";
import NormSelector from "@/components/form/NormSelector.vue";
import FieldLabel from "@/components/form/FormLabel.vue";
import MetricCard from "@/components/data/MetricCard.vue";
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
            <NormSelector v-model="normType" />
        </div>

        <div
            v-if="!analysis.ok"
            class="rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
        >
            {{ analysis.error }}
        </div>

        <template v-else>
            <template v-if="!analysis.data.th18Applicable">
                <div class="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <MetricCard>
                        <template #label>
                            Uwarunkowanie κ<sub>{{ normLabel }}</sub>(A)
                        </template>
                        <span class="tabular-nums">{{
                            formatNumber(analysis.data.condA, 4)
                        }}</span>
                    </MetricCard>
                    <MetricCard>
                        <template #label>
                            Rezyduum ||r<sup>(k)</sup>||<sub>{{
                                normLabel
                            }}</sub>
                        </template>
                        <span class="tabular-nums">{{
                            formatNumber(analysis.data.normR)
                        }}</span>
                    </MetricCard>
                </div>

                <MetricCard>
                    <template #label>Wzór</template>
                    <span>
                        (1 / κ<sub>{{ normLabel }}</sub>(A)) ·
                        (||r<sup>(k)</sup>|| / ||b||) ≤ ||x<sup>(k)</sup> − x||
                        / ||x|| ≤ κ<sub>{{ normLabel }}</sub>(A) ·
                        (||r<sup>(k)</sup>|| / ||b||)
                    </span>
                </MetricCard>

                <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <MetricCard>
                        <template #label>Dolne oszacowanie</template>
                        <div class="tabular-nums">
                            {{ formatNumber(analysis.data.th13RelLower) }}
                        </div>
                    </MetricCard>

                    <MetricCard>
                        <template #label>Rzeczywisty błąd względny</template>
                        <div>
                            {{ formatNumber(analysis.data.actualRelError) }}
                        </div>
                    </MetricCard>

                    <MetricCard>
                        <template #label>Górne oszacowanie błędu</template>
                        <div class="tabular-nums">
                            {{ formatNumber(analysis.data.th13RelUpper) }}
                        </div>
                    </MetricCard>
                </div>
            </template>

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
                        <template #label> Górne oszacowanie błędu </template>
                        <span :class="['tabular-nums']">
                            {{
                                analysis.data.th18Applicable
                                    ? formatNumber(analysis.data.th18AbsUpper)
                                    : "Nie dotyczy"
                            }}
                        </span>
                    </MetricCard>
                </div>

                <div
                    v-if="analysis.data.th18Note"
                    class="text-xs font-semibold text-amber-800"
                >
                    {{ analysis.data.th18Note }}
                </div>
            </template>
        </template>
    </div>
</template>
