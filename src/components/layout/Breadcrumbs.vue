<script setup lang="ts">
import { computed } from "vue";
import { useMethods } from "@/composables/useMethods";

const { categories, activeCategory, current } = useMethods();

const currentLabel = computed(() => {
    if (!current.value) {
        return "";
    }

    const cat = categories.value.find(
        (c) => c.id === current.value?.categoryId,
    );
    const idx = cat?.methods.findIndex((m) => m.id === current.value?.id) ?? -1;

    return idx >= 0 ? `${idx + 1}. ${current.value.name}` : current.value.name;
});
</script>

<template>
    <nav aria-label="Ścieżka nawigacji" class="flex items-center">
        <ol class="flex items-center gap-2 text-sm font-normal">
            <li class="text-analog-gray">{{ activeCategory }}</li>

            <li
                v-if="current?.name"
                aria-hidden="true"
                class="text-analog-gray"
            >
                /
            </li>

            <li
                v-if="current?.name"
                aria-current="page"
                class="text-analog-dark"
            >
                {{ currentLabel }}
            </li>
        </ol>
    </nav>
</template>
