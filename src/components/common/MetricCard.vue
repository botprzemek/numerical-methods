<template>
    <article
        class="border-analog-gray-light bg-analog-paper-light min-w-0 rounded-lg border p-3"
    >
        <p class="text-analog-gray mb-2 truncate text-xs">
            <slot name="label" />
        </p>
        <div class="text-analog-dark truncate text-sm font-semibold">
            <slot />
        </div>
    </article>
</template>
