import React from "react";
import { useParams } from "react-router-dom";
import { AdminPageShell, AdminCard, StatCard, Badge, AdminCardsSkeleton } from "../components/AdminUI";
import { useUserDetails } from "../hooks/admin.hooks";

const AdminUserDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { data, loading, error } = useUserDetails(id);

  if (loading) {
    return (
      <AdminPageShell title="User Details" subtitle="Review a user's profile and activity counts">
        <div className="space-y-4">
          <AdminCard className="p-6">
            <div className="h-7 w-60 rounded bg-slate-200 animate-pulse" />
            <div className="mt-3 h-4 w-72 rounded bg-slate-200 animate-pulse" />
            <div className="mt-4 h-4 w-64 rounded bg-slate-200 animate-pulse" />
          </AdminCard>
          <AdminCardsSkeleton cards={3} />
        </div>
      </AdminPageShell>
    );
  }

  if (error) {
    return (
      <AdminPageShell title="User Details" subtitle="Review a user's profile and activity counts">
        <AdminCard className="p-4 text-rose-600">{error}</AdminCard>
      </AdminPageShell>
    );
  }

  if (!data) {
    return (
      <AdminPageShell title="User Details" subtitle="Review a user's profile and activity counts">
        <AdminCard className="p-6 text-slate-500">User not found.</AdminCard>
      </AdminPageShell>
    );
  }

  return (
    <AdminPageShell title="User Details" subtitle="Review a user's profile and activity counts">
      <div className="space-y-6">
        <AdminCard className="p-6">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">{data.profile.name}</h2>
              <p className="text-slate-500 mt-1">{data.profile.email}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {data.profile.isTraveller && <Badge tone="green">Traveller</Badge>}
                {data.profile.isMerchant && <Badge tone="indigo">Merchant</Badge>}
                {data.profile.isAdmin && <Badge tone="yellow">Admin</Badge>}
                <Badge tone={data.profile.status === "active" ? "green" : "red"}>{data.profile.status}</Badge>
              </div>
            </div>
            <div className="text-sm text-slate-500">
              <div>{data.profile.contactNumber || "No contact number"}</div>
              <div>Created {new Date(data.profile.createdAt).toLocaleDateString()}</div>
              {data.profile.merchantProfile && <div className="mt-1 font-semibold text-slate-700">Merchant: {data.profile.merchantProfile.businessName}</div>}
            </div>
          </div>
        </AdminCard>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard label="Bookings" value={data.bookingsCount} tone="indigo" />
          <StatCard label="Locks" value={data.locksCount} tone="emerald" />
          <StatCard label="Posts" value={data.postsCount} tone="amber" />
        </div>
      </div>
    </AdminPageShell>
  );
};

export default AdminUserDetailsPage;
