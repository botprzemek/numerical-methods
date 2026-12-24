<script setup lang="ts">
import CloseIcon from "@/components/icons/Close.vue";
import DragHandleIcon from "@/components/icons/DragHandle.vue";

withDefaults(
    defineProps<{
        movable?: boolean;
    }>(),
    { movable: true },
);

defineEmits<{
    remove: [];
}>();
</script>

<template>
    <button
        v-if="movable"
        title="Przeciągnij, aby zmienić kolejność"
        aria-label="Przeciągnij, aby zmienić kolejność"
        class="text-analog-gray hover:text-analog-dark flex cursor-grab items-center justify-center transition-colors duration-150 active:cursor-grabbing"
    >
        <DragHandleIcon />
    </button>

    <button
        type="button"
        title="Usuń"
        aria-label="Usuń wiersz"
        class="text-analog-gray hover:text-analog-dark flex items-center justify-center transition-colors duration-150"
        @click="$emit('remove')"
    >
        <CloseIcon />
    </button>
</template>
