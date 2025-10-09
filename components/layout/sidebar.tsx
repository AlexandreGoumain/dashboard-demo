"use client";

import { useI18n } from "@/components/providers/i18n-provider";
import { Button } from "@/components/ui/button";
import { mainNav, secondaryNav } from "@/lib/navigation";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NavItemComponent } from "./nav-item";

export function Sidebar() {
    const { t } = useI18n();
    const pathname = usePathname();
    const appName = process.env.NEXT_PUBLIC_APP_NAME ?? "Dashboard Demo";

    return (
        <aside className="hidden w-72 shrink-0 border-r border-sidebar-border bg-sidebar p-6 lg:flex lg:flex-col">
            <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                    <Link
                        href="/dashboard"
                        className="group inline-flex items-center gap-2 text-lg font-semibold tracking-tight text-sidebar-foreground/90 transition-colors hover:text-sidebar-foreground"
                    >
                        <span className="truncate">{appName}</span>
                    </Link>
                    <p className="mt-1 text-xs text-muted-foreground">
                        {t("layout_ui.sidebar.tagline")}
                    </p>
                </div>
            </div>

            <nav className="mt-10 space-y-8">
                <div>
                    <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {t("layout_ui.sidebar.navigation")}
                    </p>
                    <ul className="space-y-1">
                        {mainNav.map((item) => (
                            <li key={item.href}>
                                <NavItemComponent item={item} />
                            </li>
                        ))}
                    </ul>
                </div>

                <div>
                    <p className="px-1 text-xs font-medium uppercase text-muted-foreground">
                        {t("layout_ui.sidebar.resources")}
                    </p>
                    <ul className="mt-3 space-y-1">
                        {secondaryNav.map((item) => (
                            <li key={item.href}>
                                <NavItemComponent item={item} />
                            </li>
                        ))}
                    </ul>
                </div>
            </nav>

            <div className="mt-auto rounded-lg border border-sidebar-border bg-sidebar-accent p-4">
                <p className="text-sm font-medium text-sidebar-foreground">
                    {t("layout_ui.sidebar.need_help")}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                    {t("layout_ui.sidebar.support_desc")}
                </p>
                <Button
                    asChild
                    variant="secondary"
                    size="sm"
                    className="mt-4 w-full"
                >
                    <Link href="/support">
                        {t("layout_ui.sidebar.contact_support")}
                    </Link>
                </Button>
            </div>
        </aside>
    );
}
