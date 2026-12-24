<script setup lang="ts">
import IterativeLinearSolverView from "@/components/views/linearEquations/IterativeLinearSolverView.vue";
</script>

<template>
    <IterativeLinearSolverView
        :is-sor="true"
        :default-omega="1.25"
        :skeleton-iterations="10"
    />
</template>
