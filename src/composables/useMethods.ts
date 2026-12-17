import { ref, computed, markRaw } from "vue";
import ErrorAbsRelView from "@/components/views/strategies/errorTheory/ErrorAbsRelView.vue";
import { MethodDefinitionBuilder } from "@/core/MethodDefinition";
import { ErrorTheoryStrategy } from "@/core/methods/errorTheory/ErrorTheory";
import type { MethodDefinition, MethodStrategy } from "@/types";

const CATEGORY_METADATA = [
    { id: "errorTheory", title: "Teoria błędów", enabled: true },
    { id: "linearEquations", title: "Układy równań liniowych", enabled: true },
    { id: "nonLinearEquations", title: "Równania nieliniowe", enabled: false },
    // { id: "interpolation", title: "Interpolacja", enabled: false },
    // { id: "approximation", title: "Aproksymacja", enabled: false },
    // {
    //     id: "numericalIntegration",
    //     title: "Całkowanie numeryczne",
    //     enabled: false,
    // },
    // {
    //     id: "numericalDifferentiation",
    //     title: "Różniczkowanie numeryczne",
    //     enabled: false,
    // },
    // {
    //     id: "ordinaryDifferentialEquations",
    //     title: "Równania różniczkowe zwyczajne",
    //     enabled: false,
    // },
    // {
    //     id: "otherTopics",
    //     title: "Pozostałe zagadnienia",
    //     enabled: false,
    // },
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

const DISABLED_METHODS = new Set<string>();

const dummy = (
    id: string,
    name: string,
    categoryId: string,
): MethodDefinition => {
    DISABLED_METHODS.add(id);
    return define(id, name, categoryId, "");
};

const ALL_METHOD_DEFINITIONS: MethodDefinition[] = [
    MethodDefinitionBuilder.create()
        .withId("abs-rel-error")
        .withName("Błąd bezwzględny i względny")
        .inCategory("errorTheory")
        .withStrategy(async () => ErrorTheoryStrategy)
        .withEagerView(ErrorAbsRelView)
        .build(),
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

    dummy("significant-digits", "Cyfry znaczące i dokładne", "errorTheory"),
    dummy("arithmetic-errors", "Błędy operacji arytmetycznych", "errorTheory"),
    dummy(
        "function-value-errors",
        "Błędy obliczania wartości funkcji",
        "errorTheory",
    ),

    dummy("cramer-rules", "Wzory Cramera", "linearEquations"),
    dummy("jordan-method", "Metoda Jordana", "linearEquations"),
    dummy("cholesky-method", "Metoda Choleskiego", "linearEquations"),
    dummy(
        "ill-conditioned-matrices",
        "Macierze źle uwarunkowane",
        "linearEquations",
    ),

    dummy("interpolation-error", "Błąd interpolacji", "interpolation"),
    dummy(
        "chebyshev-polynomials",
        "Wielomiany Czebyszewa i dobór węzłów",
        "interpolation",
    ),
    dummy("aitken", "Aitken", "interpolation"),
    dummy("inverse-interpolation", "Interpolacja odwrotna", "interpolation"),
    dummy("hermite", "Hermite", "interpolation"),
    dummy("splines", "Funkcje sklejane", "interpolation"),
    dummy(
        "trigonometric-interpolation",
        "Interpolacja trygonometryczna",
        "interpolation",
    ),
    dummy("goertzel-reinsch", "Goertzel i Reinsch", "interpolation"),
    dummy("fft", "FFT", "interpolation"),
    dummy(
        "rational-interpolation-thiele",
        "Interpolacja wymierna, wzór Thielego",
        "interpolation",
    ),

    dummy("basis-functions", "Funkcje bazowe", "approximation"),
    dummy(
        "gram-orthogonal-polynomials",
        "Wielomiany ortogonalne Grama",
        "approximation",
    ),
    dummy("uniform-approximation", "Aproksymacja jednostajna", "approximation"),

    dummy(
        "root-localization",
        "Lokalizacja pierwiastków",
        "nonLinearEquations",
    ),
    dummy("secant-method", "Metoda siecznych", "nonLinearEquations"),
    dummy(
        "fixed-point-iteration",
        "Iteracja prosta x=Phi(x)",
        "nonLinearEquations",
    ),

    dummy(
        "composite-quadratures",
        "Kwadratury złożone",
        "numericalIntegration",
    ),
    dummy(
        "monte-carlo-integration",
        "Monte Carlo dla całek wielokrotnych",
        "numericalIntegration",
    ),

    dummy(
        "lagrange-newton-diff-formulas",
        "Wzory oparte na interpolacji Lagrange'a i Newtona",
        "numericalDifferentiation",
    ),
    dummy(
        "differentiation-error-analysis",
        "Analiza błędu różniczkowania",
        "numericalDifferentiation",
    ),

    dummy(
        "initial-value-problem",
        "Zagadnienie początkowe",
        "ordinaryDifferentialEquations",
    ),

    dummy("function-evaluation", "Obliczanie wartości funkcji", "otherTopics"),
    dummy(
        "operational-calculus",
        "Elementy rachunku operatorowego",
        "otherTopics",
    ),
    dummy("numerical-optimization", "Optymalizacja numeryczna", "otherTopics"),
    dummy("numerical-modeling", "Modelowanie numeryczne", "otherTopics"),
    dummy(
        "algorithm-complexity",
        "Złożoność obliczeniowa algorytmów",
        "otherTopics",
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
    const categories = computed(() =>
        CATEGORY_METADATA.map((cat) => ({
            ...cat,
            disabled: !cat.enabled,
            methods: cat.enabled
                ? Object.values(METHOD_DEFINITIONS)
                      .filter(
                          (m) =>
                              m.categoryId === cat.id &&
                              !DISABLED_METHODS.has(m.id),
                      )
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
