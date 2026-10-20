<script setup lang="ts">
import Card from "@/components/common/Card.vue";

defineProps<{
    inputTitle?: string;
    solutionTitle?: string;
}>();
</script>

<template>
    <section class="flex w-full flex-1 flex-col space-y-4 overflow-y-auto p-4">
        <Card :title="inputTitle || 'Dane wejściowe'">
            <slot name="input" />
        </Card>

        <Card :title="solutionTitle || 'Rozwiązanie'">
            <slot name="solution" />
        </Card>
    </section>
</template>
