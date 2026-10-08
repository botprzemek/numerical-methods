import { ref, computed, type Component } from "vue";
import type { MethodCategory } from "@/types";

// Importy Strategii
import { BisectionMethodStrategy } from "@/core/BisectionMethodStrategy";
import { CentralDifferenceStrategy } from "@/core/CentralDifferenceStrategy";
import { ErrorPropagationStrategy } from "@/core/ErrorPropagationStrategy";
import { ErrorTheoryStrategy } from "@/core/ErrorTheoryStrategy";
import { EulerStrategy } from "@/core/EulerStrategy";
import { ForwardDifferenceStrategy } from "@/core/ForwardDifferenceStrategy";
import { GaussEliminationStrategy } from "@/core/GaussEliminationStrategy";
import { GaussQuadratureStrategy } from "@/core/GaussQuadratureStrategy";
import { LagrangeInterpolationStrategy } from "@/core/LagrangeInterpolationStrategy";
import { LinearLeastSquaresStrategy } from "@/core/LinearLeastSquaresStrategy";
import { LUDecompositionStrategy } from "@/core/LUDecompositionStrategy";
import { NewtonCotesStrategy } from "@/core/NewtonCotesStrategy";
import { NewtonInterpolationStrategy } from "@/core/NewtonInterpolationStrategy";
import { NewtonMethodStrategy } from "@/core/NewtonMethodStrategy";
import { PolynomialApproximationStrategy } from "@/core/PolynomialApproximationStrategy";
import { RK4Strategy } from "@/core/RK4Strategy";

// Importy Widoków (Views)
import AbsRelErrorView from "@/components/views/AbsRelErrorView.vue";
import BisectionMethodView from "@/components/views/BisectionMethodView.vue";
import CentralDifferenceView from "@/components/views/CentralDifferenceView.vue";
import ErrorPropagationView from "@/components/views/ErrorPropagationView.vue";
import EulerView from "@/components/views/EulerView.vue";
import ForwardDifferenceView from "@/components/views/ForwardDifferenceView.vue";
import GaussEliminationView from "@/components/views/GaussEliminationView.vue";
import GaussQuadratureView from "@/components/views/GaussQuadratureView.vue";
import LagrangeInterpolationView from "@/components/views/LagrangeInterpolationView.vue";
import LinearLeastSquaresView from "@/components/views/LinearLeastSquaresView.vue";
import LUDecompositionView from "@/components/views/LUDecompositionView.vue";
import NewtonCotesView from "@/components/views/NewtonCotesView.vue";
import NewtonInterpolationView from "@/components/views/NewtonInterpolationView.vue";
import NewtonMethodView from "@/components/views/NewtonMethodView.vue";
import PolynomialApproximationView from "@/components/views/PolynomialApproximationView.vue";
import RK4View from "@/components/views/RK4View.vue";

// Mapowanie komponentów do widoków
const components: Record<string, Component> = {
    "abs-rel-error": AbsRelErrorView,
    "error-propagation": ErrorPropagationView,
    "gauss-elimination": GaussEliminationView,
    "lu-decomposition": LUDecompositionView,
    "lagrange-interpolation": LagrangeInterpolationView,
    "newton-interpolation": NewtonInterpolationView,
    "linear-least-squares": LinearLeastSquaresView,
    "poly-approx": PolynomialApproximationView,
    "bisection-method": BisectionMethodView,
    "newton-method": NewtonMethodView,
    "newton-cotes": NewtonCotesView,
    "gauss-quad": GaussQuadratureView,
    "forward-diff": ForwardDifferenceView,
    "central-diff": CentralDifferenceView,
    euler: EulerView,
    rk4: RK4View,
};

// Instancje strategii
const strategies = {
    "abs-rel-error": new ErrorTheoryStrategy(),
    "error-propagation": new ErrorPropagationStrategy(),
    "gauss-elimination": new GaussEliminationStrategy(),
    "lu-decomposition": new LUDecompositionStrategy(),
    "lagrange-interpolation": new LagrangeInterpolationStrategy(),
    "newton-interpolation": new NewtonInterpolationStrategy(),
    "linear-least-squares": new LinearLeastSquaresStrategy(),
    "poly-approx": new PolynomialApproximationStrategy(),
    "bisection-method": new BisectionMethodStrategy(),
    "newton-method": new NewtonMethodStrategy(),
    "newton-cotes": new NewtonCotesStrategy(),
    "gauss-quad": new GaussQuadratureStrategy(),
    "forward-diff": new ForwardDifferenceStrategy(),
    "central-diff": new CentralDifferenceStrategy(),
    euler: new EulerStrategy(),
    rk4: new RK4Strategy(),
};

const selectedMethodId = ref<string | null>("abs-rel-error");

const categories = ref<MethodCategory[]>([
    {
        id: "errors",
        title: "Teoria błędów",
        methods: [
            {
                id: "abs-rel-error",
                name: "Błąd bezwzględny i względny",
                strategy: strategies["abs-rel-error"],
            },
            {
                id: "error-propagation",
                name: "Propagacja błędów",
                strategy: strategies["error-propagation"],
            },
        ],
    },
    // {
    //     id: "linear-equations",
    //     title: "Układy równań liniowych",
    //     methods: [
    //         {
    //             id: "gauss-elimination",
    //             name: "Eliminacja Gaussa",
    //             strategy: strategies["gauss-elimination"],
    //         },
    //         {
    //             id: "lu-decomposition",
    //             name: "Rozkład LU",
    //             strategy: strategies["lu-decomposition"],
    //         },
    //     ],
    // },
    // {
    //     id: "interpolation",
    //     title: "Interpolacja",
    //     methods: [
    //         {
    //             id: "lagrange-interpolation",
    //             name: "Interpolacja Lagrange’a",
    //             strategy: strategies["lagrange-interpolation"],
    //         },
    //         {
    //             id: "newton-interpolation",
    //             name: "Interpolacja Newtona",
    //             strategy: strategies["newton-interpolation"],
    //         },
    //     ],
    // },
    // {
    //     id: "approximation",
    //     title: "Aproksymacja",
    //     methods: [
    //         {
    //             id: "linear-least-squares",
    //             name: "Metoda Najmniejszych Kwadratów",
    //             strategy: strategies["linear-least-squares"],
    //         },
    //         {
    //             id: "poly-approx",
    //             name: "Aproksymacja wielomianowa",
    //             strategy: strategies["poly-approx"],
    //         },
    //     ],
    // },
    // {
    //     id: "nonlinear-equations",
    //     title: "Równania nieliniowe",
    //     methods: [
    //         {
    //             id: "bisection-method",
    //             name: "Metoda bisekcji",
    //             strategy: strategies["bisection-method"],
    //         },
    //         {
    //             id: "newton-method",
    //             name: "Metoda Newtona (stycznych)",
    //             strategy: strategies["newton-method"],
    //         },
    //     ],
    // },
    // {
    //     id: "integration",
    //     title: "Całkowanie numeryczne",
    //     methods: [
    //         {
    //             id: "newton-cotes",
    //             name: "Kwadratury Newtona-Cotesa",
    //             strategy: strategies["newton-cotes"],
    //         },
    //         {
    //             id: "gauss-quad",
    //             name: "Kwadratury Gaussa",
    //             strategy: strategies["gauss-quad"],
    //         },
    //     ],
    // },
    // {
    //     id: "differentiation",
    //     title: "Różniczkowanie numeryczne",
    //     methods: [
    //         {
    //             id: "forward-diff",
    //             name: "Różnica w przód",
    //             strategy: strategies["forward-diff"],
    //         },
    //         {
    //             id: "central-diff",
    //             name: "Różnica centralna",
    //             strategy: strategies["central-diff"],
    //         },
    //     ],
    // },
    // {
    //     id: "ode",
    //     title: "Równania różniczkowe (ODE)",
    //     methods: [
    //         {
    //             id: "euler",
    //             name: "Metoda Eulera",
    //             strategy: strategies["euler"],
    //         },
    //         {
    //             id: "rk4",
    //             name: "Metoda Rungego-Kutty (RK4)",
    //             strategy: strategies["rk4"],
    //         },
    //     ],
    // },
]);

export function useMethods() {
    const selectMethod = (id: string) => {
        selectedMethodId.value = id;
    };

    const currentMethod = computed(() => {
        if (!selectedMethodId.value) return null;
        for (const cat of categories.value) {
            const found = cat.methods.find(
                (m) => m.id === selectedMethodId.value,
            );
            if (found) return found;
        }
        return null;
    });

    const activeComponent = computed(() => {
        if (!selectedMethodId.value) return null;
        return components[selectedMethodId.value] || null;
    });

    return {
        categories,
        selectedMethodId,
        selectMethod,
        currentMethod,
        activeComponent,
    };
}
