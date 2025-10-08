"use client";

//TODO: i18n

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Search } from "lucide-react";
import { useState } from "react";

interface SearchBarProps {
    placeholder?: string;
    onSearch?: (term: string) => void;
}

export function SearchBar({
    placeholder = "Rechercher...",
    onSearch,
}: SearchBarProps) {
    const [value, setValue] = useState("");

    return (
        <form
            className="relative"
            onSubmit={(event) => {
                event.preventDefault();
                onSearch?.(value);
            }}
        >
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
                className={cn(
                    "h-9 w-64 pl-9",
                    "placeholder:text-muted-foreground/70 focus-visible:ring-1"
                )}
                value={value}
                placeholder={placeholder}
                onChange={(event) => {
                    const text = event.target.value;
                    setValue(text);
                    onSearch?.(text);
                }}
            />
        </form>
    );
}
