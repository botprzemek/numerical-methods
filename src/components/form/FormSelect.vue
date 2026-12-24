<script setup lang="ts" generic="T extends string | number">
import { computed, onMounted, onUnmounted, ref } from "vue";
import Chevron from "@/components/icons/Chevron.vue";
import FormLabel from "@/components/form/FormLabel.vue";

export interface SelectOption<V = string | number> {
    value: V;
    label: string;
}

const model = defineModel<T>({ required: true });

const props = defineProps<{
    options: readonly SelectOption<T>[];
    placeholder?: string;
    label?: string;
    id?: string;
}>();

const isOpen = ref(false);
const containerRef = ref<HTMLElement | null>(null);

const selectedLabel = computed(
    () =>
        props.options.find((opt) => opt.value === model.value)?.label ??
        props.placeholder ??
        "Wybierz...",
);

const selectOption = (value: T) => {
    model.value = value;
    isOpen.value = false;
};

const onClickOutside = (event: MouseEvent) => {
    if (
        containerRef.value &&
        !containerRef.value.contains(event.target as Node)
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
    document.addEventListener("click", onClickOutside);
    document.addEventListener("keydown", onKeyDown);
});

onUnmounted(() => {
    document.removeEventListener("click", onClickOutside);
    document.removeEventListener("keydown", onKeyDown);
});
</script>

<template>
    <div ref="containerRef" class="relative w-full">
        <FormLabel v-if="label" :for="id">{{ label }}</FormLabel>

        <button
            :id="id"
            type="button"
            aria-haspopup="listbox"
            :aria-expanded="isOpen"
            class="border-analog-gray-light bg-analog-paper-light hover:text-analog-dark focus:text-analog-dark text-analog-gray flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors duration-150 focus:outline-none"
            @click="isOpen = !isOpen"
        >
            <span class="truncate">{{ selectedLabel }}</span>
            <Chevron
                size-class="h-3.5 w-3.5"
                :class="[
                    'text-analog-gray shrink-0',
                    isOpen ? 'rotate-180' : '',
                ]"
            />
        </button>

        <Transition name="dropdown">
            <ul
                v-if="isOpen"
                role="listbox"
                class="border-analog-gray-light bg-analog-paper-light absolute z-30 mt-1 w-full overflow-y-auto rounded-lg border"
            >
                <li
                    v-for="opt in options"
                    :key="String(opt.value)"
                    role="option"
                    :aria-selected="opt.value === model"
                >
                    <button
                        type="button"
                        :class="[
                            'flex w-full items-center px-3 py-2 text-left text-xs transition-colors',
                            opt.value === model
                                ? 'bg-analog-orange text-white'
                                : 'text-analog-dark hover:bg-analog-paper',
                        ]"
                        @click="selectOption(opt.value)"
                    >
                        {{ opt.label }}
                    </button>
                </li>
            </ul>
        </Transition>
    </div>
</template>
