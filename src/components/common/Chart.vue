<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, useId } from "vue";
import type { ChartData, ChartOptions, ChartType } from "@/types";

const DEFAULT_COLORS = [
    "#d97706",
    "#2563eb",
    "#059669",
    "#7c3aed",
    "#dc2626",
    "#0891b2",
];

const props = withDefaults(
    defineProps<{
        type?: ChartType;
        data: ChartData;
        options?: ChartOptions;
        title?: string;
        heightClass?: string;
    }>(),
    {
        type: "line",
        heightClass: "h-64",
    },
);

const chartId = useId();
const chartContainerRef = ref<HTMLElement | null>(null);
const svgW = ref(640);
const svgH = ref(240);
const PAD = { top: 14, right: 16, bottom: 28, left: 48 };
const plotW = computed(() => Math.max(40, svgW.value - PAD.left - PAD.right));
const plotH = computed(() => Math.max(40, svgH.value - PAD.top - PAD.bottom));

let resizeObserver: ResizeObserver | null = null;

onMounted(() => {
    if (!chartContainerRef.value) return;
    resizeObserver = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (!entry) return;
        const { width, height } = entry.contentRect;
        if (width > 0) svgW.value = Math.round(width);
        if (height > 0) svgH.value = Math.round(height);
    });
    resizeObserver.observe(chartContainerRef.value);
});

onUnmounted(() => {
    resizeObserver?.disconnect();
});

const hoveredIdx = ref<number | null>(null);

const labels = computed(() => (props.data.labels ?? []).map((l) => String(l)));

const datasets = computed(() =>
    (props.data.datasets ?? []).map((ds, i) => {
        const rawColor = Array.isArray(ds.borderColor)
            ? ds.borderColor[0]
            : ds.borderColor ||
              (Array.isArray(ds.backgroundColor)
                  ? ds.backgroundColor[0]
                  : ds.backgroundColor);
        const color =
            typeof rawColor === "string" && rawColor !== "transparent"
                ? rawColor
                : DEFAULT_COLORS[i % DEFAULT_COLORS.length]!;
        const values = (ds.data ?? []).map((v) =>
            typeof v === "number" && Number.isFinite(v) ? v : null,
        );
        return {
            label: ds.label ?? `Seria ${i + 1}`,
            color,
            values,
            showLine: ds.showLine !== false,
        };
    }),
);

const getNiceStep = (range: number, targetTicks = 4): number => {
    if (range <= 0 || !Number.isFinite(range)) return 1;
    const rawStep = range / targetTicks;
    const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
    const residual = rawStep / mag;
    let niceMult = 10;
    if (residual <= 1) niceMult = 1;
    else if (residual <= 2) niceMult = 2;
    else if (residual <= 2.5) niceMult = 2.5;
    else if (residual <= 5) niceMult = 5;
    return niceMult * mag;
};

const yRange = computed(() => {
    const all = datasets.value
        .flatMap((d) => d.values)
        .filter((v): v is number => v !== null);
    if (all.length === 0) return { min: 0, max: 1, step: 0.25 };
    let min = Math.min(...all);
    let max = Math.max(...all);
    if (props.type === "bar") {
        min = Math.min(0, min);
        max = Math.max(0, max);
    }
    if (min === max) {
        if (min >= 0) {
            const top = max === 0 ? 1 : max * 1.1;
            const step = getNiceStep(top, 4);
            return { min: 0, max: Math.ceil(top / step) * step, step };
        }
        const step = getNiceStep(Math.abs(min) * 1.1, 4);
        return { min: Math.floor(min / step) * step, max: 0, step };
    }
    const rawMin = min >= 0 ? 0 : min;
    const rawMax = max <= 0 ? 0 : max;
    const step = getNiceStep(rawMax - rawMin, 4);
    const niceMin = min >= 0 ? 0 : Math.floor(min / step) * step;
    const niceMax = max <= 0 ? 0 : Math.ceil(max / step) * step;
    return { min: niceMin, max: niceMax, step };
});

const yTicks = computed(() => {
    const { min, max, step } = yRange.value;
    const count = Math.max(1, Math.round((max - min) / step));
    return Array.from({ length: count + 1 }, (_, i) => {
        const val = max - i * step;
        const y = PAD.top + (i / count) * plotH.value;
        return { val, y };
    });
});

const toX = (idx: number, total: number) => {
    if (total <= 1) return PAD.left + plotW.value / 2;
    return PAD.left + (idx / (total - 1)) * plotW.value;
};

const toY = (val: number) => {
    const { min, max } = yRange.value;
    const ratio = (val - min) / (max - min);
    return PAD.top + plotH.value - ratio * plotH.value;
};

const formatTick = (val: number) => {
    if (Math.abs(val) < 1e-9) return "0";
    if (Math.abs(val) >= 1e4 || Math.abs(val) < 1e-2) {
        return val.toExponential(1);
    }
    return Number(val.toFixed(2)).toString();
};

const xTickIndices = computed(() => {
    const n = labels.value.length;
    if (n <= 8) return Array.from({ length: n }, (_, i) => i);
    const step = Math.ceil(n / 7);
    const indices: number[] = [];
    for (let i = 0; i < n; i += step) indices.push(i);
    if (indices[indices.length - 1] !== n - 1) indices.push(n - 1);
    return indices;
});

const linePaths = computed(() =>
    datasets.value.map((ds) => {
        const pts: string[] = [];
        const n = labels.value.length;
        ds.values.forEach((v, idx) => {
            if (v !== null) {
                pts.push(`${toX(idx, n).toFixed(1)},${toY(v).toFixed(1)}`);
            }
        });
        return pts.join(" ");
    }),
);

const areaPaths = computed(() => {
    const bottomY = (PAD.top + plotH.value).toFixed(1);
    const n = labels.value.length;
    return datasets.value.map((ds) => {
        const validPts: { x: string; y: string }[] = [];
        ds.values.forEach((v, idx) => {
            if (v !== null) {
                validPts.push({
                    x: toX(idx, n).toFixed(1),
                    y: toY(v).toFixed(1),
                });
            }
        });
        if (validPts.length < 2) return "";
        const firstX = validPts[0]!.x;
        const lastX = validPts[validPts.length - 1]!.x;
        const lineStr = validPts.map((p) => `${p.x},${p.y}`).join(" ");
        return `${firstX},${bottomY} ${lineStr} ${lastX},${bottomY}`;
    });
});

const sortedLineDatasetIndices = computed(() => {
    const avgOf = (dsIdx: number) => {
        const vals = datasets.value[dsIdx]!.values.filter(
            (v): v is number => v !== null,
        );
        if (vals.length === 0) return -Infinity;
        return vals.reduce((sum, v) => sum + v, 0) / vals.length;
    };
    return datasets.value
        .map((_, idx) => idx)
        .sort((a, b) => avgOf(b) - avgOf(a));
});

const sortedLinePoints = computed(() => {
    const n = labels.value.length;
    const pts: { idx: number; dsIdx: number; val: number; color: string }[] =
        [];
    for (let idx = 0; idx < n; idx++) {
        const atIdx: {
            idx: number;
            dsIdx: number;
            val: number;
            color: string;
        }[] = [];
        datasets.value.forEach((ds, dsIdx) => {
            const val = ds.values[idx];
            if (val !== null && val !== undefined) {
                atIdx.push({ idx, dsIdx, val, color: ds.color });
            }
        });
        atIdx.sort((a, b) => b.val - a.val);
        pts.push(...atIdx);
    }
    return pts;
});

const barWidth = computed(() => {
    const n = Math.max(1, labels.value.length);
    const dsCount = Math.max(1, datasets.value.length);
    const groupW = plotW.value / n;
    return Math.max(6, Math.min(32, (groupW * 0.72) / dsCount));
});

const barX = (idx: number, dsIdx: number) => {
    const n = Math.max(1, labels.value.length);
    const dsCount = Math.max(1, datasets.value.length);
    const groupW = plotW.value / n;
    const totalBarsW = dsCount * barWidth.value + (dsCount - 1) * 3;
    const groupStart = PAD.left + idx * groupW + (groupW - totalBarsW) / 2;
    return groupStart + dsIdx * (barWidth.value + 3);
};

const barZeroY = computed(() => toY(0));
</script>

<template>
    <div
        class="border-analog-gray-light bg-analog-paper-light rounded-lg border p-4"
    >
        <div v-if="title || $slots.title" class="text-analog-gray mb-2 text-xs">
            <slot name="title">{{ title }}</slot>
        </div>

        <!-- Legend -->
        <div
            v-if="datasets.length > 0"
            class="mb-2 flex flex-wrap items-center gap-4 text-xs"
        >
            <div
                v-for="ds in datasets"
                :key="ds.label"
                class="flex items-center gap-1.5"
            >
                <span
                    class="chart-legend-dot inline-block h-2.5 w-2.5 rounded-full"
                    :style="{ backgroundColor: ds.color }"
                />
                <span class="text-analog-gray">{{ ds.label }}</span>
            </div>
        </div>

        <div
            ref="chartContainerRef"
            :class="[heightClass, 'relative w-full select-none']"
        >
            <svg
                role="img"
                :aria-label="title || 'Wykres danych'"
                :viewBox="`0 0 ${svgW} ${svgH}`"
                class="h-full w-full overflow-visible"
            >
                <title>{{ title || "Wykres danych" }}</title>
                <!-- Horizontal gridlines & Y labels -->
                <g v-for="(tick, i) in yTicks" :key="i">
                    <line
                        :x1="PAD.left"
                        :x2="svgW - PAD.right"
                        :y1="tick.y"
                        :y2="tick.y"
                        stroke="currentColor"
                        class="chart-grid-line text-analog-gray-light/70"
                        stroke-dasharray="3 3"
                        stroke-width="1"
                    />
                    <text
                        :x="PAD.left - 8"
                        :y="tick.y + 3"
                        text-anchor="end"
                        class="fill-analog-gray text-[10px]"
                    >
                        {{ formatTick(tick.val) }}
                    </text>
                </g>

                <!-- X axis labels -->
                <text
                    v-for="idx in xTickIndices"
                    :key="idx"
                    :x="
                        type === 'bar'
                            ? PAD.left +
                              (idx + 0.5) * (plotW / Math.max(1, labels.length))
                            : toX(idx, labels.length)
                    "
                    :y="svgH - 6"
                    text-anchor="middle"
                    class="fill-analog-gray text-[10px]"
                >
                    {{ labels[idx] }}
                </text>

                <!-- Gradients -->
                <defs>
                    <linearGradient
                        v-for="(ds, dsIdx) in datasets"
                        :key="`grad-${dsIdx}`"
                        :id="`chart-${chartId}-grad-${dsIdx}`"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                    >
                        <stop
                            offset="0%"
                            :stop-color="ds.color"
                            :stop-opacity="type === 'bar' ? 0.85 : 0.22"
                        />
                        <stop
                            offset="100%"
                            :stop-color="ds.color"
                            :stop-opacity="type === 'bar' ? 0.15 : 0"
                        />
                    </linearGradient>
                </defs>

                <!-- Bar chart -->
                <template v-if="type === 'bar'">
                    <g v-for="(ds, dsIdx) in datasets" :key="dsIdx">
                        <template v-for="(val, idx) in ds.values" :key="idx">
                            <rect
                                v-if="val !== null"
                                :x="barX(idx, dsIdx)"
                                :y="Math.min(toY(val), barZeroY)"
                                :width="barWidth"
                                :height="
                                    Math.max(1, Math.abs(toY(val) - barZeroY))
                                "
                                :fill="`url(#chart-${chartId}-grad-${dsIdx})`"
                                rx="3"
                                class="transition-opacity duration-150 hover:opacity-90"
                                @mouseenter="hoveredIdx = idx"
                                @mouseleave="hoveredIdx = null"
                            />
                            <text
                                v-if="val !== null"
                                :x="barX(idx, dsIdx) + barWidth / 2"
                                :y="Math.min(toY(val), barZeroY) - 4"
                                text-anchor="middle"
                                class="fill-analog-dark pointer-events-none text-[10px] font-medium tabular-nums"
                            >
                                {{ formatTick(val) }}
                            </text>
                        </template>
                    </g>
                </template>

                <!-- Line chart -->
                <template v-else>
                    <g v-for="dsIdx in sortedLineDatasetIndices" :key="`line-${dsIdx}`">
                        <template v-if="datasets[dsIdx]?.showLine">
                            <polygon
                                v-if="areaPaths[dsIdx]"
                                :points="areaPaths[dsIdx]"
                                :fill="`url(#chart-${chartId}-grad-${dsIdx})`"
                                class="pointer-events-none"
                            />
                            <polyline
                                fill="none"
                                :stroke="datasets[dsIdx]!.color"
                                stroke-width="2"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                :points="linePaths[dsIdx]"
                                class="pointer-events-none"
                            />
                        </template>
                    </g>
                    <g>
                        <circle
                            v-for="pt in sortedLinePoints"
                            :key="`${pt.dsIdx}-${pt.idx}`"
                            :cx="toX(pt.idx, labels.length)"
                            :cy="toY(pt.val)"
                            :r="hoveredIdx === pt.idx ? 4.5 : 3"
                            :fill="pt.color"
                            class="transition-[r,opacity] duration-150"
                            @mouseenter="hoveredIdx = pt.idx"
                            @mouseleave="hoveredIdx = null"
                        />
                    </g>
                </template>
            </svg>

            <!-- Hover tooltip -->
            <div
                v-if="hoveredIdx !== null && labels[hoveredIdx] !== undefined"
                class="border-analog-gray-light bg-analog-paper pointer-events-none absolute top-2 right-2 rounded-md border px-2.5 py-1.5 text-xs"
            >
                <div class="text-analog-dark mb-1 font-bold">
                    {{ labels[hoveredIdx] }}
                </div>
                <div
                    v-for="ds in datasets"
                    :key="ds.label"
                    class="flex items-center gap-1.5"
                >
                    <span
                        class="inline-block h-2 w-2 rounded-full"
                        :style="{ backgroundColor: ds.color }"
                    />
                    <span class="text-analog-gray">{{ ds.label }}:</span>
                    <span class="text-analog-dark font-semibold">
                        {{ ds.values[hoveredIdx] ?? "—" }}
                    </span>
                </div>
            </div>
        </div>
    </div>
</template>
