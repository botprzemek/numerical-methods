import { ref, computed, markRaw } from "vue";
import { MethodDefinitionBuilder } from "@/core/MethodDefinition";
import type { MethodCategory, MethodDefinition, MethodStrategy } from "@/types";

const CATEGORY_METADATA = [
    { id: "errorTheory", title: "Teoria błędów", enabled: true },
    { id: "linearEquations", title: "Układy równań liniowych", enabled: true },
    { id: "nonLinearEquations", title: "Równania nieliniowe", enabled: false },
    { id: "interpolation", title: "Interpolacja", enabled: false },
    { id: "approximation", title: "Aproksymacja", enabled: false },
    {
        id: "numericalDifferentiation",
        title: "Różniczkowanie numeryczne",
        enabled: false,
    },
    {
        id: "numericalIntegration",
        title: "Całkowanie numeryczne",
        enabled: false,
    },
    {
        id: "ordinaryDifferentialEquations",
        title: "Równania różniczkowe zwyczajne",
        enabled: false,
    },
];

const ENABLED_CATEGORIES = new Set(
    CATEGORY_METADATA.filter((cat) => cat.enabled).map((cat) => cat.id),
);

const define = (
    id: string,
    name: string,
    categoryId: string,
    method: string,
    view = `${method}View`,
): MethodDefinition =>
    MethodDefinitionBuilder.create()
        .withId(id)
        .withName(name)
        .inCategory(categoryId)
        .withStrategyPath(method)
        .withViewPath(view)
        .build();

const ALL_METHOD_DEFINITIONS: MethodDefinition[] = [
    define(
        "abs-rel-error",
        "Błąd bezwzględny i względny",
        "errorTheory",
        "ErrorTheory",
    ),
    define(
        "error-propagation",
        "Propagacja błędów",
        "errorTheory",
        "ErrorPropagation",
    ),
    define(
        "gauss-elimination",
        "Eliminacja Gaussa",
        "linearEquations",
        "GaussElimination",
    ),
    define(
        "lu-decomposition",
        "Rozkład LU",
        "linearEquations",
        "LUDecomposition",
    ),
    define("jacobi", "Metoda Jacobiego", "linearEquations", "Jacobi"),
    define(
        "gauss-seidel",
        "Metoda Gaussa-Seidla",
        "linearEquations",
        "GaussSeidel",
    ),
    define("sor", "Metoda nadrelaksacji (SOR)", "linearEquations", "SOR"),
    define("jacobi", "Metoda Jacobiego", "linearEquations", "Jacobi"),
    define(
        "gauss-seidel",
        "Metoda Gaussa-Seidla",
        "linearEquations",
        "GaussSeidel",
    ),
    define("sor", "Metoda nadrelaksacji (SOR)", "linearEquations", "SOR"),
    define(
        "bisection",
        "Metoda Bisekcji",
        "nonLinearEquations",
        "BisectionMethod",
    ),
    define(
        "newton-method",
        "Metoda Newtona (Stycznych)",
        "nonLinearEquations",
        "NewtonMethod",
    ),
    define(
        "lagrange-interpolation",
        "Interpolacja Lagrange'a",
        "interpolation",
        "LagrangeInterpolation",
    ),
    define(
        "newton-interpolation",
        "Interpolacja Newtona",
        "interpolation",
        "NewtonInterpolation",
    ),
    define(
        "linear-least-squares",
        "Aproksymacja liniowa (MNK)",
        "approximation",
        "LinearLeastSquares",
    ),
    define(
        "polynomial-approximation",
        "Aproksymacja wielomianowa",
        "approximation",
        "PolynomialApproximation",
    ),
    define(
        "forward-difference",
        "Różnica w przód",
        "numericalDifferentiation",
        "ForwardDifference",
    ),
    define(
        "central-difference",
        "Różnica centralna",
        "numericalDifferentiation",
        "CentralDifference",
    ),
    define(
        "newton-cotes",
        "Kwadratury Newtona-Cotesa",
        "numericalIntegration",
        "NewtonCotes",
    ),
    define(
        "gauss-quadrature",
        "Kwadratury Gaussa-Legendre'a",
        "numericalIntegration",
        "GaussQuadrature",
    ),
    define("euler", "Metoda Eulera", "ordinaryDifferentialEquations", "Euler"),
    define(
        "rk4",
        "Metoda Rungego-Kutty IV rzędu (RK4)",
        "ordinaryDifferentialEquations",
        "RK4",
    ),
];

const METHOD_DEFINITIONS: Record<string, MethodDefinition> = Object.fromEntries(
    ALL_METHOD_DEFINITIONS.filter((m) =>
        ENABLED_CATEGORIES.has(m.categoryId),
    ).map((m) => [m.id, m]),
);

const selectedId = ref<string | null>("abs-rel-error");
const strategyCache = new Map<string, MethodStrategy<any, any, any, any>>();

export function useMethods() {
    const categories = computed<MethodCategory[]>(() =>
        CATEGORY_METADATA.filter((cat) => cat.enabled).map(({ ...cat }) => ({
            ...cat,
            methods: Object.values(METHOD_DEFINITIONS)
                .filter((m) => m.categoryId === cat.id)
                .map((m) => ({
                    id: m.id,
                    name: m.name,
                })),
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
