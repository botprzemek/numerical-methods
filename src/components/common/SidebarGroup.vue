<script setup lang="ts">
import Folder from "@/components/icons/Folder.vue";
import FolderOpen from "@/components/icons/FolderOpen.vue";

defineProps<{
    title: string;
    disabled?: boolean;
}>();

const open = defineModel<boolean>({ default: false });
</script>

<template>
    <li>
        <header>
            <button
                type="button"
                :title="title"
                :disabled="disabled"
                :aria-expanded="disabled ? false : open"
                class="flex w-full cursor-pointer items-center justify-start gap-2 py-2 disabled:cursor-not-allowed disabled:opacity-45"
                @click="!disabled && (open = !open)"
            >
                <Folder class="text-analog-dark shrink-0" />
                <span class="text-analog-dark truncate text-sm">{{
                    title
                }}</span>
            </button>
        </header>

        <div
            :class="[
                'grid transition-[grid-template-rows] duration-200 ease-out',
                open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
            ]"
        >
            <div class="min-h-0 overflow-hidden">
                <ul class="grid gap-1">
                    <slot />
                </ul>
            </div>
        </div>
    </li>
</template>
