<script setup lang="ts">
defineProps<{
    categoryTitle: string;
    methodName?: string;
}>();
</script>

<template>
    <nav class="flex flex-1 items-center">
        <h2 class="text-analog-gray flex gap-2 text-sm font-normal">
            <span>{{ categoryTitle }}</span>
            <span v-if="methodName">/</span>
            <span v-if="methodName" class="text-analog-dark">
                {{ methodName }}
            </span>
        </h2>
    </nav>
</template>
