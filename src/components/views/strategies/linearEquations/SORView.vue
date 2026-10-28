<script setup lang="ts">
import IterativeLinearSolverView from "@/components/views/strategies/linearEquations/IterativeLinearSolverView.vue";
</script>

<template>
    <IterativeLinearSolverView
        :is-sor="true"
        :default-omega="1.25"
        solution-title="Rozwiązanie metodą nadrelaksacji (SOR)"
    />
</template>
