import { useI18n } from "@/components/providers/i18n-provider";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { ChevronDownIcon } from "lucide-react";

interface ItemsPerPageProps {
    value: number;
    onChange: (value: number) => void;
    options?: number[];
    className?: string;
}

export function ItemsPerPage({
    value,
    onChange,
    options = [5, 10, 20, 50],
    className,
}: ItemsPerPageProps) {
    const { t } = useI18n();

    return (
        <div className={cn("flex items-center gap-2", className)}>
            <span className="text-sm text-muted-foreground whitespace-nowrap">
                {t("common.items_per_page.label", { defaultValue: "Afficher" })}
                :
            </span>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="h-8">
                        {value}
                        <ChevronDownIcon className="ml-2 h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    {options.map((option) => (
                        <DropdownMenuItem
                            key={option}
                            onClick={() => onChange(option)}
                            className={value === option ? "bg-accent" : ""}
                        >
                            {option}
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>
            <span className="text-sm text-muted-foreground">
                {t("common.items_per_page.items", { defaultValue: "éléments" })}
            </span>
        </div>
    );
}
