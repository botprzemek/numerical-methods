<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useMethods } from "@/composables/useMethods";

const { currentMethod } = useMethods();

const matrixA = ref("2, 1, -1\n-3, -1, 2\n-2, 1, 2");
const vectorB = ref("8, -11, -3");
const result = ref<any>(null);

const calculate = () => {
    if (currentMethod.value?.strategy) {
        result.value = currentMethod.value.strategy.execute({
            matrixA: matrixA.value,
            vectorB: vectorB.value,
        });
    }
};

onMounted(() => {
    calculate();
});
</script>

<template>
    <div class="bg-analog-bg w-full flex-1 overflow-y-auto p-4">
        <div class="flex w-full flex-col space-y-4">
            <!-- FORMULARZ WEJŚCIOWY -->
            <div
                class="border-analog-dark/20 bg-analog-paper rounded-xl border p-4"
            >
                <h3
                    class="text-analog-dark mb-4 text-sm font-bold tracking-wider uppercase"
                >
                    Dane wejściowe
                </h3>

                <div class="space-y-4">
                    <div>
                        <label
                            class="text-analog-dark/80 mb-2 block text-xs font-semibold uppercase"
                        >
                            Macierz A (wiersze odzielone nową linią, kolumny
                            przecinkami)
                        </label>
                        <textarea
                            v-model="matrixA"
                            rows="4"
                            class="border-analog-dark/30 bg-analog-paper-light text-analog-dark focus:border-analog-orange w-full rounded-lg border p-3 font-mono text-sm focus:outline-none"
                        ></textarea>
                    </div>

                    <div>
                        <label
                            class="text-analog-dark/80 mb-2 block text-xs font-semibold uppercase"
                        >
                            Wektor wyrazów wolnych b (rozdzielany przecinkami)
                        </label>
                        <input
                            type="text"
                            v-model="vectorB"
                            class="border-analog-dark/30 bg-analog-paper-light text-analog-dark focus:border-analog-orange w-full rounded-lg border px-4 py-2.5 font-mono text-sm focus:outline-none"
                        />
                    </div>

                    <button
                        @click="calculate"
                        class="bg-analog-orange text-analog-paper hover:bg-analog-orange-dark w-full rounded-lg py-3 text-xs font-bold uppercase transition"
                    >
                        Oblicz układ równań
                    </button>
                </div>
            </div>

            <!-- WYNIKI -->
            <div
                v-if="result"
                class="border-analog-dark/20 bg-analog-paper space-y-4 rounded-xl border p-4"
            >
                <h3
                    class="text-analog-dark text-sm font-bold tracking-wider uppercase"
                >
                    Rozwiązanie
                </h3>

                <!-- BŁĄD LUB WEKTOR X -->
                <div
                    v-if="typeof result.value === 'string'"
                    class="text-sm font-medium text-rose-600"
                >
                    {{ result.value }}
                </div>

                <div v-else class="space-y-4">
                    <div
                        class="border-analog-dark/20 bg-analog-paper-light rounded-lg border p-4"
                    >
                        <span
                            class="text-analog-dark/60 mb-2 block text-xs font-semibold uppercase"
                            >Wektor rozwiązań (x)</span
                        >
                        <div
                            class="text-analog-dark flex gap-4 font-mono text-lg font-bold"
                        >
                            <span
                                v-for="(val, idx) in result.value"
                                :key="idx"
                                class="bg-analog-olive/20 rounded px-3 py-1"
                            >
                                x<sub>{{ idx + 1 }}</sub> = {{ val }}
                            </span>
                        </div>
                    </div>

                    <!-- KROKI ELIMINACJI -->
                    <div
                        v-if="result.iterations && result.iterations.length"
                        class="space-y-3"
                    >
                        <h4
                            class="text-analog-dark text-xs font-bold uppercase"
                        >
                            Kroki eliminacji w przód:
                        </h4>
                        <div
                            v-for="step in result.iterations"
                            :key="step.step"
                            class="border-analog-dark/15 bg-analog-paper-light/60 space-y-2 rounded-lg p-3 text-xs"
                        >
                            <span class="text-analog-orange font-bold">{{
                                step.desc
                            }}</span>
                            <div class="flex gap-4 font-mono">
                                <div>
                                    <span
                                        class="text-analog-dark/60 block text-[10px]"
                                        >Macierz A:</span
                                    >
                                    <div
                                        v-for="(row, rIdx) in step.matrixState"
                                        :key="rIdx"
                                    >
                                        [
                                        {{
                                            row
                                                .map((v: number) =>
                                                    v.toFixed(2),
                                                )
                                                .join(", ")
                                        }}
                                        ]
                                    </div>
                                </div>
                                <div>
                                    <span
                                        class="text-analog-dark/60 block text-[10px]"
                                        >Wektor b:</span
                                    >
                                    <div>
                                        [
                                        {{
                                            step.vectorState
                                                .map((v: number) =>
                                                    v.toFixed(2),
                                                )
                                                .join(", ")
                                        }}
                                        ]
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>
