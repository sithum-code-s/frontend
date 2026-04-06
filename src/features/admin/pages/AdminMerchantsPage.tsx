import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AdminPageShell, AdminCard, Badge, AdminActionButton, AdminConfirmModal, AdminTableSkeleton } from "../components/AdminUI";
import { useMerchants } from "../hooks/admin.hooks";
import type { MerchantVerificationStatus } from "../types/admin.types";
import Pagination from "../../../components/Pagination";

const AdminMerchantsPage: React.FC = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [verificationStatus, setVerificationStatus] = useState<MerchantVerificationStatus | "">("");
  const [confirmUnverifyMerchant, setConfirmUnverifyMerchant] = useState<{ id: string; name: string } | null>(null);
  const { items, total, loading, error, query, setQuery, verifyMerchant, unverifyMerchant } = useMerchants();

  const applyFilters = () => {
    setQuery({ ...query, page: 1, search: search || undefined, verificationStatus: verificationStatus || undefined });
  };

  return (
    <AdminPageShell
      title="Merchants"
      subtitle="Verify and review merchant profiles"
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search merchants" className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm" />
          <select value={verificationStatus} onChange={(e) => setVerificationStatus(e.target.value as MerchantVerificationStatus | "") } className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm">
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="verified">Verified</option>
          </select>
          <AdminActionButton onClick={applyFilters} variant="primary">Filter</AdminActionButton>
        </div>
      }
    >
      {loading && <AdminTableSkeleton rows={6} cols={6} />}
      {error && !loading && <AdminCard className="p-4 text-rose-600">{error}</AdminCard>}

      {!loading && !error && (
        <>
          <AdminCard className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-slate-500 uppercase text-xs tracking-wide">
                  <tr>
                    <th className="px-4 py-3 text-left">Merchant</th>
                    <th className="px-4 py-3 text-left">Business</th>
                    <th className="px-4 py-3 text-left">Status</th>
                    <th className="px-4 py-3 text-left">Deals</th>
                    <th className="px-4 py-3 text-left">Created</th>
                    <th className="px-4 py-3 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((merchant, index) => (
                    <tr key={merchant.id} className={`${index % 2 === 0 ? "bg-white" : "bg-slate-50/50"} border-t border-slate-100`}>
                      <td className="px-4 py-4">
                        <div className="font-semibold text-slate-900">{merchant.user.name}</div>
                        <div className="text-slate-500">{merchant.user.email}</div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="font-medium text-slate-900">{merchant.businessName}</div>
                        <div className="text-slate-500">{merchant.city || merchant.country || merchant.contactNumber}</div>
                      </td>
                      <td className="px-4 py-4">
                        <Badge tone={merchant.verificationStatus === "verified" ? "green" : "yellow"}>{merchant.verificationStatus}</Badge>
                      </td>
                      <td className="px-4 py-4 text-slate-700 font-medium">{merchant._count.deals}</td>
                      <td className="px-4 py-4 text-slate-500">{new Date(merchant.createdAt).toLocaleDateString()}</td>
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap gap-2">
                          <AdminActionButton onClick={() => navigate(`/admin/merchants/${merchant.id}`)} variant="secondary">Details</AdminActionButton>
                          {merchant.verificationStatus === "verified" ? (
                            <AdminActionButton onClick={() => setConfirmUnverifyMerchant({ id: merchant.id, name: merchant.businessName })} variant="warning">Unverify</AdminActionButton>
                          ) : (
                            <AdminActionButton onClick={() => verifyMerchant(merchant.id)} variant="success">Verify</AdminActionButton>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {items.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-slate-500">No merchants found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-3 border-t border-slate-100 text-sm text-slate-500">Total merchants: {total}</div>
          </AdminCard>

          <Pagination
            currentPage={query.page || 1}
            totalItems={total}
            itemsPerPage={query.limit || 10}
            onPageChange={(page) => setQuery({ ...query, page })}
            loading={loading}
          />

          <AdminConfirmModal
            isOpen={!!confirmUnverifyMerchant}
            title="Unverify Merchant"
            message={confirmUnverifyMerchant ? `Are you sure you want to unverify ${confirmUnverifyMerchant.name}?` : ""}
            confirmLabel="Unverify"
            tone="warning"
            onConfirm={async () => {
              if (!confirmUnverifyMerchant) return;
              await unverifyMerchant(confirmUnverifyMerchant.id);
              setConfirmUnverifyMerchant(null);
            }}
            onCancel={() => setConfirmUnverifyMerchant(null)}
          />
        </>
      )}
    </AdminPageShell>
  );
};

export default AdminMerchantsPage;
