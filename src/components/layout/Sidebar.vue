<script setup lang="ts">
import { ref, watchEffect } from "vue";
import SidebarGroup from "@/components/layout/sidebar/SidebarGroup.vue";
import SidebarItem from "@/components/layout/sidebar/SidebarItem.vue";
import { useMethods } from "@/composables/useMethods";

const { categories, selectedId: selectedMethodId, select } = useMethods();
const openCategories = ref<Record<string, boolean>>({});

watchEffect(() => {
    if (selectedMethodId.value && categories.value.length > 0) {
        const activeCategory = categories.value.find((cat) =>
            cat.methods.some((m) => m.id === selectedMethodId.value),
        );
        if (activeCategory && !(activeCategory.id in openCategories.value)) {
            openCategories.value[activeCategory.id] = true;
        }
    }
});

const isCategoryOpen = (id: string, index: number) =>
    openCategories.value[id] ?? index === 0;

const handleItemSelect = (isActive: boolean, methodId: string) => {
    if (!isActive) {
        return;
    }

    select(methodId);
};
</script>

<template>
    <aside class="flex min-h-0 flex-1 flex-col">
        <nav
            aria-label="Kategorie metod numerycznych"
            class="min-h-0 flex-1 overflow-y-auto"
        >
            <ul>
                <SidebarGroup
                    v-for="(category, index) in categories"
                    :key="category.id"
                    :title="category.title"
                    :disabled="category.disabled"
                    :model-value="
                        category.disabled
                            ? false
                            : isCategoryOpen(category.id, index)
                    "
                    @update:model-value="openCategories[category.id] = $event"
                >
                    <SidebarItem
                        v-for="(method, methodIndex) in category.methods"
                        :key="method.id"
                        :name="`${methodIndex + 1}. ${method.name}`"
                        :model-value="selectedMethodId === method.id"
                        @update:model-value="
                            handleItemSelect($event, method.id)
                        "
                    />
                </SidebarGroup>
            </ul>
        </nav>
    </aside>
</template>
