export interface Permission {
    id: string;
    name: string;
    description: string;
    category: string;
    icon: any;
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
