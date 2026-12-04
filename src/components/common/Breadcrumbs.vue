<script setup lang="ts">
defineProps<{
    category: string;
    method?: string;
    sidebarCollapsed?: boolean;
}>();

defineEmits<{
    (e: "toggle-sidebar"): void;
}>();
</script>

<template>
    <nav class="group relative flex flex-1 items-center">
        <button
            v-if="sidebarCollapsed"
            type="button"
            title="Pokaż nawigację"
            class="text-analog-dark/60 hover:text-analog-orange hover:bg-analog-dark/5 pointer-events-none absolute left-0 -translate-x-2 rounded-md p-1 opacity-0 transition-all duration-200 ease-out group-hover:pointer-events-auto group-hover:translate-x-0 group-hover:opacity-100"
            @click="$emit('toggle-sidebar')"
        >
            <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                fill="currentColor"
                viewBox="0 0 24 24"
            >
                <path d="M3 5h18v2H3zm0 6h18v2H3zm0 6h18v2H3z"></path>
            </svg>
        </button>
        <h2
            :class="[
                'text-analog-gray flex gap-2 text-sm font-normal transition-transform duration-200 ease-out',
                sidebarCollapsed ? 'group-hover:translate-x-8' : '',
            ]"
        >
            <span>{{ category }}</span>
            <span v-if="method">/</span>
            <span v-if="method" class="text-analog-dark">
                {{ method }}
            </span>
        </h2>
    </nav>
</template>
