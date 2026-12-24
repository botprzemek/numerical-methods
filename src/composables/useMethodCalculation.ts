import {
    computed,
    nextTick,
    onMounted,
    onUnmounted,
    ref,
    watch,
    type WatchSource,
} from "vue";
import { useMethods } from "@/composables/useMethods";
import {
    isCalculationError,
    type CalculationResult,
    type MethodStrategy,
} from "@/types";

export function useMethodCalculation<
    TStrategy extends MethodStrategy<any, any, any, any>,
    TResult = ReturnType<TStrategy["execute"]> extends infer R
        ? R extends { error: string }
            ? never
            : R
        : CalculationResult<any, any, any>,
>(
    getParams: () => Record<string, unknown>,
    watchSources: WatchSource | WatchSource[],
    options?: {
        debounceMs?: number;
        onStrategyLoaded?: (strategy: TStrategy) => void;
        placeholderResult?: () => TResult;
    },
) {
    const { getActive } = useMethods();

    const rawResult = ref<TResult | null>(null);
    const error = ref<string | null>(null);
    const isLoading = ref(true);
    let debounceTimer: ReturnType<typeof setTimeout> | null = null;
    let latestCalcId = 0;

    const result = computed<TResult | null>(() => {
        if (rawResult.value !== null) {
            return rawResult.value;
        }

        if (isLoading.value && !error.value && options?.placeholderResult) {
            return options.placeholderResult();
        }

        return null;
    });

    const calculate = async () => {
        const calcId = ++latestCalcId;
        if (calcId !== latestCalcId) {
            return;
        }

        try {
            const strategy = await getActive<TStrategy>();
            if (!strategy || calcId !== latestCalcId) {
                return;
            }

            options?.onStrategyLoaded?.(strategy);
            const res = strategy.execute(getParams());
            if (isCalculationError(res)) {
                error.value = res.error;
                rawResult.value = null;
            } else {
                error.value = null;
                rawResult.value = res as TResult;
            }

            await nextTick();
        } catch (err) {
            if (calcId === latestCalcId) {
                error.value =
                    err instanceof Error
                        ? `Błąd podczas ładowania lub wykonywania metody: ${err.message}`
                        : "Wystąpił nieoczekiwany błąd podczas obliczeń.";
                rawResult.value = null;
            }
        } finally {
            if (
                !isLoading.value ||
                typeof requestAnimationFrame !== "function"
            ) {
                isLoading.value = false;
            } else {
                requestAnimationFrame(() => {
                    if (calcId === latestCalcId) {
                        isLoading.value = false;
                    }
                });
            }
        }
    };

    const triggerImmediateCalculation = () => {
        if (debounceTimer) {
            clearTimeout(debounceTimer);
            debounceTimer = null;
        }

        void calculate();
    };

    onMounted(() => {
        void calculate();
    });

    watch(
        watchSources,
        () => {
            if (debounceTimer) {
                clearTimeout(debounceTimer);
            }

            debounceTimer = setTimeout(() => {
                void calculate();
            }, options?.debounceMs ?? 300);
        },
        { deep: true },
    );

    onUnmounted(() => {
        if (!debounceTimer) {
            return;
        }

        clearTimeout(debounceTimer);
    });

    return {
        result,
        error,
        isLoading,
        calculate,
        triggerImmediateCalculation,
    };
}
