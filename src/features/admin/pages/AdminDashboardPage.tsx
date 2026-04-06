import React, { useMemo, useState } from "react";
import { AdminPageShell, AdminCard, StatCard, AdminActionButton, AdminCardsSkeleton } from "../components/AdminUI";
import { useAdminDashboard } from "../hooks/admin.hooks";

const AdminDashboardPage: React.FC = () => {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const { data, loading, error, setQuery } = useAdminDashboard();

  const applyFilter = () => {
    setQuery({ startDate: startDate || undefined, endDate: endDate || undefined });
  };

  const incomeChart = useMemo(() => {
    const points = data?.platformIncomeSeries ?? [];
    const maxIncome = Math.max(...points.map((point) => point.income), 1);

    return points.map((point) => ({
      ...point,
      percent: Math.max(6, Math.round((point.income / maxIncome) * 100)),
      label: new Date(point.date).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
    }));
  }, [data]);

  return (
    <AdminPageShell
      title="Dashboard"
      subtitle="Platform-wide metrics for the tourism system"
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <input value={startDate} onChange={(e) => setStartDate(e.target.value)} type="date" className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm" />
          <input value={endDate} onChange={(e) => setEndDate(e.target.value)} type="date" className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm" />
          <AdminActionButton onClick={applyFilter} variant="primary">Apply</AdminActionButton>
        </div>
      }
    >
      {loading && (
        <div className="space-y-4">
          <AdminCardsSkeleton cards={6} />
          <AdminCard className="p-6">
            <div className="h-5 w-60 rounded bg-slate-200 animate-pulse" />
            <div className="mt-2 h-4 w-80 rounded bg-slate-200 animate-pulse" />
            <div className="mt-6 h-56 rounded-xl bg-slate-100 animate-pulse" />
          </AdminCard>
        </div>
      )}
      {error && !loading && <AdminCard className="p-4 text-rose-600">{error}</AdminCard>}

      {!loading && data && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            <StatCard label="Total Users" value={data.totalUsers} tone="indigo" />
            <StatCard label="Total Merchants" value={data.totalMerchants} tone="emerald" />
            <StatCard label="Total Deals" value={data.totalDeals} tone="amber" />
            <StatCard label="Total Bookings" value={data.totalBookings} tone="rose" />
            <StatCard label="Total Locks" value={data.totalLocks} tone="indigo" />
            <StatCard label="Platform Revenue" value={`$${data.totalPlatformRevenue.toFixed(2)}`} tone="emerald" hint="(displayedPrice - dealPrice) x booked quantity" />
          </div>

          <AdminCard className="p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Platform Income Trend</h2>
                <p className="mt-1 text-sm text-slate-500">Income calculated from booked deals using displayed price markup.</p>
              </div>
            </div>

            {incomeChart.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-10 text-center text-sm text-slate-500">
                No booked-income data for the selected date range.
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3 items-end h-64">
                {incomeChart.map((point) => (
                  <div key={point.date} className="flex flex-col items-center gap-2">
                    <span className="text-[11px] font-semibold text-slate-500">${point.income.toFixed(2)}</span>
                    <div className="w-full max-w-11 h-44 flex items-end">
                      <div
                        className="w-full rounded-t-lg bg-linear-to-t from-emerald-500 to-emerald-300"
                        style={{ height: `${point.percent}%` }}
                        title={`${point.label}: $${point.income.toFixed(2)}`}
                      />
                    </div>
                    <span className="text-[11px] text-slate-400 font-medium">{point.label}</span>
                  </div>
                ))}
              </div>
            )}
          </AdminCard>
        </>
      )}
    </AdminPageShell>
  );
};

export default AdminDashboardPage;
