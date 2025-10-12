"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import type { Role } from "./types";
import {
    Edit,
    Eye,
    MoreVertical,
    Shield,
    Trash2,
    Users,
} from "lucide-react";

interface RoleCardProps {
    role: Role;
    onView: (role: Role) => void;
    onEdit: (role: Role) => void;
    onDelete?: (role: Role) => void;
    canManage?: boolean;
}

export function RoleCard({
    role,
    onView,
    onEdit,
    onDelete,
    canManage = true,
}: RoleCardProps) {
    const isSystemRole = ["Admin", "Manager", "Utilisateur"].includes(
        role.name
    );
    const isSuperNamed = role.name.toLowerCase().includes("super");

    return (
        <Card className="group transition-all hover:border-primary/50 hover:shadow-lg">
            <CardHeader>
                <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                        <div
                            className={cn(
                                "mt-0.5 rounded-lg p-2",
                                role.name === "Admin"
                                    ? "bg-destructive/10 text-destructive"
                                    : role.name === "Manager"
                                      ? "bg-primary/10 text-primary"
                                      : "bg-muted text-muted-foreground"
                            )}
                        >
                            <Shield className="h-4 w-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <CardTitle className="flex items-center gap-2 text-lg">
                                <span className="truncate">{role.name}</span>
                                {isSystemRole && (
                                    <Badge variant="secondary" className="text-xs">
                                        Systeme
                                    </Badge>
                                )}
                            </CardTitle>
                            <CardDescription className="mt-1 line-clamp-2">
                                {role.description}
                            </CardDescription>
                        </div>
                    </div>
                    {canManage ? (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon-sm"
                                    className="opacity-0 transition-opacity group-hover:opacity-100"
                                >
                                    <MoreVertical className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => onView(role)}>
                                    <Eye className="mr-2 h-4 w-4" />
                                    Voir les details
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => onEdit(role)}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Modifier
                                </DropdownMenuItem>
                                {onDelete && !isSuperNamed && (
                                    <>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem
                                            onClick={() => onDelete(role)}
                                            className="text-destructive focus:text-destructive"
                                        >
                                            <Trash2 className="mr-2 h-4 w-4" />
                                            Supprimer
                                        </DropdownMenuItem>
                                    </>
                                )}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    ) : null}
                </div>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <p className="text-xs text-muted-foreground">
                                Utilisateurs
                            </p>
                            <div className="flex items-center gap-2">
                                <Users className="h-3.5 w-3.5 text-muted-foreground" />
                                <span className="text-sm font-semibold">
                                    {role.userCount}
                                </span>
                            </div>
                        </div>
                        <div className="space-y-1">
                            <p className="text-xs text-muted-foreground">
                                Permissions
                            </p>
                            <div className="flex items-center gap-2">
                                <Shield className="h-3.5 w-3.5 text-muted-foreground" />
                                <span className="text-sm font-semibold">
                                    {role.permissions.length}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <p className="text-xs text-muted-foreground">
                            Categories d&apos;acces
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                            {Array.from(
                                new Set(role.permissions.map((p) => p.category))
                            ).map((category) => (
                                <Badge key={category} variant="outline" className="text-xs">
                                    {category}
                                </Badge>
                            ))}
                        </div>
                    </div>

                    <div
                        className={cn(
                            "pt-2",
                            canManage ? "flex gap-2" : "flex"
                        )}
                    >
                        <Button
                            variant={canManage ? "outline" : "default"}
                            size="sm"
                            className={canManage ? "flex-1" : "w-full"}
                            onClick={() => onView(role)}
                        >
                            <Eye className="mr-1.5 h-3.5 w-3.5" />
                            Details
                        </Button>
                        {canManage ? (
                            <Button
                                variant="default"
                                size="sm"
                                className="flex-1"
                                onClick={() => onEdit(role)}
                            >
                                <Edit className="mr-1.5 h-3.5 w-3.5" />
                                Modifier
                            </Button>
                        ) : null}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
