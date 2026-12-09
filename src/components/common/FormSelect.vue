<script setup lang="ts" generic="T extends string | number">
import { computed, onMounted, onUnmounted, ref } from "vue";
import Chevron from "@/components/icons/Chevron.vue";

export interface SelectOption<V = string | number> {
    value: V;
    label: string;
}

const model = defineModel<T>({ required: true });

const props = defineProps<{
    options: readonly SelectOption<T>[];
    placeholder?: string;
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

onMounted(() => {
    document.addEventListener("click", onClickOutside);
});

onUnmounted(() => {
    document.removeEventListener("click", onClickOutside);
});
</script>

<template>
    <div ref="containerRef" class="relative w-full">
        <button
            type="button"
            :aria-expanded="isOpen"
            class="border-analog-gray-light bg-analog-paper-light text-analog-dark hover:border-analog-gray focus:border-analog-dark flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-colors duration-150 focus:outline-none"
            @click="isOpen = !isOpen"
        >
            <span class="truncate">{{ selectedLabel }}</span>
            <Chevron
                :class="[
                    'text-analog-gray h-3.5 w-3.5 shrink-0 transition-transform duration-150',
                    isOpen ? 'rotate-180' : '',
                ]"
            />
        </button>

        <Transition
            enter-active-class="transition-all duration-150 ease-out"
            enter-from-class="opacity-0 -translate-y-1"
            enter-to-class="opacity-100 translate-y-0"
            leave-active-class="transition-all duration-100 ease-in"
            leave-from-class="opacity-100 translate-y-0"
            leave-to-class="opacity-0 -translate-y-1"
        >
            <ul
                v-if="isOpen"
                role="listbox"
                class="border-analog-gray-light bg-analog-paper-light absolute z-30 mt-1 max-h-60 w-full overflow-y-auto rounded-lg border py-1 shadow-md"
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
                            'flex w-full items-center px-3 py-2 text-left text-xs font-semibold transition-colors',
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
