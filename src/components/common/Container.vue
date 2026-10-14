<script setup lang="ts">
import type { Component } from "vue";
import SkeletonLoader from "@/components/common/Skeleton.vue";
import { useMethods } from "@/composables/useMethods";

const { selectedMethodId } = useMethods();
console.log(selectedMethodId);

defineProps<{
    activeComponent: Component | null;
}>();
</script>

<template>
    <main
        class="border-analog-gray-light bg-analog-bg flex w-full flex-1 overflow-y-auto rounded-xl border"
    >
        <Suspense v-if="activeComponent">
            <template #default>
                <component :is="activeComponent" />
            </template>
            <template #fallback>
                <SkeletonLoader type="card" />
            </template>
        </Suspense>

        <div
            v-else
            class="flex h-full flex-1 flex-col items-center justify-center overflow-hidden rounded-xl p-8"
        >
            <p class="text-analog-gray text-sm">
                Wybierz zdefiniowaną metodę z lewego menu, aby rozpocząć.
            </p>
        </div>
    </main>
</template>
