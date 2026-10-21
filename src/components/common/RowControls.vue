<script setup lang="ts">
withDefaults(
    defineProps<{
        movable?: boolean;
        disableUp?: boolean;
        disableDown?: boolean;
    }>(),
    { movable: true, disableUp: false, disableDown: false },
);

defineEmits<{
    up: [];
    down: [];
    remove: [];
}>();
</script>

<template>
    <div class="flex items-center justify-end gap-1">
        <div v-if="movable" class="flex flex-col">
            <button
                type="button"
                title="Przesuń w górę"
                :disabled="disableUp"
                class="text-analog-dark/40 hover:text-analog-orange transition duration-150 hover:scale-110 disabled:cursor-not-allowed disabled:opacity-20 disabled:hover:scale-100"
                @click="$emit('up')"
            >
                <svg
                    class="h-3.5 w-3.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M5 15l7-7 7 7"
                    />
                </svg>
            </button>
            <button
                type="button"
                title="Przesuń w dół"
                :disabled="disableDown"
                class="text-analog-dark/40 hover:text-analog-orange transition duration-150 hover:scale-110 disabled:cursor-not-allowed disabled:opacity-20 disabled:hover:scale-100"
                @click="$emit('down')"
            >
                <svg
                    class="h-3.5 w-3.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M19 9l-7 7-7-7"
                    />
                </svg>
            </button>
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
