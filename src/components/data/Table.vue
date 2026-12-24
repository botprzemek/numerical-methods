<script setup lang="ts">
import TableHeader from "@/components/data/table/TableHeader.vue";

defineProps<{
    headers?: string[];
}>();
</script>

<template>
    <div
        class="border-analog-gray-light bg-analog-paper-light overflow-x-auto rounded-lg border"
    >
        <table class="min-w-full text-left text-xs whitespace-nowrap">
            <thead
                v-if="headers?.length || $slots.header"
                class="border-analog-gray-light bg-analog-bg border-b"
            >
                <tr>
                    <template v-if="headers?.length">
                        <TableHeader v-for="h in headers" :key="h">
                            {{ h }}
                        </TableHeader>
                    </template>
                    <slot v-else name="header" />
                </tr>
            </thead>

            <tbody class="divide-analog-gray-light divide-y tabular-nums">
                <slot />
            </tbody>
        </table>
    </div>
</template>
