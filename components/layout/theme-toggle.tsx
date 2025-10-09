"use client";

import { useI18n } from "@/components/providers/i18n-provider";
import { Button } from "@/components/ui/button";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export function ThemeToggle() {
    const { theme, setTheme } = useTheme();
    const isDark = theme === "dark";
    const { t } = useI18n();

    return (
        <Button
            variant="ghost"
            size="icon"
            aria-label={t("layout_ui.theme_toggle.aria_label")}
            onClick={() => setTheme(isDark ? "light" : "dark")}
        >
            <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">
                {t("layout_ui.theme_toggle.aria_label")}
            </span>
        </Button>
    );
}
