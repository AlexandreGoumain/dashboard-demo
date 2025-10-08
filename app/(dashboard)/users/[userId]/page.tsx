import { UserDetailView } from "@/components/users/user-detail-view";
import type { Metadata } from "next";

interface UserDetailPageProps {
    params: {
        userId: string;
    };
}

export const metadata: Metadata = {
    title: "Profil utilisateur | Dashboard Demo",
};

export default function UserDetailPage({ params }: UserDetailPageProps) {
    return (
        <div className="space-y-6">
            <UserDetailView userId={params.userId} />
        </div>
    );
}
