<script setup lang="ts">
withDefaults(
    defineProps<{
        sizeClass?: string;
    }>(),
    {
        sizeClass: "h-4 w-4",
    },
);
</script>

<template>
    <svg
        :class="[sizeClass, 'transition-transform duration-200']"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        aria-hidden="true"
        focusable="false"
    >
        <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M19 9l-7 7-7-7"
        />
    </svg>
</template>
