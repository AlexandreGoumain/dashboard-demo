"use client";

import { Badge } from "@/components/ui/badge";
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@/components/ui/collapsible";
import type { NavItem } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

interface NavItemComponentProps {
    item: NavItem;
    isSubItem?: boolean;
    level?: number;
}

export function NavItemComponent({
    item,
    isSubItem = false,
    level = 0,
}: NavItemComponentProps) {
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(() => {
        // Ouvrir automatiquement si l'URL actuelle correspond à un sous-élément
        if (item.children) {
            return item.children.some(
                (child) =>
                    pathname === child.href ||
                    pathname.startsWith(`${child.href}/`)
            );
        }
        return false;
    });

    // Logique améliorée : exact match ou sub-route (sauf pour /dashboard)
    const isExactMatch = pathname === item.href;
    const isSubRoute =
        pathname.startsWith(`${item.href}/`) && item.href !== "/dashboard";
    const active = isExactMatch || isSubRoute;

    // Vérifier si un sous-élément est actif
    const hasActiveChild = item.children?.some((child) => {
        const childIsExactMatch = pathname === child.href;
        const childIsSubRoute = pathname.startsWith(`${child.href}/`);
        return childIsExactMatch || childIsSubRoute;
    });

    const paddingLeft = isSubItem ? `${level * 12 + 12}px` : "12px";

    if (item.children && item.children.length > 0) {
        return (
            <Collapsible open={isOpen} onOpenChange={setIsOpen}>
                <CollapsibleTrigger asChild>
                    <button
                        className={cn(
                            "group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring",
                            isSubItem
                                ? active || hasActiveChild
                                    ? "bg-sidebar-accent text-sidebar-accent-foreground ring-1 ring-sidebar-ring/20"
                                    : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                                : active || hasActiveChild
                                ? "text-sidebar-foreground"
                                : "text-muted-foreground hover:text-sidebar-foreground"
                        )}
                        style={{ paddingLeft }}
                    >
                        <item.icon
                            className={cn(
                                "h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-110",
                                isSubItem
                                    ? active || hasActiveChild
                                        ? "text-sidebar-accent-foreground"
                                        : "text-muted-foreground group-hover:text-sidebar-accent-foreground"
                                    : active || hasActiveChild
                                    ? "text-sidebar-foreground"
                                    : "text-muted-foreground group-hover:text-sidebar-foreground"
                            )}
                        />
                        <span className="flex-1 truncate text-left">
                            {item.title}
                        </span>
                        <ChevronRight
                            className={cn(
                                "h-4 w-4 shrink-0 transition-transform duration-200",
                                isOpen ? "rotate-90" : "",
                                isSubItem
                                    ? active || hasActiveChild
                                        ? "text-sidebar-accent-foreground"
                                        : "text-muted-foreground group-hover:text-sidebar-accent-foreground"
                                    : active || hasActiveChild
                                    ? "text-sidebar-foreground"
                                    : "text-muted-foreground group-hover:text-sidebar-foreground"
                            )}
                        />
                    </button>
                </CollapsibleTrigger>
                <CollapsibleContent className="space-y-1">
                    {item.children.map((child) => (
                        <NavItemComponent
                            key={child.href}
                            item={child}
                            isSubItem={true}
                            level={level + 1}
                        />
                    ))}
                </CollapsibleContent>
            </Collapsible>
        );
    }

    return (
        <Link
            href={item.href}
            className={cn(
                "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring",
                isSubItem
                    ? active
                        ? "bg-sidebar-accent text-sidebar-accent-foreground ring-1 ring-sidebar-ring/20"
                        : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                    : active
                    ? "text-sidebar-foreground"
                    : "text-muted-foreground hover:text-sidebar-foreground"
            )}
            aria-current={active ? "page" : undefined}
            style={{ paddingLeft }}
        >
            <item.icon
                className={cn(
                    "h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-110",
                    isSubItem
                        ? active
                            ? "text-sidebar-accent-foreground"
                            : "text-muted-foreground group-hover:text-sidebar-accent-foreground"
                        : active
                        ? "text-sidebar-foreground"
                        : "text-muted-foreground group-hover:text-sidebar-foreground"
                )}
            />
            <span className="truncate">{item.title}</span>
            {item.badge ? (
                <Badge variant="secondary" className="ml-auto text-xs">
                    {item.badge}
                </Badge>
            ) : null}
        </Link>
    );
}
