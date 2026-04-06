import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AdminPageShell, AdminCard, Badge, AdminActionButton, AdminConfirmModal, AdminTableSkeleton } from "../components/AdminUI";
import { useUsers } from "../hooks/admin.hooks";
import Pagination from "../../../components/Pagination";

const AdminUsersPage: React.FC = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [confirmSuspendUser, setConfirmSuspendUser] = useState<{ id: string; name: string } | null>(null);
  const { items, total, loading, error, query, setQuery, suspendUser, activateUser } = useUsers();

  const applyFilters = () => setQuery({ ...query, page: 1, search: search || undefined });

  return (
    <AdminPageShell
      title="Users"
      subtitle="Manage travellers, merchants, and admins"
      actions={
        <div className="flex items-center gap-2">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search users" className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm" />
          <AdminActionButton onClick={applyFilters} variant="primary">Filter</AdminActionButton>
        </div>
      }
    >
      {loading && <AdminTableSkeleton rows={6} cols={5} />}
      {error && !loading && <AdminCard className="p-4 text-rose-600">{error}</AdminCard>}

      {!loading && !error && (
        <>
          <AdminCard className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-slate-500 uppercase text-xs tracking-wide">
                  <tr>
                    <th className="px-4 py-3 text-left">User</th>
                    <th className="px-4 py-3 text-left">Roles</th>
                    <th className="px-4 py-3 text-left">Status</th>
                    <th className="px-4 py-3 text-left">Created</th>
                    <th className="px-4 py-3 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((user, index) => (
                    <tr key={user.id} className={`${index % 2 === 0 ? "bg-white" : "bg-slate-50/50"} border-t border-slate-100`}>
                      <td className="px-4 py-4">
                        <div className="font-semibold text-slate-900">{user.name}</div>
                        <div className="text-slate-500">{user.email}</div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap gap-2">
                          {user.isTraveller && <Badge tone="green">Traveller</Badge>}
                          {user.isMerchant && <Badge tone="indigo">Merchant</Badge>}
                          {user.isAdmin && <Badge tone="yellow">Admin</Badge>}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <Badge tone={user.status === "active" ? "green" : "red"}>{user.status}</Badge>
                      </td>
                      <td className="px-4 py-4 text-slate-500">{new Date(user.createdAt).toLocaleDateString()}</td>
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap gap-2">
                          <AdminActionButton onClick={() => navigate(`/admin/users/${user.id}`)} variant="secondary">Details</AdminActionButton>
                          {user.status === "active" ? (
                            <AdminActionButton onClick={() => setConfirmSuspendUser({ id: user.id, name: user.name })} variant="danger">Suspend</AdminActionButton>
                          ) : (
                            <AdminActionButton onClick={() => activateUser(user.id)} variant="success">Activate</AdminActionButton>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {items.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-10 text-center text-slate-500">No users found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-3 border-t border-slate-100 text-sm text-slate-500">Total users: {total}</div>
          </AdminCard>

          <Pagination
            currentPage={query.page || 1}
            totalItems={total}
            itemsPerPage={query.limit || 10}
            onPageChange={(page) => setQuery({ ...query, page })}
            loading={loading}
          />

          <AdminConfirmModal
            isOpen={!!confirmSuspendUser}
            title="Suspend Traveller"
            message={confirmSuspendUser ? `Are you sure you want to suspend ${confirmSuspendUser.name}?` : ""}
            confirmLabel="Suspend"
            tone="danger"
            onConfirm={async () => {
              if (!confirmSuspendUser) return;
              await suspendUser(confirmSuspendUser.id);
              setConfirmSuspendUser(null);
            }}
            onCancel={() => setConfirmSuspendUser(null)}
          />
        </>
      )}
    </AdminPageShell>
  );
};

export default AdminUsersPage;
