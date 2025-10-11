"use client";

import { useI18n } from "@/components/providers/i18n-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useInstance } from "@/hooks/use-instance";
import {
    AlertCircle,
    Building2,
    Check,
    ChevronsUpDown,
    Loader2,
    Plus,
} from "lucide-react";
import * as React from "react";

interface InstanceSwitcherProps {
    variant?: "compact" | "sidebar";
}

export function InstanceSwitcher({
    variant = "compact",
}: InstanceSwitcherProps) {
    const { t } = useI18n();
    const {
        instances,
        activeInstance,
        selectInstance,
        createInstance,
        isSuper,
        ready,
        error: instanceError,
    } = useInstance();

    const [isDialogOpen, setDialogOpen] = React.useState(false);
    const [isSubmitting, setSubmitting] = React.useState(false);
    const [formError, setFormError] = React.useState<string | null>(null);
    const [formValues, setFormValues] = React.useState({
        name: "",
        industry: "",
        region: "",
        plan: "",
    });

    const handleDialogClose = React.useCallback((open: boolean) => {
        setDialogOpen(open);
        if (!open) {
            setFormValues({
                name: "",
                industry: "",
                region: "",
                plan: "",
            });
            setFormError(null);
            setSubmitting(false);
        }
    }, []);

    const handleCreateSubmit = React.useCallback(
        (event: React.FormEvent<HTMLFormElement>) => {
            event.preventDefault();
            const trimmedName = formValues.name.trim();
            if (!trimmedName) {
                setFormError(
                    t("layout_ui.instance_switcher.name_required", {
                        defaultValue: "Enter a business name.",
                    })
                );
                return;
            }
            setSubmitting(true);
            const created = createInstance({
                name: trimmedName,
                industry: formValues.industry.trim()
                    ? formValues.industry.trim()
                    : undefined,
                region: formValues.region.trim()
                    ? formValues.region.trim()
                    : undefined,
                plan: formValues.plan.trim()
                    ? formValues.plan.trim()
                    : undefined,
            });
            setSubmitting(false);
            if (!created) {
                setFormError(
                    t("layout_ui.instance_switcher.create_error", {
                        defaultValue: "Unable to create the business.",
                    })
                );
                return;
            }
            setFormValues({
                name: "",
                industry: "",
                region: "",
                plan: "",
            });
            setFormError(null);
            setDialogOpen(false);
        },
        [createInstance, formValues, t]
    );

    const renderCreateDialog = () => (
        <Dialog open={isDialogOpen} onOpenChange={handleDialogClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        {t("layout_ui.instance_switcher.create_title", {
                            defaultValue: "Create a business",
                        })}
                    </DialogTitle>
                    <DialogDescription>
                        {t("layout_ui.instance_switcher.create_description", {
                            defaultValue:
                                "Add a business to manage from your dashboard.",
                        })}
                    </DialogDescription>
                </DialogHeader>
                <form
                    className="space-y-4"
                    onSubmit={handleCreateSubmit}
                    id="instance-create-form"
                >
                    <div className="space-y-2">
                        <Label htmlFor="instance-name">
                            {t("layout_ui.instance_switcher.name_label", {
                                defaultValue: "Business name",
                            })}
                        </Label>
                        <Input
                            id="instance-name"
                            value={formValues.name}
                            onChange={(event) =>
                                setFormValues((prev) => ({
                                    ...prev,
                                    name: event.target.value,
                                }))
                            }
                            placeholder="Acme Corp"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="instance-industry">
                            {t("layout_ui.instance_switcher.industry_label", {
                                defaultValue: "Industry (optional)",
                            })}
                        </Label>
                        <Input
                            id="instance-industry"
                            value={formValues.industry}
                            onChange={(event) =>
                                setFormValues((prev) => ({
                                    ...prev,
                                    industry: event.target.value,
                                }))
                            }
                            placeholder="Retail"
                        />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="instance-region">
                                {t("layout_ui.instance_switcher.region_label", {
                                    defaultValue: "Region (optional)",
                                })}
                            </Label>
                            <Input
                                id="instance-region"
                                value={formValues.region}
                                onChange={(event) =>
                                    setFormValues((prev) => ({
                                        ...prev,
                                        region: event.target.value,
                                    }))
                                }
                                placeholder="FR"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="instance-plan">
                                {t("layout_ui.instance_switcher.plan_label", {
                                    defaultValue: "Plan (optional)",
                                })}
                            </Label>
                            <Input
                                id="instance-plan"
                                value={formValues.plan}
                                onChange={(event) =>
                                    setFormValues((prev) => ({
                                        ...prev,
                                        plan: event.target.value,
                                    }))
                                }
                                placeholder="Growth"
                            />
                        </div>
                    </div>
                    {formError ? (
                        <p className="text-sm text-destructive">{formError}</p>
                    ) : null}
                </form>
                <DialogFooter className="gap-2 sm:space-x-0">
                    <Button
                        variant="outline"
                        type="button"
                        onClick={() => handleDialogClose(false)}
                    >
                        {t("layout_ui.instance_switcher.cancel", {
                            defaultValue: "Cancel",
                        })}
                    </Button>
                    <Button
                        type="submit"
                        form="instance-create-form"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                {t(
                                    "layout_ui.instance_switcher.create_action",
                                    {
                                        defaultValue: "Create",
                                    }
                                )}
                            </>
                        ) : (
                            t("layout_ui.instance_switcher.create_action", {
                                defaultValue: "Create",
                            })
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );

    if (!ready && isSuper) {
        return null;
    }

    if (!instances.length) {
        if (isSuper) {
            return (
                <>
                    <Button
                        variant="outline"
                        size={variant === "sidebar" ? "default" : "sm"}
                        className={
                            variant === "sidebar"
                                ? "w-full justify-center"
                                : "flex items-center gap-2"
                        }
                        onClick={() => setDialogOpen(true)}
                    >
                        <Plus className="h-4 w-4" />
                        {t("layout_ui.instance_switcher.quick_create", {
                            defaultValue: "Create a business",
                        })}
                    </Button>
                    {renderCreateDialog()}
                </>
            );
        }

        return (
            <Badge
                variant="outline"
                className={
                    variant === "sidebar"
                        ? "flex w-full items-center gap-2 justify-start"
                        : "inline-flex items-center gap-1.5"
                }
            >
                <Building2 className="h-3.5 w-3.5" />
                <span className="truncate">
                    {t("layout_ui.instance_switcher.empty", {
                        defaultValue: "No business",
                    })}
                </span>
            </Badge>
        );
    }

    const active = activeInstance ?? instances[0];

    if (!isSuper) {
        return (
            <>
                <Badge
                    variant="outline"
                    className={
                        variant === "sidebar"
                            ? "flex w-full items-center gap-2 justify-start"
                            : "inline-flex items-center gap-1.5"
                    }
                >
                    <Building2 className="h-3.5 w-3.5" />
                    <span className="truncate">{active.name}</span>
                </Badge>
                {instanceError ? (
                    <div className="mt-2 flex items-start gap-2 text-xs text-destructive">
                        <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span className="leading-snug">{instanceError}</span>
                    </div>
                ) : null}
            </>
        );
    }

    const triggerClassName =
        variant === "sidebar"
            ? "w-full justify-between"
            : "h-9 items-center gap-2";

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button
                        variant="outline"
                        size="sm"
                        className={`flex ${triggerClassName}`}
                    >
                        <Building2 className="h-4 w-4" />
                        <span className="min-w-0 flex-1 truncate text-left">
                            {active.name}
                        </span>
                        <ChevronsUpDown className="h-3 w-3 text-muted-foreground" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                    align={variant === "sidebar" ? "start" : "end"}
                    className="w-64"
                >
                    <DropdownMenuLabel>
                        {t("layout_ui.instance_switcher.label", {
                            defaultValue: "Instances",
                        })}
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {instances.map((instance) => {
                        const isActive = instance.id === active.id;
                        const line = t("layout_ui.instance_switcher.meta", {
                            defaultValue: "{industry} - {plan}",
                        })
                            .replace(
                                "{industry}",
                                instance.industry ??
                                    t(
                                        "layout_ui.instance_switcher.unknown_industry",
                                        {
                                            defaultValue: "Unknown industry",
                                        }
                                    )
                            )
                            .replace(
                                "{plan}",
                                instance.plan ??
                                    t(
                                        "layout_ui.instance_switcher.default_plan",
                                        {
                                            defaultValue: "Standard plan",
                                        }
                                    )
                            );

                        return (
                            <DropdownMenuItem
                                key={instance.id}
                                onSelect={(event) => {
                                    event.preventDefault();
                                    if (!isActive) {
                                        selectInstance(instance.id);
                                    }
                                }}
                                className="flex items-start gap-2"
                            >
                                <Check
                                    className={`mt-0.5 h-3.5 w-3.5 ${
                                        isActive ? "opacity-100" : "opacity-0"
                                    }`}
                                />
                                <div className="flex flex-col">
                                    <span className="text-sm font-medium">
                                        {instance.name}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                        {line}
                                    </span>
                                </div>
                            </DropdownMenuItem>
                        );
                    })}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                        onSelect={(event) => {
                            event.preventDefault();
                            setDialogOpen(true);
                        }}
                        className="flex items-center gap-2 text-primary"
                    >
                        <Plus className="h-3.5 w-3.5" />
                        {t("layout_ui.instance_switcher.create", {
                            defaultValue: "Create business",
                        })}
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
            {instanceError ? (
                <div className="mt-2 flex items-start gap-2 text-xs text-destructive">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span className="leading-snug">{instanceError}</span>
                </div>
            ) : null}
            {renderCreateDialog()}
        </>
    );
}
