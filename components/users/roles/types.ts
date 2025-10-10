export interface Permission {
    id: string;
    name: string;
    description: string;
    category: string;
    icon: LucideIcon;
}

export interface Role {
    id: string;
    name: string;
    description: string;
    permissions: Permission[];
    userCount: number;
    createdAt: string;
}

export interface RoleFormData {
    name: string;
    description: string;
    permissions: string[];
}
import type { LucideIcon } from "lucide-react";
