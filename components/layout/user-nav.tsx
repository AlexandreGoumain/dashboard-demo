"use client";

import { useI18n } from "@/components/providers/i18n-provider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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

interface UserNavProps {
    user: User | null;
    onSignOut?: () => void;
}

export function UserNav({ user, onSignOut }: UserNavProps) {
    const { t } = useI18n();

    const initials = user?.name
        ?.split(" ")
        .map((part) => part.charAt(0).toUpperCase())
        .join("")
        .slice(0, 2);

    const avatarSrc = user?.avatarUrl ?? user?.avatar ?? "";

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 rounded-full hover:bg-accent hover:text-accent-foreground"
                >
                    <Avatar className="h-9 w-9">
                        {avatarSrc ? (
                            <AvatarImage
                                src={avatarSrc}
                                alt={user?.name ?? ""}
                            />
                        ) : null}
                        <AvatarFallback>{initials ?? "ME"}</AvatarFallback>
                    </Avatar>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-64" align="end" forceMount>
                <DropdownMenuLabel>
                    <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                            <AvatarImage
                                src={avatarSrc}
                                alt={user?.name ?? ""}
                            />
                            <AvatarFallback>{initials ?? "ME"}</AvatarFallback>
                        </Avatar>
                        <div>
                            <p className="text-sm font-medium leading-tight">
                                {user?.name ??
                                    t("layout_ui.user_nav.user_fallback")}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                {user?.email ?? "email@example.com"}
                            </p>
                        </div>
                    </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                    <a href="/settings">{t("layout_ui.user_nav.settings")}</a>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                    <a href="/settings/profile">
                        {t("layout_ui.user_nav.profile")}
                    </a>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                    <a href="/support">{t("layout_ui.user_nav.support")}</a>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                    className="text-destructive focus:text-destructive"
                    onSelect={(event) => {
                        event.preventDefault();
                        onSignOut?.();
                    }}
                >
                    {t("layout_ui.user_nav.sign_out")}
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
