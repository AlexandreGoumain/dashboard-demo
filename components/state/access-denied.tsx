"use client";

import { ShieldAlert } from "lucide-react";
import type { ReactNode } from "react";

interface AccessDeniedProps {
    title?: string;
    description?: ReactNode;
}

export function AccessDenied({
    title = "Acces restreint",
    description = "Vous n'avez pas les permissions necessaires pour consulter ce contenu.",
}: AccessDeniedProps) {
    return (
        <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-destructive/20 bg-destructive/5 px-6 py-12 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                <ShieldAlert className="h-7 w-7" />
            </div>
            <div className="space-y-2">
                <h2 className="text-lg font-semibold">{title}</h2>
                <p className="text-sm text-muted-foreground">{description}</p>
            </div>
        </div>
    );
}

