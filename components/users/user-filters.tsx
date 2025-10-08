import { Button } from "@/components/ui/button";
import { ButtonGroupItem, ButtonGroupRoot } from "@/components/ui/button-group";
import { Input } from "@/components/ui/input";
import type { UserRole } from "@/types";
import { Plus } from "lucide-react";

//TODO: i18n

interface UserFiltersProps {
    search: string;
    onSearchChange: (value: string) => void;
    role: "ALL" | UserRole;
    onRoleChange: (value: "ALL" | UserRole) => void;
    onCreate: () => void;
}

export function UserFilters({
    search,
    onSearchChange,
    role,
    onRoleChange,
    onCreate,
}: UserFiltersProps) {
    return (
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-1 flex-col gap-3 md:flex-row">
                <Input
                    placeholder="Rechercher un utilisateur"
                    value={search}
                    onChange={(event) => onSearchChange(event.target.value)}
                    className="h-9 md:w-72"
                />
                <ButtonGroupRoot>
                    <ButtonGroupItem
                        active={role === "ALL"}
                        onClick={() => onRoleChange("ALL")}
                    >
                        Tous
                    </ButtonGroupItem>
                    <ButtonGroupItem
                        active={role === "ADMIN"}
                        onClick={() => onRoleChange("ADMIN")}
                    >
                        Admins
                    </ButtonGroupItem>
                    <ButtonGroupItem
                        active={role === "USER"}
                        onClick={() => onRoleChange("USER")}
                    >
                        Utilisateurs
                    </ButtonGroupItem>
                </ButtonGroupRoot>
            </div>
            <Button onClick={onCreate} className="h-9 md:w-auto">
                <Plus className="mr-2 h-4 w-4" /> Nouvel utilisateur
            </Button>
        </div>
    );
}
