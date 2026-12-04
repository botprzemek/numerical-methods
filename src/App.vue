<script setup lang="ts">
import { ref, watchEffect } from "vue";
import Breadcrumbs from "@/components/common/Breadcrumbs.vue";
import Container from "@/components/common/Container.vue";
import Header from "@/components/common/Header.vue";
import Sidebar from "@/components/common/Sidebar.vue";
import { useMethods } from "@/composables/useMethods";

const DEFAULT_SIDEBAR_WIDTH = 320;
const MIN_SIDEBAR_WIDTH = 220;
const MAX_SIDEBAR_WIDTH = 520;

const {
    categories,
    selectedId,
    select,
    current,
    activeComponent,
    activeCategory,
} = useMethods();

const sidebarWidth = ref(DEFAULT_SIDEBAR_WIDTH);
const isSidebarCollapsed = ref(false);

const handleResize = (newWidth: number) => {
    sidebarWidth.value = Math.min(
        MAX_SIDEBAR_WIDTH,
        Math.max(MIN_SIDEBAR_WIDTH, Math.round(newWidth)),
    );
};

const resetSidebarWidth = () => {
    sidebarWidth.value = DEFAULT_SIDEBAR_WIDTH;
};

const toggleSidebar = () => {
    isSidebarCollapsed.value = !isSidebarCollapsed.value;
};

watchEffect(() => {
    document.documentElement.style.setProperty(
        "--sidebar-width",
        `${sidebarWidth.value}px`,
    );
    document.body.classList.toggle(
        "sidebar-collapsed",
        isSidebarCollapsed.value,
    );
});
</script>

<template>
    <Transition
        enter-active-class="transition-all duration-200 ease-out"
        leave-active-class="transition-all duration-200 ease-in"
        enter-from-class="-translate-x-4 opacity-0"
        leave-to-class="-translate-x-4 opacity-0"
    >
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
    <Transition
        enter-active-class="transition-all duration-200 ease-out"
        leave-active-class="transition-all duration-200 ease-in"
        enter-from-class="-translate-x-4 opacity-0"
        leave-to-class="-translate-x-4 opacity-0"
    >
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
