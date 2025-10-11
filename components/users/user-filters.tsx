import { useI18n } from "@/components/providers/i18n-provider";
import { Button } from "@/components/ui/button";
import { ButtonGroupItem, ButtonGroupRoot } from "@/components/ui/button-group";
import { Input } from "@/components/ui/input";
import type { UserRole } from "@/types";
import { Plus } from "lucide-react";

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
    const { t } = useI18n();
    return (
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-1 flex-col gap-3 md:flex-row">
                <Input
                    placeholder={t("users_ui.filters.search_placeholder")}
                    value={search}
                    onChange={(event) => onSearchChange(event.target.value)}
                    className="h-9 md:w-72"
                />
                <ButtonGroupRoot>
                    <ButtonGroupItem
                        active={role === "ALL"}
                        onClick={() => onRoleChange("ALL")}
                    >
                        {t("users_ui.filters.all")}
                    </ButtonGroupItem>
                    <ButtonGroupItem
                        active={role === "ADMIN"}
                        onClick={() => onRoleChange("ADMIN")}
                    >
                        {t("users_ui.filters.admins")}
                    </ButtonGroupItem>
                    <ButtonGroupItem
                        active={role === "SUPER"}
                        onClick={() => onRoleChange("SUPER")}
                    >
                        {t("users_ui.filters.super")}
                    </ButtonGroupItem>
                    <ButtonGroupItem
                        active={role === "USER"}
                        onClick={() => onRoleChange("USER")}
                    >
                        {t("users_ui.filters.users")}
                    </ButtonGroupItem>
                </ButtonGroupRoot>
            </div>
            <Button onClick={onCreate} className="h-9 md:w-auto">
                <Plus className="mr-2 h-4 w-4" />{" "}
                {t("users_ui.filters.new_user")}
            </Button>
        </div>
    );
}
