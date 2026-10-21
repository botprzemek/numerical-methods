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
}>();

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
</template>
