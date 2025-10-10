import { useI18n } from "@/components/providers/i18n-provider";
import { ButtonGroupItem, ButtonGroupRoot } from "@/components/ui/button-group";
import { cn } from "@/lib/utils";
import { GridIcon, ListIcon } from "lucide-react";

interface ViewToggleProps {
    view: "list" | "grid";
    onViewChange: (view: "list" | "grid") => void;
    className?: string;
}

export function ViewToggle({ view, onViewChange, className }: ViewToggleProps) {
    const { t } = useI18n();

    return (
        <ButtonGroupRoot className={cn("inline-flex", className)}>
            <ButtonGroupItem
                active={view === "list"}
                onClick={() => onViewChange("list")}
                className="h-8 px-3 data-[active]:bg-background data-[active]:shadow-sm"
            >
                <ListIcon className="h-4 w-4" />
                <span className="ml-2 hidden sm:inline">
                    {t("common.view.list", { defaultValue: "Liste" })}
                </span>
            </ButtonGroupItem>
            <ButtonGroupItem
                active={view === "grid"}
                onClick={() => onViewChange("grid")}
                className="h-8 px-3 data-[active]:bg-background data-[active]:shadow-sm"
            >
                <GridIcon className="h-4 w-4" />
                <span className="ml-2 hidden sm:inline">
                    {t("common.view.grid", { defaultValue: "Cartes" })}
                </span>
            </ButtonGroupItem>
        </ButtonGroupRoot>
    );
}
