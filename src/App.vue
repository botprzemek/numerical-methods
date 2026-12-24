<script setup lang="ts">
import { onMounted } from "vue";
import Breadcrumbs from "@/components/layout/Breadcrumbs.vue";
import Container from "@/components/layout/Container.vue";
import Header from "@/components/layout/Header.vue";
import Sidebar from "@/components/layout/Sidebar.vue";

onMounted(() => {
    requestAnimationFrame(() => {
        document.body.classList.add("transitions-ready");
    });
});
</script>

<template>
    <Header />
    <Breadcrumbs />
    <Sidebar />
    <Container />
</template>
