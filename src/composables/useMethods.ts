import { ref, computed, markRaw } from "vue";
import ErrorAbsRelView from "@/components/views/errorTheory/ErrorAbsRelView.vue";
import { MethodDefinitionBuilder } from "@/core/MethodDefinition";
import { ErrorAbsRelStrategy } from "@/core/methods/errorTheory/ErrorAbsRel";
import type { MethodDefinition, MethodStrategy } from "@/types";

const CATEGORY_METADATA = [
    { id: "errorTheory", title: "Teoria błędów", enabled: true },
    { id: "linearEquations", title: "Układy równań liniowych", enabled: true },
];

const ENABLED_CATEGORIES = new Set(
    CATEGORY_METADATA.filter((cat) => cat.enabled).map((cat) => cat.id),
);

const ALL_METHOD_DEFINITIONS: MethodDefinition[] = [
    MethodDefinitionBuilder.create()
        .withId("abs-rel-error")
        .withName("Błąd bezwzględny i względny")
        .inCategory("errorTheory")
        .withStrategy(async () => ErrorAbsRelStrategy)
        .withEagerView(ErrorAbsRelView)
        .build(),
    MethodDefinitionBuilder.create()
        .withId("error-propagation")
        .withName("Propagacja błędów")
        .inCategory("errorTheory")
        .withStrategy(() =>
            import("@/core/methods/errorTheory/ErrorPropagation").then(
                (m) => m.ErrorPropagationStrategy,
            ),
        )
        .withView(
            () =>
                import("@/components/views/errorTheory/ErrorPropagationView.vue"),
        )
        .build(),
    MethodDefinitionBuilder.create()
        .withId("gauss-elimination")
        .withName("Eliminacja Gaussa")
        .inCategory("linearEquations")
        .withStrategy(() =>
            import("@/core/methods/linearEquations/GaussElimination").then(
                (m) => m.GaussEliminationStrategy,
            ),
        )
        .withView(
            () =>
                import("@/components/views/linearEquations/GaussEliminationView.vue"),
        )
        .build(),
    MethodDefinitionBuilder.create()
        .withId("lu-decomposition")
        .withName("Rozkład LU")
        .inCategory("linearEquations")
        .withStrategy(() =>
            import("@/core/methods/linearEquations/LUDecomposition").then(
                (m) => m.LUDecompositionStrategy,
            ),
        )
        .withView(
            () =>
                import("@/components/views/linearEquations/LUDecompositionView.vue"),
        )
        .build(),
    MethodDefinitionBuilder.create()
        .withId("jacobi")
        .withName("Metoda Jacobiego")
        .inCategory("linearEquations")
        .withStrategy(() =>
            import("@/core/methods/linearEquations/Jacobi").then(
                (m) => m.JacobiStrategy,
            ),
        )
        .withView(
            () => import("@/components/views/linearEquations/JacobiView.vue"),
        )
        .build(),
    MethodDefinitionBuilder.create()
        .withId("gauss-seidel")
        .withName("Metoda Gaussa-Seidla")
        .inCategory("linearEquations")
        .withStrategy(() =>
            import("@/core/methods/linearEquations/GaussSeidel").then(
                (m) => m.GaussSeidelStrategy,
            ),
        )
        .withView(
            () =>
                import("@/components/views/linearEquations/GaussSeidelView.vue"),
        )
        .build(),
    MethodDefinitionBuilder.create()
        .withId("sor")
        .withName("Metoda nadrelaksacji (SOR)")
        .inCategory("linearEquations")
        .withStrategy(() =>
            import("@/core/methods/linearEquations/SOR").then(
                (m) => m.SORStrategy,
            ),
        )
        .withView(
            () => import("@/components/views/linearEquations/SORView.vue"),
        )
        .build(),
];

const METHOD_DEFINITIONS: Record<string, MethodDefinition> = Object.fromEntries(
    ALL_METHOD_DEFINITIONS.filter((m) =>
        ENABLED_CATEGORIES.has(m.categoryId),
    ).map((m) => [m.id, m]),
);

const selectedId = ref<string | null>("abs-rel-error");
const strategyCache = new Map<string, MethodStrategy<any, any, any, any>>();

export function useMethods() {
    const categories = computed(() =>
        CATEGORY_METADATA.map((cat) => ({
            ...cat,
            disabled: !cat.enabled,
            methods: cat.enabled
                ? Object.values(METHOD_DEFINITIONS)
                      .filter((m) => m.categoryId === cat.id)
                      .map((m) => ({
                          id: m.id,
                          name: m.name,
                      }))
                : [],
        })),
    );

    const current = computed(() => {
        if (!selectedId.value) {
            return null;
        }

        return METHOD_DEFINITIONS[selectedId.value];
    });

    const activeComponent = computed(() => {
        if (!selectedId.value) {
            return null;
        }

        const def = METHOD_DEFINITIONS[selectedId.value];

        return def ? markRaw(def.view) : null;
    });

    const getActive = async <
        T extends MethodStrategy<any, any, any, any> = MethodStrategy,
    >(): Promise<T | null> => {
        if (!selectedId.value) {
            return null;
        }

        const id = selectedId.value;

        if (strategyCache.has(id)) {
            return strategyCache.get(id) as T;
        }

        const def = METHOD_DEFINITIONS[id];
        if (!def) {
            return null;
        }

        const StrategyClass = await def.getStrategy();
        const instance = new StrategyClass();
        strategyCache.set(id, instance);

        return instance as T;
    };

    const select = (id: string) => {
        selectedId.value = id;
    };

    const activeCategory = computed(() => {
        if (!selectedId.value) {
            return "Wybierz kategorię";
        }

        const category = categories.value.find((category) =>
            category.methods.some((method) => method.id === selectedId.value),
        );

        return category ? category.title : "Metody Numeryczne";
    });

    return {
        categories,
        selectedId,
        select,
        current,
        activeComponent,
        getActive,
        activeCategory,
    };
}
