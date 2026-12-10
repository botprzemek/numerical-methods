<script setup lang="ts">
import Card from "@/components/common/Card.vue";
import ErrorCard from "@/components/common/ErrorCard.vue";

defineProps<{
    inputTitle?: string;
    solutionTitle?: string;
    researchTitle?: string;
    loading?: boolean;
    error?: string | null;
}>();
</script>

<template>
    <section
        :class="[
            'no-scrollbar flex w-full flex-1 flex-col space-y-4 p-4 transition-[width,height] duration-200 ease-out',
            loading ? 'overflow-hidden' : 'overflow-y-auto',
        ]"
    >
        <Card :title="inputTitle || 'Dane wejściowe'">
            <slot name="input" />
        </Card>

        <Card :title="solutionTitle || 'Rozwiązanie'">
            <ErrorCard v-if="error" :message="error" />
            <slot v-else name="solution" />
        </Card>

        <Card
            v-if="$slots.research"
            :title="researchTitle || 'Analiza zaburzeń'"
        >
            <slot name="research" />
        </Card>
    </section>
</template>
