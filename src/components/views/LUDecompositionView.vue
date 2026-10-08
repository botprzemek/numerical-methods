<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useMethods } from "@/composables/useMethods";

const { currentMethod } = useMethods();

const matrixA = ref("2, -1, 1\n3, 3, 9\n3, 3, 5");
const vectorB = ref("1, 0, 4");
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
                            Macierz A (n x n)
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
                            Wektor wyrazów wolnych b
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
                        Wykonaj rozkład LU i rozwiąż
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
                    Wyniki Rozkładu
                </h3>

                <div
                    v-if="typeof result.value === 'string'"
                    class="text-sm font-medium text-rose-600"
                >
                    {{ result.value }}
                </div>

                <div
                    v-else-if="result.iterations && result.iterations[0]"
                    class="space-y-4"
                >
                    <!-- PREZENTACJA L ORAZ U -->
                    <div class="grid grid-cols-2 gap-4">
                        <div
                            class="border-analog-dark/20 bg-analog-paper-light rounded-lg p-4"
                        >
                            <span
                                class="text-analog-dark mb-2 block text-xs font-bold uppercase"
                                >Macierz Dolna (L)</span
                            >
                            <div
                                v-for="(row, i) in result.iterations[0].L"
                                :key="i"
                                class="text-analog-dark font-mono text-sm"
                            >
                                [ {{ row.join(", ") }} ]
                            </div>
                        </div>

                        <div
                            class="border-analog-dark/20 bg-analog-paper-light rounded-lg p-4"
                        >
                            <span
                                class="text-analog-dark mb-2 block text-xs font-bold uppercase"
                                >Macierz Górna (U)</span
                            >
                            <div
                                v-for="(row, i) in result.iterations[0].U"
                                :key="i"
                                class="text-analog-dark font-mono text-sm"
                            >
                                [ {{ row.join(", ") }} ]
                            </div>
                        </div>
                    </div>

                    <!-- WEKTOR POŚREDNI Y I KOŃCOWY X -->
                    <div class="grid grid-cols-2 gap-4">
                        <div
                            class="border-analog-dark/20 bg-analog-paper-light rounded-lg p-4"
                        >
                            <span
                                class="text-analog-dark/60 mb-1 block text-xs font-semibold uppercase"
                                >Wektor pomocniczy y (Ly = b)</span
                            >
                            <div
                                class="text-analog-dark font-mono text-base font-bold"
                            >
                                [ {{ result.iterations[0].y.join(", ") }} ]
                            </div>
                        </div>

                        <div
                            class="border-analog-dark/20 bg-analog-paper-light rounded-lg p-4"
                        >
                            <span
                                class="text-analog-orange-dark mb-1 block text-xs font-semibold uppercase"
                                >Rozwiązanie x (Ux = y)</span
                            >
                            <div
                                class="text-analog-orange-dark font-mono text-base font-bold"
                            >
                                [ {{ result.value.join(", ") }} ]
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>
