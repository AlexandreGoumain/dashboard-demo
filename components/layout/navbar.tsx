"use client";

//TODO: i18n

import { MobileSidebar } from "@/components/layout/mobile-sidebar";
import { SearchBar } from "@/components/layout/search-bar";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { UserNav } from "@/components/layout/user-nav";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { User } from "@/types";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Bell } from "lucide-react";

interface NavbarProps {
    user: User | null;
    onSignOut?: () => void;
}

export function Navbar({ user, onSignOut }: NavbarProps) {
    const today = format(new Date(), "EEEE d MMMM yyyy", { locale: fr });

    return (
        <header className="sticky top-0 z-20 border-b border-border bg-background/70 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="flex h-16 items-center justify-between gap-4 px-4 md:px-6">
                <div className="flex items-center gap-4">
                    <div className="lg:hidden">
                        <MobileSidebar />
                    </div>
                    <div className="hidden flex-col md:flex">
                        <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                            {process.env.NEXT_PUBLIC_APP_NAME ??
                                "Dashboard Demo"}
                        </span>
                        <span className="text-base font-semibold text-foreground">
                            {today}
                        </span>
                    </div>
                    <div className="hidden md:block">
                        <SearchBar placeholder="Rechercher un utilisateur, produit, activité..." />
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="relative hover:bg-accent hover:text-accent-foreground"
                                aria-label="Notifications"
                            >
                                <Bell className="h-4 w-4" />
                                <Badge
                                    variant="destructive"
                                    className="absolute right-1 top-1 h-4 min-w-[1rem] rounded-full px-1 text-[10px] leading-none shadow-sm"
                                >
                                    3
                                </Badge>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-72">
                            <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem asChild>
                                <a href="#">Nouvelles commandes reçues</a>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                                <a href="#">2 avis en attente</a>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                                <a href="#">Mise à jour disponible</a>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem asChild>
                                <a
                                    href="/notifications"
                                    className="w-full text-center"
                                >
                                    Voir tout
                                </a>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                    <ThemeToggle />
                    <UserNav user={user} onSignOut={onSignOut} />
                </div>
            </div>
        </header>
    );
}
