<script setup lang="ts">
import { ref, watchEffect } from "vue";
import SidebarGroup from "@/components/common/SidebarGroup.vue";
import SidebarItem from "@/components/common/SidebarItem.vue";
import type { MethodCategory } from "@/types";

const props = defineProps<{
    categories: MethodCategory[];
    selectedMethodId: string | null;
}>();

const emit = defineEmits<{
    (e: "select-method", id: string): void;
    (e: "resize", width: number): void;
    (e: "reset-width"): void;
}>();

const isResizing = ref(false);

const startResize = (event: PointerEvent) => {
    event.preventDefault();
    isResizing.value = true;
    const startX = event.clientX;
    const navEl = (event.currentTarget as HTMLElement).parentElement;
    const startWidth = navEl ? navEl.getBoundingClientRect().width : 320;

    const onPointerMove = (moveEvent: PointerEvent) => {
        const delta = moveEvent.clientX - startX;
        emit("resize", startWidth + delta);
    };

    const onPointerUp = () => {
        isResizing.value = false;
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerup", onPointerUp);
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
};

const openCategories = ref<Record<string, boolean>>({});

watchEffect(() => {
    if (props.selectedMethodId && props.categories.length > 0) {
        const activeCategory = props.categories.find((cat) =>
            cat.methods.some((m) => m.id === props.selectedMethodId),
        );
        if (activeCategory && !(activeCategory.id in openCategories.value)) {
            openCategories.value[activeCategory.id] = true;
        }
    }
});

const isCategoryOpen = (id: string, index: number) =>
    openCategories.value[id] ?? index === 0;

const handleItemSelect = (isActive: boolean, methodId: string) => {
    if (isActive) {
        emit("select-method", methodId);
    }
};
</script>

<template>
    <div class="relative flex min-h-0 flex-1 flex-col">
        <nav class="flex-1 flex-col space-y-3 overflow-y-auto">
            <SidebarGroup
                v-for="(category, index) in categories"
                :key="category.id"
                :title="category.title"
                :model-value="isCategoryOpen(category.id, index)"
                @update:model-value="openCategories[category.id] = $event"
            >
                <SidebarItem
                    v-for="method in category.methods"
                    :key="method.id"
                    :name="method.name"
                    :model-value="selectedMethodId === method.id"
                    @update:model-value="handleItemSelect($event, method.id)"
                />
            </SidebarGroup>
        </nav>

        <div
            title="Przeciągnij, aby zmienić szerokość (kliknij dwukrotnie, aby zresetować)"
            :class="[
                'group absolute top-0 -right-4 bottom-0 z-10 flex w-4 cursor-col-resize items-center justify-center',
            ]"
            @pointerdown="startResize"
            @dblclick="$emit('reset-width')"
        >
            <div
                :class="[
                    'group-hover:bg-analog-bg h-full w-0.5 rounded-full transition-colors duration-150',
                ]"
            />
        </div>
    </div>
</template>
