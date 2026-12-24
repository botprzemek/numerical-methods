import { ref, type Ref } from "vue";

export function useDynamicList<T>(
    initialItems: T[],
    createItem: (items: T[]) => T,
    options?: {
        minLength?: number;
        onChange?: () => void;
    },
): {
    items: Ref<T[]>;
    add: () => void;
    remove: (index: number) => void;
    move: (index: number, direction: "up" | "down") => void;
} {
    const items = ref<T[]>(initialItems) as Ref<T[]>;
    const minLength = options?.minLength ?? 0;

    const add = () => {
        items.value.push(createItem(items.value));
        options?.onChange?.();
    };

    const remove = (index: number) => {
        if (items.value.length <= minLength) {
            return;
        }

        items.value.splice(index, 1);
        options?.onChange?.();
    };

    const move = (index: number, direction: "up" | "down") => {
        const target = direction === "up" ? index - 1 : index + 1;
        const current = items.value[index];
        const other = items.value[target];
        if (!current || !other) {
            return;
        }

        items.value[index] = other;
        items.value[target] = current;
        options?.onChange?.();
    };

    return {
        items,
        add,
        remove,
        move,
    };
}
