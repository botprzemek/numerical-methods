<template>
    <div
        class="border-analog-gray-light bg-analog-paper-light overflow-x-auto rounded-lg border"
    >
        <table class="min-w-full text-left text-xs whitespace-nowrap">
            <thead
                v-if="$slots.header"
                class="border-analog-gray-light bg-analog-bg border-b"
            >
                <tr>
                    <slot name="header" />
                </tr>
            </thead>
            <tbody class="divide-analog-gray-light divide-y tabular-nums">
                <slot />
            </tbody>
        </table>
    </div>
</template>
