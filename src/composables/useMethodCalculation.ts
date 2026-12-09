import { nextTick, onMounted, onUnmounted, ref, watch, type WatchSource } from "vue";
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
    },
) {
    const { getActive } = useMethods();

    const result = ref<TResult | null>(null);
    const error = ref<string | null>(null);
    const isLoading = ref(true);
    let debounceTimer: ReturnType<typeof setTimeout> | null = null;

    const calculate = async () => {
        try {
            const strategy = await getActive<TStrategy>();
            if (strategy) {
                options?.onStrategyLoaded?.(strategy);
                const res = strategy.execute(getParams());
                if (isCalculationError(res)) {
                    error.value = res.error;
                    result.value = null;
                } else {
                    error.value = null;
                    result.value = res as TResult;
                }
                await nextTick();
            }
        } finally {
            isLoading.value = false;
        }
    };

    const triggerImmediateCalculation = () => {
        if (debounceTimer) {
            clearTimeout(debounceTimer);
            debounceTimer = null;
        }
        calculate();
    };

    onMounted(() => {
        calculate();
    });

    watch(
        watchSources,
        () => {
            if (debounceTimer) clearTimeout(debounceTimer);
            debounceTimer = setTimeout(() => {
                calculate();
            }, options?.debounceMs ?? 300);
        },
        { deep: true },
    );

    onUnmounted(() => {
        if (debounceTimer) clearTimeout(debounceTimer);
    });

    return {
        result,
        error,
        isLoading,
        calculate,
        triggerImmediateCalculation,
    };
}
