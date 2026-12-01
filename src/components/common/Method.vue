<script setup lang="ts">
import Card from "@/components/common/Card.vue";

defineProps<{
    inputTitle?: string;
    solutionTitle?: string;
    researchTitle?: string;
    loading?: boolean;
}>();
</script>

<template>
    <section
        :class="[
            'flex w-full flex-1 flex-col space-y-4 p-4',
            loading ? 'overflow-hidden' : 'overflow-y-auto',
        ]"
    >
        <Card :title="inputTitle || 'Dane wejściowe'">
            <slot name="input" />
        </Card>

        <Card :title="solutionTitle || 'Rozwiązanie'">
            <slot name="solution" />
        </Card>

        <Card
            v-if="$slots.research"
            :title="researchTitle || 'Analiza zaburzeń'"
        >
            <slot name="research" />
        </Card>
    </section>
</template>
