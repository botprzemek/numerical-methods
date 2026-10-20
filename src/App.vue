<script setup lang="ts">
import Breadcrumbs from "@/components/common/Breadcrumbs.vue";
import Container from "@/components/common/Container.vue";
import Header from "@/components/common/Header.vue";
import Sidebar from "@/components/common/Sidebar.vue";
import { useMethods } from "@/composables/useMethods";

const {
    categories,
    selectedId,
    select,
    current,
    activeComponent,
    activeCategory,
} = useMethods();
</script>

<template>
    <Header />
    <Breadcrumbs
        :category-title="activeCategory"
        :method-name="current?.name"
    />
    <Sidebar
        :categories="categories"
        :selected-method-id="selectedId"
        @select-method="select"
    />
    <Container :active-component="activeComponent" />
</template>
