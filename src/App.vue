<script setup lang="ts">
import Breadcrumbs from "@/components/common/Breadcrumbs.vue";
import Container from "@/components/common/Container.vue";
import Header from "@/components/common/Header.vue";
import Sidebar from "@/components/common/Sidebar.vue";
import { useMethods } from "@/composables/useMethods";
import { useSidebar } from "@/composables/useSidebar";

const {
    categories,
    selectedId,
    select,
    current,
    activeComponent,
    activeCategory,
} = useMethods();

const { isSidebarCollapsed, handleResize, resetSidebarWidth, toggleSidebar } =
    useSidebar();
</script>

<template>
    <Transition name="slide-left">
        <Header
            v-show="!isSidebarCollapsed"
            class="overflow-hidden"
            @toggle-sidebar="toggleSidebar"
        />
    </Transition>
    <Breadcrumbs
        class="col-start-2 row-start-1"
        :category="activeCategory"
        :method="current?.name"
        :sidebar-collapsed="isSidebarCollapsed"
        @toggle-sidebar="toggleSidebar"
    />
    <Transition name="slide-left">
        <Sidebar
            v-show="!isSidebarCollapsed"
            :categories="categories"
            :selected-method-id="selectedId"
            @select-method="select"
            @resize="handleResize"
            @reset-width="resetSidebarWidth"
        />
    </Transition>
    <Container
        class="col-start-2 row-start-2"
        :active-component="activeComponent"
        :view-key="selectedId"
    />
</template>
