import {
    ref,
    computed,
    markRaw,
    defineAsyncComponent,
    type Component,
} from "vue";
import type { MethodCategory, MethodStrategy } from "@/types";

interface MethodDefinition {
    id: string;
    name: string;
    categoryId: string;
    getStrategy: () => Promise<new () => MethodStrategy>;
    view: Component;
}

const METHOD_DEFINITIONS: Record<string, MethodDefinition> = {
    "abs-rel-error": {
        id: "abs-rel-error",
        name: "Błąd bezwzględny i względny",
        categoryId: "errors",
        getStrategy: () =>
            import("@/core/ErrorTheoryStrategy").then(
                (m) => m.ErrorTheoryStrategy,
            ),
        view: defineAsyncComponent(
            async () => import("@/components/views/AbsRelErrorView.vue"),
        ),
    },
    "error-propagation": {
        id: "error-propagation",
        name: "Propagacja błędów",
        categoryId: "errors",
        getStrategy: () =>
            import("@/core/ErrorPropagationStrategy").then(
                (m) => m.ErrorPropagationStrategy,
            ),
        view: defineAsyncComponent(
            async () => import("@/components/views/ErrorPropagationView.vue"),
        ),
    },
    "gauss-elimination": {
        id: "gauss-elimination",
        name: "Eliminacja Gaussa",
        categoryId: "linear-equations",
        getStrategy: () =>
            import("@/core/GaussEliminationStrategy").then(
                (m) => m.GaussEliminationStrategy,
            ),
        view: defineAsyncComponent(
            async () => import("@/components/views/GaussEliminationView.vue"),
        ),
    },
    "lu-decomposition": {
        id: "lu-decomposition",
        name: "Rozkład LU",
        categoryId: "linear-equations",
        getStrategy: () =>
            import("@/core/LUDecompositionStrategy").then(
                (m) => m.LUDecompositionStrategy,
            ),
        view: defineAsyncComponent(
            async () => import("@/components/views/LUDecompositionView.vue"),
        ),
    },
};

const CATEGORY_METADATA = [
    { id: "errors", title: "Teoria błędów" },
    { id: "linear-equations", title: "Układy równań liniowych" },
];

// --- STAN GLOBALNY (SINGLETON) ---
// Przeniesienie ref na zewnątrz sprawia, że nawigacja i widoki współdzielą dokładnie to samo id!
const selectedMethodId = ref<string | null>("abs-rel-error");
const strategyCache = new Map<string, MethodStrategy>();

export function useMethods() {
    // Budowanie struktury drzewa dla UI
    const categories = computed<MethodCategory[]>(() => {
        return CATEGORY_METADATA.map((cat) => ({
            ...cat,
            methods: Object.values(METHOD_DEFINITIONS)
                .filter((m) => m.categoryId === cat.id)
                .map((m) => ({
                    id: m.id,
                    name: m.name,
                })),
        }));
    });

    const currentMethod = computed(() => {
        if (!selectedMethodId.value) return null;
        return METHOD_DEFINITIONS[selectedMethodId.value] || null;
    });

    const activeComponent = computed(() => {
        if (!selectedMethodId.value) return null;
        const def = METHOD_DEFINITIONS[selectedMethodId.value];
        return def ? markRaw(def.view) : null;
    });

    const getActiveStrategy = async (): Promise<MethodStrategy | null> => {
        if (!selectedMethodId.value) return null;
        const id = selectedMethodId.value;

        if (strategyCache.has(id)) {
            return strategyCache.get(id)!;
        }

        const def = METHOD_DEFINITIONS[id];
        if (!def) return null;

        const StrategyClass = await def.getStrategy();
        const instance = new StrategyClass();
        strategyCache.set(id, instance);
        return instance;
    };

    const selectMethod = (id: string) => {
        selectedMethodId.value = id;
    };

    return {
        categories,
        selectedMethodId,
        selectMethod,
        currentMethod,
        activeComponent,
        getActiveStrategy,
    };
}
