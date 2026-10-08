<script setup lang="ts">
import { ref, computed } from "vue";
import { useMethods } from "@/composables/useMethods";

const {
    categories,
    selectedMethodId,
    selectMethod,
    currentMethod,
    activeComponent,
} = useMethods();

const openCategories = ref<Record<string, boolean>>({});

const isCategoryOpen = (id: string, index: number) => {
    return openCategories.value[id] ?? index === 0;
};

const toggleCategory = (id: string, index: number) => {
    openCategories.value[id] = !isCategoryOpen(id, index);
};

// Obliczanie nazwy aktualnie aktywnej kategorii na podstawie wybranej metody
const activeCategoryTitle = computed(() => {
    if (!selectedMethodId.value) return "Wybierz kategorię";

    const activeCategory = categories.value.find((cat: any) =>
        cat.methods.some((m: any) => m.id === selectedMethodId.value),
    );

    return activeCategory ? activeCategory.title : "Metody Numeryczne";
});
</script>

<template>
    <div class="flex h-full w-full flex-col overflow-hidden">
        <!-- GÓRNY PASEK (HEADER) -->
        <header class="bg-analog-paper flex h-16 w-full items-center">
            <!-- 1. Górny Lewy Róg (Namiary na aplikację) -->
            <div class="flex h-full w-80 items-center px-6 backdrop-blur-md">
                <div class="flex items-center gap-2">
                    <h1
                        class="text-analog-dark text-base font-bold tracking-wider uppercase"
                    >
                        Metody Numeryczne
                    </h1>
                </div>
            </div>

            <!-- 2. Górny Bok (Tytuł aktywnej kategorii) -->
            <div class="flex flex-1 items-center justify-between">
                <div class="flex items-center gap-3">
                    <h2 class="text-analog-dark tracking-wide">
                        {{ activeCategoryTitle }}
                        {{ currentMethod ? `/ ${currentMethod.name}` : `` }}
                    </h2>
                </div>
            </div>
        </header>

        <!-- DOLNA SEKCJA: LEWY BOK (SIDEBAR) + MIEJSCE NA GŁÓWNĄ TREŚĆ -->
        <div class="flex flex-1 overflow-hidden">
            <!-- LEWY BOK (SIDEBAR) -->
            <aside class="bg-analog-paper flex w-80 flex-col overflow-hidden">
                <nav class="mb-4 flex-1 space-y-4 overflow-y-auto px-4">
                    <div
                        v-for="(category, index) in categories"
                        :key="category.id"
                        class="group border-analog-dark/20 bg-analog-paper-light/60 relative overflow-hidden rounded-xl border transition-all"
                    >
                        <!-- Nagłówek Kategorii (Folder / Szafka) -->
                        <button
                            @click="toggleCategory(category.id, index)"
                            class="border-analog-dark/15 bg-analog-olive/20 hover:bg-analog-olive/30 flex w-full items-center justify-between border-b px-4 py-3 text-left transition-colors"
                        >
                            <div class="flex items-center gap-2">
                                <svg
                                    class="text-analog-orange h-4 w-4"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        stroke-linecap="round"
                                        stroke-linejoin="round"
                                        stroke-width="2"
                                        d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
                                    />
                                </svg>
                                <span
                                    class="text-analog-dark text-xs font-bold tracking-wider uppercase"
                                >
                                    {{ category.title }}
                                </span>
                            </div>
                            <svg
                                :class="[
                                    'text-analog-gray-light h-4 w-4 transition-transform duration-200',
                                    isCategoryOpen(category.id, index)
                                        ? 'rotate-180'
                                        : '',
                                ]"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                    stroke-width="2"
                                    d="M19 9l-7 7-7-7"
                                />
                            </svg>
                        </button>

                        <!-- Zawartość Kategorii (Metody) -->
                        <div
                            v-show="isCategoryOpen(category.id, index)"
                            class="space-y-1 p-2"
                        >
                            <button
                                v-for="method in category.methods"
                                :key="method.id"
                                @click="selectMethod(method.id)"
                                :class="[
                                    'flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition-all duration-150',
                                    selectedMethodId === method.id
                                        ? 'bg-analog-orange text-analog-paper'
                                        : 'text-analog-dark/80 hover:bg-analog-olive/20 hover:text-analog-dark',
                                ]"
                            >
                                <span>{{ method.name }}</span>
                            </button>
                        </div>
                    </div>
                </nav>
            </aside>

            <!-- OBSZAR TREŚCI GŁÓWNEJ (Dynamiczne ładowanie wybranej metody) -->
            <div class="bg-analog-paper flex flex-1 overflow-hidden pr-4 pb-4">
                <main
                    class="border-analog-dark/20 bg-analog-paper flex w-full flex-1 overflow-y-auto rounded-xl border"
                >
                    <component v-if="activeComponent" :is="activeComponent" />

                    <div
                        v-else
                        class="text-analog-dark/50 bg-analog-bg flex h-full flex-1 flex-col items-center justify-center overflow-hidden rounded-xl"
                    >
                        <svg
                            class="text-analog-dark/40 mb-3 h-12 w-12 stroke-1"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
                            />
                        </svg>
                        <p class="text-analog-dark/70 text-sm font-medium">
                            Wybierz zdefiniowaną metodę z lewego menu, aby
                            rozpocząć.
                        </p>
                    </div>
                </main>
            </div>
        </div>
    </div>
</template>
