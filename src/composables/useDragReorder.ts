import { ref, type Ref } from "vue";

export function useDragReorder<T>(
    itemsOrOnReorder: Ref<T[]> | ((from: number, to: number) => void),
) {
    const draggedIndex = ref<number | null>(null);
    const dragOverIndex = ref<number | null>(null);

    const onDragStart = (index: number, event: DragEvent) => {
        draggedIndex.value = index;
        if (!event.dataTransfer) {
            return;
        }

        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", String(index));
    };

    const onDragOver = (index: number, event: DragEvent) => {
        event.preventDefault();
        if (event.dataTransfer) {
            event.dataTransfer.dropEffect = "move";
        }

        if (draggedIndex.value === null || draggedIndex.value === index) {
            return;
        }

        dragOverIndex.value = index;
    };

    const onDragLeave = (index: number) => {
        if (dragOverIndex.value !== index) {
            return;
        }

        dragOverIndex.value = null;
    };

    const onDrop = (index: number, event: DragEvent) => {
        event.preventDefault();
        const from = draggedIndex.value;
        if (from === null || from === index) {
            draggedIndex.value = null;
            dragOverIndex.value = null;

            return;
        }

        if (typeof itemsOrOnReorder === "function") {
            itemsOrOnReorder(from, index);
            draggedIndex.value = null;
            dragOverIndex.value = null;
            return;
        }

        const updated = [...itemsOrOnReorder.value];
        const [moved] = updated.splice(from, 1);
        if (moved !== undefined) {
            updated.splice(index, 0, moved);
            itemsOrOnReorder.value = updated;
        }
    };

    const onDragEnd = () => {
        draggedIndex.value = null;
        dragOverIndex.value = null;
    };

    return {
        draggedIndex,
        dragOverIndex,
        onDragStart,
        onDragOver,
        onDragLeave,
        onDrop,
        onDragEnd,
    };
}
