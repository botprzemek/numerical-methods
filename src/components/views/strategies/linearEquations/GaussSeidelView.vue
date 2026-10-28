<script setup lang="ts">
import IterativeLinearSolverView from "@/components/views/strategies/linearEquations/IterativeLinearSolverView.vue";
</script>

<template>
    <IterativeLinearSolverView
        :is-sor="false"
        solution-title="Rozwiązanie metodą Gaussa-Seidla"
    />
</template>
