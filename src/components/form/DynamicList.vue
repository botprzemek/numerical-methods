<script setup lang="ts" generic="T extends { id: number }">
import DynamicListRow from "@/components/form/DynamicListRow.vue";
import FormButton from "@/components/form/FormButton.vue";
import { useDragReorder } from "@/composables/useDragReorder";

const props = withDefaults(
    defineProps<{
        items: T[];
        addLabel?: string;
        minItems?: number;
    }>(),
    {
        addLabel: "Dodaj element",
        minItems: 1,
    },
);

const emit = defineEmits<{
    add: [];
    remove: [index: number];
    reorder: [fromIndex: number, toIndex: number];
}>();

const {
    draggedIndex,
    dragOverIndex,
    onDragStart,
    onDragOver,
    onDragLeave,
    onDrop,
    onDragEnd,
} = useDragReorder((from, to) => emit("reorder", from, to));
</script>

<template>
    <TransitionGroup name="list" tag="div" class="relative z-0 space-y-2">
        <DynamicListRow
            v-for="(item, index) in props.items"
            :key="item.id"
            :index="index"
            :movable="props.items.length > 1"
            :dragging="draggedIndex === index"
            :drag-over="dragOverIndex === index"
            @dragstart="onDragStart(index, $event)"
            @dragover="onDragOver(index, $event)"
            @dragleave="onDragLeave(index)"
            @drop="onDrop(index, $event)"
            @dragend="onDragEnd"
            @remove="
                props.items.length > props.minItems && emit('remove', index)
            "
        >
            <slot :item="item" :index="index" />
        </DynamicListRow>

        <FormButton key="add-list-item-btn" @click="emit('add')">
            {{ props.addLabel }}
        </FormButton>
    </TransitionGroup>
</template>
