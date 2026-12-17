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
    <div
        :aria-busy="loading || undefined"
        class="no-scrollbar flex w-full flex-1 flex-col space-y-4 overflow-y-auto transition-[width,height] duration-200 ease-out"
    >
        <Card :title="inputTitle || 'Dane wejściowe'">
            <slot name="input" />
        </Card>

        <Card :title="solutionTitle || 'Dane wyjściowe'">
            <template v-if="$slots['solution-metrics']" #header-actions>
                <slot name="solution-metrics" />
            </template>
            <ErrorCard v-if="error" :message="error" />
            <div
                v-else
                :aria-hidden="loading || undefined"
                :class="[
                    'solution-content space-y-4',
                    loading
                        ? 'is-skeleton pointer-events-none select-none'
                        : '',
                ]"
            >
                <slot name="solution" />
            </div>
        </Card>

        <Card
            v-if="$slots.research"
            :title="researchTitle || 'Analiza zaburzeń'"
        >
            <slot name="research" />
        </Card>
    </div>
</template>
