import { UserDetailView } from "@/components/users/user-detail-view";
import type { Metadata } from "next";

interface UserDetailPageProps {
    params: Promise<{
        userId: string;
    }>;
}

export const metadata: Metadata = {
    title: "Profil utilisateur | Dashboard Demo",
};

export default async function UserDetailPage({
    params,
}: UserDetailPageProps) {
    const { userId } = await params;

    return (
        <div className="space-y-6">
            <UserDetailView userId={userId} />
        </div>
    );
}
