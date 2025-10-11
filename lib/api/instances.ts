import { api } from "@/lib/api/client";
import type { ApiItemResponse, ProjectInstance } from "@/types";

export async function fetchSuperInstances() {
    const { data } = await api.get<ApiItemResponse<ProjectInstance[]>>(
        "/instances/super"
    );

    return data.data;
}
