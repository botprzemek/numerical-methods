<script setup lang="ts">
withDefaults(
    defineProps<{
        movable?: boolean;
    }>(),
    { movable: true },
);

defineEmits<{
    remove: [];
}>();
</script>

<template>
    <div class="flex items-center justify-end gap-1">
        <div
            v-if="movable"
            title="Przeciągnij, aby zmienić kolejność"
            class="text-analog-dark/40 hover:text-analog-orange cursor-grab duration-150 active:cursor-grabbing"
        >
            <svg
                class="h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
            >
                <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M4 9h16M4 15h16"
                />
            </svg>
        </div>
        <button
            type="button"
            title="Usuń"
            class="text-analog-dark/40 hover:text-analog-orange-dark ml-1 transition duration-150 hover:scale-110"
            @click="$emit('remove')"
        >
            <svg
                class="h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
            >
                <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M6 18L18 6M6 6l12 12"
                />
            </svg>
        </button>
    </div>
</template>
