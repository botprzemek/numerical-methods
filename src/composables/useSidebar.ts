import { ref, watchEffect } from "vue";

const DEFAULT_SIDEBAR_WIDTH = 320;
const MIN_SIDEBAR_WIDTH = 220;
const MAX_SIDEBAR_WIDTH = 520;

export function useSidebar() {
    const sidebarWidth = ref(DEFAULT_SIDEBAR_WIDTH);
    const isSidebarCollapsed = ref(false);

    const handleResize = (newWidth: number) => {
        sidebarWidth.value = Math.min(
            MAX_SIDEBAR_WIDTH,
            Math.max(MIN_SIDEBAR_WIDTH, Math.round(newWidth)),
        );
    };

    const resetSidebarWidth = () => {
        sidebarWidth.value = DEFAULT_SIDEBAR_WIDTH;
    };

    const toggleSidebar = () => {
        isSidebarCollapsed.value = !isSidebarCollapsed.value;
    };

    watchEffect(() => {
        document.documentElement.style.setProperty(
            "--sidebar-width",
            `${sidebarWidth.value}px`,
        );
        document.body.classList.toggle(
            "sidebar-collapsed",
            isSidebarCollapsed.value,
        );
    });

    return {
        sidebarWidth,
        isSidebarCollapsed,
        handleResize,
        resetSidebarWidth,
        toggleSidebar,
    };
}
