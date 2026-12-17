<script setup lang="ts">
defineProps<{
    message?: string | null;
}>();
</script>

<template>
    <p
        role="alert"
        class="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-600"
    >
        <slot>{{ message }}</slot>
    </p>
</template>
