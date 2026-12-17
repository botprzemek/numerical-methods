<script setup lang="ts">
import { onMounted, onUnmounted, ref } from "vue";
import Chevron from "@/components/icons/Chevron.vue";
import FormButton from "./FormButton.vue";

export interface DropdownAction {
    id: string;
    label: string;
    variant?: "default" | "danger";
}

defineProps<{
    label: string;
    actions: DropdownAction[];
}>();

const emit = defineEmits<{
    (e: "select", id: string): void;
}>();

const isOpen = ref(false);
const dropdownRef = ref<HTMLElement | null>(null);

const handleSelect = (id: string) => {
    emit("select", id);
    isOpen.value = false;
};

const onDocumentClick = (event: MouseEvent) => {
    if (
        isOpen.value &&
        dropdownRef.value &&
        !dropdownRef.value.contains(event.target as Node)
    ) {
        isOpen.value = false;
    }
};

const onKeyDown = (event: KeyboardEvent) => {
    if (isOpen.value && event.key === "Escape") {
        isOpen.value = false;
    }
};

onMounted(() => {
    window.addEventListener("click", onDocumentClick);
    window.addEventListener("keydown", onKeyDown);
});

onUnmounted(() => {
    window.removeEventListener("click", onDocumentClick);
    window.removeEventListener("keydown", onKeyDown);
});
</script>

<template>
    <div ref="dropdownRef" class="relative">
        <FormButton
            aria-haspopup="menu"
            :aria-expanded="isOpen"
            @click="isOpen = !isOpen"
        >
            <span>{{ label }}</span>
            <Chevron
                size-class="h-3.5 w-3.5"
                :class="isOpen ? 'rotate-180' : ''"
            />
        </FormButton>
        <ul
            v-if="isOpen"
            role="menu"
            class="border-analog-gray-light bg-analog-paper-light absolute right-0 z-20 mt-1 w-36 overflow-hidden rounded-lg border"
        >
            <li v-for="action in actions" :key="action.id" role="none">
                <button
                    type="button"
                    role="menuitem"
                    @click="handleSelect(action.id)"
                    :class="[
                        'block w-full px-3 py-2 text-left text-sm transition-colors',
                        action.variant === 'danger'
                            ? 'text-analog-gray hover:bg-rose-50 hover:text-rose-600'
                            : 'text-analog-dark hover:bg-analog-orange/10 hover:text-analog-orange',
                    ]"
                >
                    {{ action.label }}
                </button>
            </li>
        </ul>
    </div>
</template>
