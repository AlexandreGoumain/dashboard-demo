"use client";

import { useI18n } from "@/components/providers/i18n-provider";
import { Badge } from "@/components/ui/badge";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/use-auth";
import { useInstance } from "@/hooks/use-instance";
import { cn } from "@/lib/utils";
import {
    ArrowRight,
    Building2,
    Check,
    Loader2,
    Plus,
    Search,
    Sparkles,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import * as React from "react";

interface TemplateOption {
    id: string;
    name: string;
    description: string;
    values: {
        name: string;
        industry: string;
        region: string;
        plan: string;
    };
}

export default function SelectBusinessPage() {
    const router = useRouter();
    const { t } = useI18n();
    const { user, isLoading: authLoading } = useAuth();
    const {
        instances,
        activeInstance,
        selectInstance,
        createInstance,
        isSuper,
        ready,
    } = useInstance();

    const [isSubmitting, setSubmitting] = React.useState(false);
    const [formError, setFormError] = React.useState<string | null>(null);
    const [formValues, setFormValues] = React.useState({
        name: "",
        industry: "",
        region: "",
        plan: "",
    });
    const [searchTerm, setSearchTerm] = React.useState("");
    const [selectedTemplateId, setSelectedTemplateId] =
        React.useState<string | null>(null);
    const [activeTab, setActiveTab] =
        React.useState<"select" | "create">("select");

    const templates = React.useMemo<TemplateOption[]>(
        () => [
            {
                id: "retail",
                name: t("layout_ui.instance_switcher.template_retail_name", {
                    defaultValue: "Local retail concept",
                }),
                description: t(
                    "layout_ui.instance_switcher.template_retail_description",
                    {
                        defaultValue:
                            "Perfect for boutiques or physical stores that need inventory reporting.",
                    }
                ),
                values: {
                    name: "Boutique Lumiere",
                    industry: "Retail",
                    region: "FR",
                    plan: "Growth",
                },
            },
            {
                id: "ecommerce",
                name: t(
                    "layout_ui.instance_switcher.template_ecommerce_name",
                    {
                        defaultValue: "Digital commerce brand",
                    }
                ),
                description: t(
                    "layout_ui.instance_switcher.template_ecommerce_description",
                    {
                        defaultValue:
                            "Use for online businesses with marketing automation and analytics.",
                    }
                ),
                values: {
                    name: "Nova Online",
                    industry: "E-commerce",
                    region: "EU",
                    plan: "Enterprise",
                },
            },
            {
                id: "hospitality",
                name: t(
                    "layout_ui.instance_switcher.template_hospitality_name",
                    {
                        defaultValue: "Hospitality and services",
                    }
                ),
                description: t(
                    "layout_ui.instance_switcher.template_hospitality_description",
                    {
                        defaultValue:
                            "Great for cafes, restaurants, or service businesses rolling out multiple sites.",
                    }
                ),
                values: {
                    name: "Cafe Horizon",
                    industry: "Food & Beverage",
                    region: "CA",
                    plan: "Starter",
                },
            },
        ],
        [t]
    );

    const sortedInstances = React.useMemo(() => {
        const parseTime = (value?: string | null) => {
            if (!value) return 0;
            const parsed = new Date(value);
            const timestamp = parsed.getTime();
            return Number.isNaN(timestamp) ? 0 : timestamp;
        };

        return [...instances].sort((a, b) => {
            const aTime = parseTime(a.createdAt ?? null);
            const bTime = parseTime(b.createdAt ?? null);
            return bTime - aTime;
        });
    }, [instances]);

    const filteredInstances = React.useMemo(() => {
        const trimmed = searchTerm.trim().toLowerCase();
        if (!trimmed) {
            return sortedInstances;
        }

        return sortedInstances.filter((instance) => {
            const haystack = [
                instance.name,
                instance.industry,
                instance.plan,
                instance.region,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();
            return haystack.includes(trimmed);
        });
    }, [sortedInstances, searchTerm]);

    const formatInstanceAge = React.useCallback(
        (createdAt?: string | null) => {
            if (!createdAt) {
                return t("layout_ui.instance_switcher.added_recently", {
                    defaultValue: "Recently added",
                });
            }

            const parsed = new Date(createdAt);
            if (Number.isNaN(parsed.getTime())) {
                return t("layout_ui.instance_switcher.added_recently", {
                    defaultValue: "Recently added",
                });
            }

            const timeAgo = formatDistanceToNow(parsed, { addSuffix: true });
            return t("layout_ui.instance_switcher.added_time_ago", {
                defaultValue: "Added {time}",
            }).replace("{time}", timeAgo);
        },
        [t]
    );

    const handleFieldChange = React.useCallback(
        (key: keyof typeof formValues, value: string) => {
            setFormValues((prev) => ({
                ...prev,
                [key]: value,
            }));
            setSelectedTemplateId(null);
        },
        [setSelectedTemplateId]
    );

    const applyTemplate = React.useCallback(
        (template: TemplateOption) => {
            setFormValues({ ...template.values });
            setSelectedTemplateId(template.id);
            setFormError(null);
        },
        [setFormError, setFormValues, setSelectedTemplateId]
    );

    React.useEffect(() => {
        if (!authLoading && !user) {
            router.replace("/login");
        }
    }, [authLoading, user, router]);

    React.useEffect(() => {
        if (!authLoading && user && user.role !== "SUPER") {
            router.replace("/dashboard");
        }
    }, [authLoading, user, router]);

    React.useEffect(() => {
        if (
            !authLoading &&
            ready &&
            instances.length === 0 &&
            activeTab !== "create"
        ) {
            setActiveTab("create");
        }
    }, [activeTab, authLoading, instances.length, ready]);

    const handleSelect = React.useCallback(
        (instanceId: string) => {
            selectInstance(instanceId);
            router.replace("/dashboard");
        },
        [selectInstance, router]
    );

    const handleSubmit = React.useCallback(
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
            setFormError(null);
            setFormValues({
                name: "",
                industry: "",
                region: "",
                plan: "",
            });
            setSelectedTemplateId(null);
            router.replace("/dashboard");
        },
        [
            createInstance,
            formValues,
            router,
            setFormError,
            setFormValues,
            setSelectedTemplateId,
            t,
        ]
    );

    const isLoading =
        authLoading || !ready || (user?.role === "SUPER" && !isSuper);

    const creationStep = {
        title: t("layout_ui.instance_switcher.step_create_title", {
            defaultValue: "Step 1 · Create your business",
        }),
        description: t("layout_ui.instance_switcher.step_create_description", {
            defaultValue:
                "Pick a template to pre-fill the form with the best practices for your use case.",
        }),
    };

    if (isLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
        );
    }

    return (
        <div className="flex min-h-screen flex-col bg-muted/40 px-4 py-10">
            <div className="mx-auto w-full max-w-5xl space-y-8">
                <div className="space-y-3 text-center">
                    <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                        <Sparkles className="h-3.5 w-3.5" />
                        {t("layout_ui.instance_switcher.hero_chip", {
                            defaultValue: "Super admin workspace",
                        })}
                    </div>
                    <h1 className="text-3xl font-semibold tracking-tight">
                        {t("layout_ui.instance_switcher.select_title", {
                            defaultValue: "Select a business",
                        })}
                    </h1>
                    <p className="mx-auto max-w-2xl text-sm text-muted-foreground">
                        {t(
                            "layout_ui.instance_switcher.select_description_enhanced",
                            {
                                defaultValue:
                                    "Choose an existing workspace or create a new business to unlock tailored dashboards and reports.",
                            }
                        )}
                    </p>
                </div>

                <Tabs
                    value={activeTab}
                    onValueChange={(value) => {
                        if (value === "select" || value === "create") {
                            setActiveTab(value);
                        }
                    }}
                    className="space-y-6"
                >
                    <div className="flex justify-center">
                        <TabsList>
                            <TabsTrigger value="select">
                                {t("layout_ui.instance_switcher.tabs_select", {
                                    defaultValue: "Choose business",
                                })}
                            </TabsTrigger>
                            <TabsTrigger value="create">
                                {t("layout_ui.instance_switcher.tabs_create", {
                                    defaultValue: "Create business",
                                })}
                            </TabsTrigger>
                        </TabsList>
                    </div>

                    <TabsContent value="select" className="space-y-6">
                        <div className="grid gap-6 lg:grid-cols-5">
                            <Card className="lg:col-span-3">
                                <CardHeader className="space-y-2">
                                    <CardTitle>
                                        {t("layout_ui.instance_switcher.existing_title", {
                                            defaultValue: "Your businesses",
                                        })}
                                    </CardTitle>
                                    <CardDescription>
                                        {t(
                                            "layout_ui.instance_switcher.existing_description_enhanced",
                                            {
                                                defaultValue:
                                                    "Search and activate a workspace to start managing it right away.",
                                            }
                                        )}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                        <Input
                                            value={searchTerm}
                                            onChange={(event) =>
                                                setSearchTerm(event.target.value)
                                            }
                                            placeholder={t(
                                                "layout_ui.instance_switcher.search_placeholder",
                                                {
                                                    defaultValue:
                                                        "Search by name, industry, plan, or region",
                                                }
                                            )}
                                            className="pl-9"
                                        />
                                    </div>

                                    {filteredInstances.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-muted bg-muted/20 px-6 py-10 text-center">
                                            <Building2 className="h-8 w-8 text-muted-foreground" />
                                            <p className="text-sm font-medium text-muted-foreground">
                                                {t("layout_ui.instance_switcher.empty", {
                                                    defaultValue: "No business",
                                                })}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {t(
                                                    "layout_ui.instance_switcher.empty_helper",
                                                    {
                                                        defaultValue:
                                                            "Start by creating your first business to populate this list.",
                                                    }
                                                )}
                                            </p>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={() => setActiveTab("create")}
                                                className="mt-2 inline-flex items-center gap-1"
                                            >
                                                {t(
                                                    "layout_ui.instance_switcher.empty_cta",
                                                    {
                                                        defaultValue:
                                                            "Create your first business",
                                                    }
                                                )}
                                                <ArrowRight className="h-3.5 w-3.5" />
                                            </Button>
                                        </div>
                                    ) : (
                                        <div className="space-y-2">
                                            {filteredInstances.map((instance) => {
                                                const isActive =
                                                    activeInstance?.id === instance.id;
                                                const industryLabel =
                                                    instance.industry ??
                                                    t(
                                                        "layout_ui.instance_switcher.unknown_industry",
                                                        {
                                                            defaultValue:
                                                                "Industry to define",
                                                        }
                                                    );
                                                const regionLabel =
                                                    instance.region ??
                                                    t(
                                                        "layout_ui.instance_switcher.unknown_region",
                                                        {
                                                            defaultValue:
                                                                "Region to define",
                                                        }
                                                    );
                                                const planLabel =
                                                    instance.plan ??
                                                    t(
                                                        "layout_ui.instance_switcher.default_plan",
                                                        {
                                                            defaultValue: "Standard plan",
                                                        }
                                                    );
                                                return (
                                                    <button
                                                        key={instance.id}
                                                        type="button"
                                                        onClick={() => handleSelect(instance.id)}
                                                        className={cn(
                                                            "w-full rounded-xl border bg-background px-4 py-4 text-left transition hover:border-primary hover:bg-primary/5",
                                                            isActive &&
                                                                "border-primary bg-primary/10 shadow-sm"
                                                        )}
                                                    >
                                                        <div className="flex items-start gap-4">
                                                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                                                                <Building2 className="h-5 w-5 text-primary" />
                                                            </div>
                                                            <div className="flex-1 space-y-2">
                                                                <div className="flex flex-wrap items-center gap-2">
                                                                    <p className="text-base font-semibold">
                                                                        {instance.name}
                                                                    </p>
                                                                    {isActive ? (
                                                                        <Badge
                                                                            variant="secondary"
                                                                            className="text-xs"
                                                                        >
                                                                            {t(
                                                                                "layout_ui.instance_switcher.active_badge",
                                                                                {
                                                                                    defaultValue:
                                                                                        "Active",
                                                                                }
                                                                            )}
                                                                        </Badge>
                                                                    ) : null}
                                                                </div>
                                                                <div className="flex flex-wrap gap-2 text-xs">
                                                                    <Badge variant="outline">
                                                                        {industryLabel}
                                                                    </Badge>
                                                                    <Badge variant="outline">
                                                                        {planLabel}
                                                                    </Badge>
                                                                    <Badge variant="outline">
                                                                        {regionLabel}
                                                                    </Badge>
                                                                </div>
                                                                <p className="text-xs text-muted-foreground">
                                                                    {formatInstanceAge(
                                                                        instance.createdAt
                                                                    )}
                                                                </p>
                                                            </div>
                                                            <ArrowRight className="mt-1 h-4 w-4 text-muted-foreground" />
                                                        </div>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>

                            <Card className="lg:col-span-2">
                                {activeInstance ? (
                                    <>
                                        <CardHeader className="space-y-1">
                                            <CardTitle>
                                                {t(
                                                    "layout_ui.instance_switcher.active_title",
                                                    {
                                                        defaultValue: "Currently active",
                                                    }
                                                )}
                                            </CardTitle>
                                            <CardDescription>
                                                {t(
                                                    "layout_ui.instance_switcher.active_description",
                                                    {
                                                        defaultValue:
                                                            "You will keep working in this workspace until you switch to another business.",
                                                    }
                                                )}
                                            </CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-4">
                                            <div className="flex items-start gap-3 rounded-lg border bg-background px-4 py-3">
                                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                                                    <Building2 className="h-5 w-5 text-primary" />
                                                </div>
                                                <div className="space-y-1">
                                                    <p className="font-semibold">
                                                        {activeInstance.name}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {t(
                                                            "layout_ui.instance_switcher.meta",
                                                            {
                                                                defaultValue:
                                                                    "{industry} - {plan}",
                                                            }
                                                        )
                                                            .replace(
                                                                "{industry}",
                                                                activeInstance.industry ??
                                                                    t(
                                                                        "layout_ui.instance_switcher.unknown_industry",
                                                                        {
                                                                            defaultValue:
                                                                                "Unknown industry",
                                                                        }
                                                                    )
                                                            )
                                                            .replace(
                                                                "{plan}",
                                                                activeInstance.plan ??
                                                                    t(
                                                                        "layout_ui.instance_switcher.default_plan",
                                                                        {
                                                                            defaultValue:
                                                                                "Standard plan",
                                                                        }
                                                                    )
                                                            )}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                                                <Badge variant="outline">
                                                    {activeInstance.region ??
                                                        t(
                                                            "layout_ui.instance_switcher.unknown_region",
                                                            {
                                                                defaultValue:
                                                                    "Region to define",
                                                            }
                                                        )}
                                                </Badge>
                                                <Badge variant="outline">
                                                    {formatInstanceAge(activeInstance.createdAt)}
                                                </Badge>
                                            </div>
                                        </CardContent>
                                        <CardFooter>
                                            <Button
                                                type="button"
                                                variant="secondary"
                                                className="inline-flex items-center gap-2"
                                                onClick={() => router.replace("/dashboard")}
                                            >
                                                {t(
                                                    "layout_ui.instance_switcher.active_action",
                                                    {
                                                        defaultValue:
                                                            "Continue to dashboard",
                                                    }
                                                )}
                                                <ArrowRight className="h-4 w-4" />
                                            </Button>
                                        </CardFooter>
                                    </>
                                ) : (
                                    <>
                                        <CardHeader className="space-y-1">
                                            <CardTitle>
                                                {t(
                                                    "layout_ui.instance_switcher.tips_title",
                                                    {
                                                        defaultValue:
                                                            "Craft the perfect workspace",
                                                    }
                                                )}
                                            </CardTitle>
                                            <CardDescription>
                                                {t(
                                                    "layout_ui.instance_switcher.tips_description",
                                                    {
                                                        defaultValue:
                                                            "Define the right business profile to unlock accurate metrics, roles, and automations.",
                                                    }
                                                )}
                                            </CardDescription>
                                        </CardHeader>
                                        <CardContent>
                                            <ul className="space-y-3 text-sm text-muted-foreground">
                                                <li className="flex items-start gap-2">
                                                    <Check className="mt-0.5 h-4 w-4 text-primary" />
                                                    <span>
                                                        {t(
                                                            "layout_ui.instance_switcher.tips_item_templates",
                                                            {
                                                                defaultValue:
                                                                    "Use templates to pre-fill the most common configurations.",
                                                            }
                                                        )}
                                                    </span>
                                                </li>
                                                <li className="flex items-start gap-2">
                                                    <Check className="mt-0.5 h-4 w-4 text-primary" />
                                                    <span>
                                                        {t(
                                                            "layout_ui.instance_switcher.tips_item_details",
                                                            {
                                                                defaultValue:
                                                                    "Add the region and industry so dashboards and reports feel personal.",
                                                            }
                                                        )}
                                                    </span>
                                                </li>
                                                <li className="flex items-start gap-2">
                                                    <Check className="mt-0.5 h-4 w-4 text-primary" />
                                                    <span>
                                                        {t(
                                                            "layout_ui.instance_switcher.tips_item_roles",
                                                            {
                                                                defaultValue:
                                                                    "Invite your team after creation to collaborate instantly.",
                                                            }
                                                        )}
                                                    </span>
                                                </li>
                                            </ul>
                                        </CardContent>
                                        <CardFooter>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                className="inline-flex items-center gap-2"
                                                onClick={() => setActiveTab("create")}
                                            >
                                                {t(
                                                    "layout_ui.instance_switcher.tips_action",
                                                    {
                                                        defaultValue:
                                                            "Create a new business",
                                                    }
                                                )}
                                                <ArrowRight className="h-4 w-4" />
                                            </Button>
                                        </CardFooter>
                                    </>
                                )}
                            </Card>
                        </div>
                    </TabsContent>
                    <TabsContent value="create" className="space-y-6">
                        {instances.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-primary/40 bg-primary/5 p-4 shadow-sm sm:p-6">
                                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="flex items-start gap-3">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                                            1
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-sm font-semibold">
                                                {creationStep.title}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {creationStep.description}
                                            </p>
                                        </div>
                                    </div>
                                    <Badge variant="secondary" className="w-fit uppercase tracking-wide">
                                        {t("layout_ui.instance_switcher.step_current_label", {
                                            defaultValue: "Current step",
                                        })}
                                    </Badge>
                                </div>
                            </div>
                        ) : null}
                        <div className="grid gap-6 lg:grid-cols-5">
                            <form
                                onSubmit={handleSubmit}
                                className="space-y-0 lg:col-span-3"
                                noValidate
                            >
                                <Card>
                                    <CardHeader className="space-y-2">
                                        <CardTitle>
                                            {t("layout_ui.instance_switcher.create_title", {
                                                defaultValue: "Create a business",
                                            })}
                                        </CardTitle>
                                        <CardDescription>
                                            {t(
                                                "layout_ui.instance_switcher.create_description_enhanced",
                                                {
                                                    defaultValue:
                                                        "Fill in the details so we can tailor analytics, automation, and permissions for this workspace.",
                                                }
                                            )}
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        {selectedTemplateId ? (
                                            <div className="flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-xs text-primary">
                                                <Sparkles className="h-4 w-4" />
                                                {t(
                                                    "layout_ui.instance_switcher.template_active",
                                                    {
                                                        defaultValue:
                                                            "Template applied. Adjust any field before creating.",
                                                    }
                                                )}
                                            </div>
                                        ) : null}
                                        <div className="space-y-2">
                                            <Label htmlFor="business-name">
                                                {t(
                                                    "layout_ui.instance_switcher.name_label",
                                                    {
                                                        defaultValue: "Business name",
                                                    }
                                                )}
                                            </Label>
                                            <Input
                                                id="business-name"
                                                autoComplete="organization"
                                                placeholder="Acme Corp"
                                                value={formValues.name}
                                                onChange={(event) =>
                                                    handleFieldChange(
                                                        "name",
                                                        event.target.value
                                                    )
                                                }
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="business-industry">
                                                {t(
                                                    "layout_ui.instance_switcher.industry_label",
                                                    {
                                                        defaultValue:
                                                            "Industry (optional)",
                                                    }
                                                )}
                                            </Label>
                                            <Input
                                                id="business-industry"
                                                autoComplete="organization-title"
                                                placeholder="Retail"
                                                value={formValues.industry}
                                                onChange={(event) =>
                                                    handleFieldChange(
                                                        "industry",
                                                        event.target.value
                                                    )
                                                }
                                            />
                                        </div>
                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <div className="space-y-2">
                                                <Label htmlFor="business-region">
                                                    {t(
                                                        "layout_ui.instance_switcher.region_label",
                                                        {
                                                            defaultValue:
                                                                "Region (optional)",
                                                        }
                                                    )}
                                                </Label>
                                                <Input
                                                    id="business-region"
                                                    autoComplete="country-name"
                                                    placeholder="FR"
                                                    value={formValues.region}
                                                    onChange={(event) =>
                                                        handleFieldChange(
                                                            "region",
                                                            event.target.value
                                                        )
                                                    }
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="business-plan">
                                                    {t(
                                                        "layout_ui.instance_switcher.plan_label",
                                                        {
                                                            defaultValue:
                                                                "Plan (optional)",
                                                        }
                                                    )}
                                                </Label>
                                                <Input
                                                    id="business-plan"
                                                    placeholder="Growth"
                                                    value={formValues.plan}
                                                    onChange={(event) =>
                                                        handleFieldChange(
                                                            "plan",
                                                            event.target.value
                                                        )
                                                    }
                                                />
                                            </div>
                                        </div>
                                        {formError ? (
                                            <p className="text-sm text-destructive">
                                                {formError}
                                            </p>
                                        ) : null}
                                    </CardContent>
                                    <CardFooter className="flex flex-wrap items-center justify-between gap-3">
                                        <p className="text-xs text-muted-foreground">
                                            {t(
                                                "layout_ui.instance_switcher.create_helper",
                                                {
                                                    defaultValue:
                                                        "You can edit these details later from the workspace settings.",
                                                }
                                            )}
                                        </p>
                                        <Button
                                            type="submit"
                                            disabled={isSubmitting}
                                            className="inline-flex items-center gap-2"
                                        >
                                            {isSubmitting ? (
                                                <>
                                                    <Loader2 className="h-4 w-4 animate-spin" />
                                                    {t(
                                                        "layout_ui.instance_switcher.create_action",
                                                        { defaultValue: "Create" }
                                                    )}
                                                </>
                                            ) : (
                                                <>
                                                    <Plus className="h-4 w-4" />
                                                    {t(
                                                        "layout_ui.instance_switcher.create_action",
                                                        { defaultValue: "Create" }
                                                    )}
                                                </>
                                            )}
                                        </Button>
                                    </CardFooter>
                                </Card>
                            </form>
                            <div className="space-y-6 lg:col-span-2">
                                <Card>
                                    <CardHeader className="space-y-2">
                                        <CardTitle>
                                            {t(
                                                "layout_ui.instance_switcher.templates_title",
                                                {
                                                    defaultValue:
                                                        "Start from a template",
                                                }
                                            )}
                                        </CardTitle>
                                        <CardDescription>
                                            {t(
                                                "layout_ui.instance_switcher.templates_description",
                                                {
                                                    defaultValue:
                                                        "Pick a scenario and we'll pre-fill the form for you.",
                                                }
                                            )}
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-2">
                                        {templates.map((template) => {
                                            const isSelected =
                                                selectedTemplateId === template.id;
                                            return (
                                                <button
                                                    key={template.id}
                                                    type="button"
                                                    onClick={() => applyTemplate(template)}
                                                    className={cn(
                                                        "w-full rounded-lg border bg-background px-4 py-3 text-left transition hover:border-primary hover:bg-primary/5",
                                                        isSelected &&
                                                            "border-primary bg-primary/10"
                                                    )}
                                                >
                                                    <div className="flex items-start justify-between gap-3">
                                                        <div className="space-y-1">
                                                            <p className="font-medium">
                                                                {template.name}
                                                            </p>
                                                            <p className="text-xs text-muted-foreground">
                                                                {template.description}
                                                            </p>
                                                        </div>
                                                        {isSelected ? (
                                                            <Check className="h-4 w-4 text-primary" />
                                                        ) : (
                                                            <ArrowRight className="h-4 w-4 text-muted-foreground" />
                                                        )}
                                                    </div>
                                                    <div className="mt-3 flex flex-wrap gap-2 text-xs">
                                                        <Badge variant="outline">
                                                            {template.values.industry}
                                                        </Badge>
                                                        <Badge variant="outline">
                                                            {template.values.plan}
                                                        </Badge>
                                                        <Badge variant="outline">
                                                            {template.values.region}
                                                        </Badge>
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardHeader className="space-y-1">
                                        <CardTitle>
                                            {t(
                                                "layout_ui.instance_switcher.preview_title",
                                                {
                                                    defaultValue: "Your draft",
                                                }
                                            )}
                                        </CardTitle>
                                        <CardDescription>
                                            {t(
                                                "layout_ui.instance_switcher.preview_description",
                                                {
                                                    defaultValue:
                                                        "This is how the business will appear to your team.",
                                                }
                                            )}
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="rounded-lg border bg-background px-4 py-3">
                                            <div className="flex items-start gap-3">
                                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                                                    <Building2 className="h-5 w-5 text-primary" />
                                                </div>
                                                <div className="space-y-1">
                                                    <p className="font-semibold">
                                                        {formValues.name.trim() ||
                                                            t(
                                                                "layout_ui.instance_switcher.preview_name_placeholder",
                                                                {
                                                                    defaultValue:
                                                                        "New business name",
                                                                }
                                                            )}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {[
                                                            formValues.industry.trim() ||
                                                                t(
                                                                    "layout_ui.instance_switcher.preview_industry_placeholder",
                                                                    {
                                                                        defaultValue:
                                                                            "Industry pending",
                                                                    }
                                                                ),
                                                            formValues.plan.trim() ||
                                                                t(
                                                                    "layout_ui.instance_switcher.preview_plan_placeholder",
                                                                    {
                                                                        defaultValue:
                                                                            "Plan pending",
                                                                    }
                                                                ),
                                                        ].join(" - ")}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted-foreground">
                                                <Badge variant="outline">
                                                    {formValues.region.trim() ||
                                                        t(
                                                            "layout_ui.instance_switcher.preview_region_placeholder",
                                                            {
                                                                defaultValue:
                                                                    "Region pending",
                                                            }
                                                        )}
                                                </Badge>
                                            </div>
                                        </div>
                                        <ul className="space-y-2 text-xs text-muted-foreground">
                                            <li className="flex items-start gap-2">
                                                <Sparkles className="mt-0.5 h-3.5 w-3.5 text-primary" />
                                                <span>
                                                    {t(
                                                        "layout_ui.instance_switcher.preview_tip_customize",
                                                        {
                                                            defaultValue:
                                                                "Customize the name to match the exact business entity your team recognises.",
                                                        }
                                                    )}
                                                </span>
                                            </li>
                                            <li className="flex items-start gap-2">
                                                <Sparkles className="mt-0.5 h-3.5 w-3.5 text-primary" />
                                                <span>
                                                    {t(
                                                        "layout_ui.instance_switcher.preview_tip_multiple",
                                                        {
                                                            defaultValue:
                                                                "Create multiple businesses to switch contexts instantly from the dashboard.",
                                                        }
                                                    )}
                                                </span>
                                            </li>
                                        </ul>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}
