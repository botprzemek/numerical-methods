<template>
    <div
        class="border-analog-gray-light bg-analog-paper-light rounded-lg border p-3"
    >
        <span class="text-analog-gray mb-2 block text-xs">
            <slot name="label" />
        </span>
        <div class="text-analog-dark text-sm font-semibold">
            <slot />
        </div>
    </div>
</template>
