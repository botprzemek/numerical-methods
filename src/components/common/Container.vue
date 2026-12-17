<script setup lang="ts">
import { ref, watch } from "vue";
import { useMethods } from "@/composables/useMethods";

const { activeComponent, selectedId: viewKey } = useMethods();

const isPending = ref(false);
const isAnimating = ref(false);
const shouldAnimateView = ref(false);

watch(viewKey, () => {
    shouldAnimateView.value = true;
});
</script>

<template>
    <main
        aria-label="Treść główna"
        class="no-scrollbar flex w-full overflow-y-auto"
    >
        <Suspense
            v-if="activeComponent"
            @pending="isPending = true"
            @resolve="isPending = false"
        >
            <template #default>
                <div
                    :key="viewKey ?? undefined"
                    :class="[
                        'no-scrollbar flex w-full',
                        shouldAnimateView ? 'view-enter' : '',
                        isPending || isAnimating ? 'overflow-hidden' : '',
                    ]"
                    @animationstart.self="isAnimating = true"
                    @animationend.self="isAnimating = false"
                >
                    <component :is="activeComponent" />
                </div>
            </template>

            <template #fallback>
                <div
                    role="status"
                    aria-label="Ładowanie widoku"
                    class="flex w-full flex-1 flex-col space-y-4"
                >
                    <div
                        class="bg-analog-paper border-analog-gray-light h-72 animate-pulse rounded-xl border p-4"
                    />
                    <div
                        class="bg-analog-paper border-analog-gray-light flex-1 animate-pulse rounded-xl border p-4"
                    />
                </div>
            </template>
        </Suspense>

        <p
            v-else
            class="text-analog-gray flex h-full flex-1 flex-col items-center justify-center text-sm font-medium"
        >
            Wybierz zdefiniowaną metodę z lewego menu, aby rozpocząć.
        </p>
    </main>
</template>
