<script setup lang="ts">
defineProps<{
    category: string;
    method?: string;
}>();
</script>

<template>
    <nav class="flex flex-1 items-center">
        <h2 class="text-analog-gray flex gap-2 text-sm font-normal">
            <span>{{ category }}</span>
            <span v-if="method">/</span>
            <span v-if="method" class="text-analog-dark">
                {{ method }}
            </span>
        </h2>
    </nav>
</template>
