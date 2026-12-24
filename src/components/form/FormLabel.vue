<script setup lang="ts">
defineProps<{
    noMargin?: boolean;
}>();
</script>

<template>
    <label :class="['text-analog-dark block text-sm', noMargin ? '' : 'mb-2']">
        <slot />
    </label>
</template>
