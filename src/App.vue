<script setup lang="ts">
import { computed } from "vue";
import Breadcrumbs from "@/components/common/Breadcrumbs.vue";
import Container from "@/components/common/Container.vue";
import Header from "@/components/common/Header.vue";
import Sidebar from "@/components/common/Sidebar.vue";
import { useMethods } from "@/composables/useMethods";

const {
    categories,
    selectedMethodId,
    selectMethod,
    currentMethod,
    activeComponent,
} = useMethods();

const activeCategoryTitle = computed(() => {
    if (!selectedMethodId.value) return "Wybierz kategorię";

    const activeCategory = categories.value.find((cat: any) =>
        cat.methods.some((m: any) => m.id === selectedMethodId.value),
    );

    return activeCategory ? activeCategory.title : "Metody Numeryczne";
});
</script>

<template>
    <div class="app">
        <Header />
        <Breadcrumbs
            :category-title="activeCategoryTitle"
            :method-name="currentMethod?.name"
        />
        <Sidebar
            :categories="categories"
            :selected-method-id="selectedMethodId"
            @select-method="selectMethod"
        />
        <Container :active-component="activeComponent" />
    </div>
</template>
