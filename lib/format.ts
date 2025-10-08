const locale = process.env.NEXT_PUBLIC_LOCALE ?? "fr-FR";

export function formatCurrency(value: number, currency: string = "EUR") {
    return new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
    }).format(value);
}

export function formatNumber(value: number) {
    return new Intl.NumberFormat(locale).format(value);
}

export function formatPercent(
    value: number,
    options: Intl.NumberFormatOptions = {}
) {
    return new Intl.NumberFormat(locale, {
        style: "percent",
        maximumFractionDigits: 1,
        ...options,
    }).format(value / 100);
}
//TODO: i18n
export function formatDate(
    value: string | Date,
    options?: Intl.DateTimeFormatOptions
) {
    const date = typeof value === "string" ? new Date(value) : value;
    return new Intl.DateTimeFormat(locale, {
        year: "numeric",
        month: "short",
        day: "2-digit",
        ...options,
    }).format(date);
}

export function trendClass(value: number) {
    if (value > 0) return "text-emerald-500";
    if (value < 0) return "text-rose-500";
    return "text-muted-foreground";
}
