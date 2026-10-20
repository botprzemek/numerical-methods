<script setup lang="ts">
import type { Component } from "vue";
import SkeletonLoader from "@/components/common/Skeleton.vue";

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

        <template v-else>
            <p
                class="text-analog-gray flex h-full flex-1 flex-col items-center justify-center text-sm font-medium"
            >
                Wybierz zdefiniowaną metodę z lewego menu, aby rozpocząć.
            </p>
        </template>
    </main>
</template>
