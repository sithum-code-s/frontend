import React, { useState } from "react";
import { useParams } from "react-router-dom";
import { AdminPageShell, AdminCard, StatCard, Badge, AdminActionButton, AdminCardsSkeleton, AdminTableSkeleton } from "../components/AdminUI";
import { useMerchantDetails } from "../hooks/admin.hooks";

const AdminMerchantDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { data, loading, error, setDisplayPrice, query, setQuery } = useMerchantDetails(id);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});

  const applyFilter = () => setQuery({ ...query, startDate: startDate || undefined, endDate: endDate || undefined });

  const savePrice = async (dealId: string) => {
    const nextPrice = Number(priceDrafts[dealId]);
    if (!Number.isFinite(nextPrice)) return;
    await setDisplayPrice(dealId, nextPrice);
  };

  return (
    <AdminPageShell
      title="Merchant Details"
      subtitle="Review merchant analytics and update deal display prices"
      actions={
        <div className="flex items-center gap-2">
          <input value={startDate} onChange={(e) => setStartDate(e.target.value)} type="date" className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm" />
          <input value={endDate} onChange={(e) => setEndDate(e.target.value)} type="date" className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm" />
          <AdminActionButton onClick={applyFilter} variant="primary">Apply</AdminActionButton>
        </div>
      }
    >
      {loading && (
        <div className="space-y-4">
          <AdminCard className="p-6">
            <div className="h-6 w-56 rounded bg-slate-200 animate-pulse" />
            <div className="mt-3 h-4 w-80 rounded bg-slate-200 animate-pulse" />
            <div className="mt-4 h-4 w-64 rounded bg-slate-200 animate-pulse" />
          </AdminCard>
          <AdminCardsSkeleton cards={6} />
          <AdminTableSkeleton rows={6} cols={5} />
        </div>
      )}
      {error && !loading && <AdminCard className="p-4 text-rose-600">{error}</AdminCard>}

      {!loading && data && (
        <div className="space-y-6">
          <AdminCard className="p-6">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
              <div>
                <div className="text-sm uppercase tracking-wide text-slate-400 font-semibold">Merchant</div>
                <h2 className="mt-1 text-2xl font-bold text-slate-900">{data.merchant.businessName}</h2>
                <p className="mt-2 text-slate-600">{data.merchant.businessDescription}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Badge tone={data.merchant.verificationStatus === "verified" ? "green" : "yellow"}>{data.merchant.verificationStatus}</Badge>
                  <Badge tone="gray">{data.merchant.user.name}</Badge>
                  <Badge tone="gray">{data.merchant.user.email}</Badge>
                </div>
              </div>
              <div className="text-sm text-slate-500">
                <div>{data.merchant.contactNumber}</div>
                {data.merchant.city && <div>{data.merchant.city}</div>}
                {data.merchant.country && <div>{data.merchant.country}</div>}
              </div>
            </div>
          </AdminCard>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            <StatCard label="Total Deals" value={data.analytics.totalDeals} />
            <StatCard label="Total Bookings" value={data.analytics.totalBookings} tone="emerald" />
            <StatCard label="Total Locks" value={data.analytics.totalLocks} tone="amber" />
            <StatCard label="Revenue" value={`$${data.analytics.totalRevenueGenerated.toFixed(2)}`} tone="rose" />
            <StatCard label="Commission" value={`$${data.analytics.platformCommission.toFixed(2)}`} tone="indigo" />
            <StatCard label="Payout" value={`$${data.analytics.merchantPayout.toFixed(2)}`} tone="emerald" />
          </div>

          <AdminCard className="overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900">Merchant Deals</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3 text-left">Deal</th>
                    <th className="px-4 py-3 text-left">Display Price</th>
                    <th className="px-4 py-3 text-left">Locks</th>
                    <th className="px-4 py-3 text-left">Bookings</th>
                    <th className="px-4 py-3 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.deals.map((deal, index) => (
                    <tr key={deal.dealId} className={`${index % 2 === 0 ? "bg-white" : "bg-slate-50/50"} border-t border-slate-100`}>
                      <td className="px-4 py-4">
                        <div className="font-semibold text-slate-900">{deal.title || "Untitled deal"}</div>
                      </td>
                      <td className="px-4 py-4">
                        <input
                          type="number"
                          defaultValue={deal.displayedPrice ?? 0}
                          onChange={(e) => setPriceDrafts((prev) => ({ ...prev, [deal.dealId]: e.target.value }))}
                          className="w-32 px-3 py-2 rounded-lg border border-slate-200 bg-white"
                        />
                      </td>
                      <td className="px-4 py-4 text-slate-700 font-medium">{deal.locksCount}</td>
                      <td className="px-4 py-4 text-slate-700 font-medium">{deal.bookingsCount}</td>
                      <td className="px-4 py-4">
                        <AdminActionButton onClick={() => savePrice(deal.dealId)} variant="primary">Save</AdminActionButton>
                      </td>
                    </tr>
                  ))}
                  {data.deals.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-10 text-center text-slate-500">No deals found for this merchant.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </AdminCard>
        </div>
      )}
    </AdminPageShell>
  );
};

export default AdminMerchantDetailsPage;
