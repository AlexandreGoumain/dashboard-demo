"use client";

import React from "react";

type MessageValue = string | Messages;
type Messages = { [key: string]: MessageValue };

type I18nContextValue = {
    locale: string;
    setLocale: (locale: string) => void;
    t: (key: string, options?: { defaultValue?: string }) => string;
};

const I18nContext = React.createContext<I18nContextValue | undefined>(
    undefined
);

// Statically import known locale bundles; extend as needed
import enAnalyticsUi from "@/locales/en/analytics-ui.json";
import enCommon from "@/locales/en/common.json";
import enLayoutUi from "@/locales/en/layout-ui.json";
import enProductsUi from "@/locales/en/products-ui.json";
import enUsersUi from "@/locales/en/users-ui.json";
import frAnalyticsUi from "@/locales/fr/analytics-ui.json";
import frCommon from "@/locales/fr/common.json";
import frLayoutUi from "@/locales/fr/layout-ui.json";
import frProductsUi from "@/locales/fr/products-ui.json";
import frUsersUi from "@/locales/fr/users-ui.json";

const BUNDLES: Record<string, Messages> = {
    fr: {
        common: frCommon,
        analytics_ui: frAnalyticsUi,
        layout_ui: frLayoutUi,
        products_ui: frProductsUi,
        users_ui: frUsersUi,
    },
    en: {
        common: enCommon,
        analytics_ui: enAnalyticsUi,
        layout_ui: enLayoutUi,
        products_ui: enProductsUi,
        users_ui: enUsersUi,
    },
};

function getFromPath(obj: Messages, path: string): string | undefined {
    const parts = path.split(".");
    let current: MessageValue | undefined = obj;
    for (const part of parts) {
        if (
            typeof current === "object" &&
            current !== null &&
            part in current
        ) {
            current = (current as Messages)[part];
        } else {
            return undefined;
        }
    }
    return typeof current === "string" ? current : undefined;
}

export function I18nProvider({
    children,
    defaultLocale = "fr",
}: {
    children: React.ReactNode;
    defaultLocale?: string;
}) {
    const [locale, setLocale] = React.useState<string>(defaultLocale);

    // Initialize from localStorage or <html lang>
    React.useEffect(() => {
        if (typeof document === "undefined") return;
        try {
            const stored = window.localStorage.getItem("locale");
            if (stored) {
                setLocale(stored);
                document.documentElement.lang = stored;
                return;
            }
        } catch {}
        const htmlLang = document.documentElement.lang;
        if (htmlLang && htmlLang !== locale) setLocale(htmlLang);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Persist locale and reflect on <html lang>
    React.useEffect(() => {
        if (typeof document === "undefined") return;
        document.documentElement.lang = locale;
        try {
            window.localStorage.setItem("locale", locale);
        } catch {}
        try {
            const oneYear = 60 * 60 * 24 * 365;
            document.cookie = `locale=${locale}; path=/; max-age=${oneYear}`;
        } catch {}
    }, [locale]);

    const t = React.useCallback(
        (key: string, options?: { defaultValue?: string }) => {
            const messages = BUNDLES[locale] ?? BUNDLES[defaultLocale] ?? {};
            const value = getFromPath(messages, key);
            if (typeof value === "string") return value;
            return options?.defaultValue ?? key;
        },
        [locale, defaultLocale]
    );

    const value = React.useMemo<I18nContextValue>(
        () => ({ locale, setLocale, t }),
        [locale, t]
    );

    return (
        <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
    );
}

export function useI18n() {
    const ctx = React.useContext(I18nContext);
    if (!ctx) throw new Error("useI18n must be used within I18nProvider");
    return ctx;
}
