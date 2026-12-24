<script setup lang="ts">
import RowControls from "@/components/form/RowControls.vue";

withDefaults(
    defineProps<{
        index: number;
        movable?: boolean;
        dragging?: boolean;
        dragOver?: boolean;
    }>(),
    {
        movable: true,
        dragging: false,
        dragOver: false,
    },
);

defineEmits<{
    remove: [];
    dragstart: [event: DragEvent];
    dragover: [event: DragEvent];
    dragleave: [];
    drop: [event: DragEvent];
    dragend: [];
}>();
</script>

<template>
    <div
        class="list-item-row"
        :draggable="movable"
        :class="[
            dragging ? 'opacity-40' : '',
            dragOver ? 'ring-analog-orange/50 rounded-lg ring-2' : '',
        ]"
        @dragstart="$emit('dragstart', $event)"
        @dragover.prevent="$emit('dragover', $event)"
        @dragleave="$emit('dragleave')"
        @drop.prevent="$emit('drop', $event)"
        @dragend="$emit('dragend')"
    >
        <div class="flex min-h-0 items-center gap-2 overflow-hidden">
            <slot />

            <RowControls :movable="movable" @remove="$emit('remove')" />
        </div>
    </div>
</template>
