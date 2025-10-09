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

type Messages = Record<string, any>;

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

function getFromPath(obj: Messages, path: string): any {
    return path
        .split(".")
        .reduce(
            (acc: any, part: string) => (acc != null ? acc[part] : undefined),
            obj
        );
}

export function getBundles(locale: string) {
    return BUNDLES[locale] ?? BUNDLES.fr;
}

export function tServer(
    locale: string,
    key: string,
    options?: { defaultValue?: string }
) {
    const messages = getBundles(locale);
    const value = getFromPath(messages, key);
    if (typeof value === "string") return value;
    return options?.defaultValue ?? key;
}
