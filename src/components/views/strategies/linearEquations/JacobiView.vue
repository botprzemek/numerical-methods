<script setup lang="ts">
import IterativeLinearSolverView from "@/components/views/strategies/linearEquations/IterativeLinearSolverView.vue";
</script>

<template>
    <IterativeLinearSolverView :is-sor="false" :skeleton-iterations="27" />
</template>
