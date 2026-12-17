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
    <div
        v-if="movable"
        title="Przeciągnij, aby zmienić kolejność"
        aria-label="Przeciągnij, aby zmienić kolejność"
        class="text-analog-dark/40 hover:text-analog-orange flex cursor-grab items-center justify-center transition-colors duration-150 active:cursor-grabbing"
    >
        <DragHandleIcon />
    </div>
    <button
        type="button"
        title="Usuń"
        aria-label="Usuń wiersz"
        class="text-analog-dark/40 hover:text-analog-orange-dark flex items-center justify-center transition-colors duration-150"
        @click="$emit('remove')"
    >
        <CloseIcon />
    </button>
</template>
