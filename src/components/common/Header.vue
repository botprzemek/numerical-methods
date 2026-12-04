<script setup lang="ts">
defineEmits<{
    (e: "toggle-sidebar"): void;
}>();
</script>

<template>
    <header class="ml-2 flex items-center justify-between gap-2">
        <h1
            class="text-analog-dark truncate text-base font-bold tracking-wider uppercase"
        >
            Metody Numeryczne
        </h1>
        <button
            type="button"
            title="Ukryj nawigację"
            class="text-analog-dark/50 hover:text-analog-orange hover:bg-analog-dark/5 rounded-md p-1 transition-colors"
            @click="$emit('toggle-sidebar')"
        >
            <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                fill="currentColor"
                viewBox="0 0 24 24"
            >
                <path
                    d="M21 16V8l-5 4zM3 5h15v2H3zm0 6h11v2H3zm0 6h15v2H3z"
                ></path>
            </svg>
        </button>
    </header>
</template>
