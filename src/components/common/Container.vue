<script setup lang="ts">
import { ref, type Component } from "vue";
import SkeletonLoader from "@/components/common/Skeleton.vue";

defineProps<{
    activeComponent: Component | null;
    viewKey?: string | null;
}>();

const isPending = ref(false);
const isAnimating = ref(false);
</script>

<template>
    <main
        :class="[
            'border-analog-gray-light bg-analog-bg no-scrollbar flex w-full flex-1 rounded-xl border',
            isPending || isAnimating ? 'overflow-hidden' : 'overflow-y-auto',
        ]"
    >
        <Suspense
            v-if="activeComponent"
            @pending="isPending = true"
            @resolve="isPending = false"
        >
            <template #default>
                <div
                    :key="viewKey ?? undefined"
                    class="view-enter no-scrollbar flex w-full"
                    @animationstart.self="isAnimating = true"
                    @animationend.self="isAnimating = false"
                >
                    <component :is="activeComponent" />
                </div>
            </template>

            <template #fallback>
                <SkeletonLoader type="card" />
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
