"use client";

import { InstanceSwitcher } from "@/components/layout/instance-switcher";
import { useI18n } from "@/components/providers/i18n-provider";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
    filterNavigationByRole,
    mainNav,
    secondaryNav,
} from "@/lib/navigation";
import { useAuth } from "@/hooks/use-auth";
import { Menu } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

export function MobileSidebar() {
    const { t } = useI18n();
    const [open, setOpen] = useState(false);
    const { user } = useAuth();
    const appName = process.env.NEXT_PUBLIC_APP_NAME ?? "Dashboard Demo";

    const filteredMainNav = useMemo(
        () => filterNavigationByRole(mainNav, user?.role),
        [user?.role]
    );
    const filteredSecondaryNav = useMemo(
        () => filterNavigationByRole(secondaryNav, user?.role),
        [user?.role]
    );

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden">
                    <Menu className="h-5 w-5" />
                    <span className="sr-only">
                        {t("layout_ui.mobile_sidebar.open_nav")}
                    </span>
                </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-0 bg-sidebar">
                <div className="flex h-16 items-center border-b border-sidebar-border px-6">
                    <Link
                        href="/dashboard"
                        className="text-lg font-semibold text-sidebar-foreground/90"
                    >
                        {appName}
                    </Link>
                </div>
                <div className="border-b border-sidebar-border px-6 py-4">
                    <InstanceSwitcher variant="sidebar" />
                </div>
                <div className="space-y-4 p-6">
                    <div>
                        <p className="px-1 text-xs font-medium uppercase text-muted-foreground">
                            {t("layout_ui.mobile_sidebar.navigation")}
                        </p>
                        <ul className="mt-3 space-y-1">
                            {filteredMainNav.map((item) => (
                                <li key={item.href}>
                                    <Link
                                        href={item.href}
                                        className="group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                                        onClick={() => setOpen(false)}
                                    >
                                        <item.icon className="h-4 w-4 text-muted-foreground group-hover:text-sidebar-accent-foreground" />
                                        {item.title}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div>
                        <p className="px-1 text-xs font-medium uppercase text-muted-foreground">
                            {t("layout_ui.mobile_sidebar.resources")}
                        </p>
                        <ul className="mt-3 space-y-1">
                            {filteredSecondaryNav.map((item) => (
                                <li key={item.href}>
                                    <Link
                                        href={item.href}
                                        className="group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                                        onClick={() => setOpen(false)}
                                    >
                                        <item.icon className="h-4 w-4 text-muted-foreground group-hover:text-sidebar-accent-foreground" />
                                        {item.title}
                                        {item.badge ? (
                                            <span className="ml-auto inline-flex h-5 items-center rounded-full bg-secondary px-2 text-[10px] font-semibold">
                                                {item.badge}
                                            </span>
                                        ) : null}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}
