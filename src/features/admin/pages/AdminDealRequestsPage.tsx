import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AdminPageShell, AdminCard, Badge, AdminActionButton, AdminTableSkeleton } from "../components/AdminUI";
import { useDealRequests } from "../hooks/admin.hooks";
import Pagination from "../../../components/Pagination";
import type { DealRequestStatus } from "../types/admin.types";

const formatRequestMessage = (message: string) => {
  const lines = message
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const parsedFields: Array<{ label: string; value: string }> = [];
  const freeformNotes: string[] = [];

  lines.forEach((line, index) => {
    const separatorIndex = line.indexOf(":");

    if (index === 0 && separatorIndex <= 0) {
      return;
    }

    if (separatorIndex <= 0) {
      freeformNotes.push(line);
      return;
    }

    const label = line.slice(0, separatorIndex).trim();
    const value = line.slice(separatorIndex + 1).trim();
    if (!label || !value) {
      freeformNotes.push(line);
      return;
    }

    parsedFields.push({ label, value });
  });

  const summary = lines.length > 0 ? lines[0] : message.trim();

  return {
    summary,
    parsedFields,
    freeformNotes,
  };
};

const renderRequestField = (label: string, value: string) => (
  <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 px-3 py-2.5 shadow-sm">
    <div className="text-[10px] font-bold uppercase tracking-wide text-indigo-500">{label}</div>
    <div className="mt-1 text-sm font-semibold text-slate-800 leading-5 wrap-break-word">{value}</div>
  </div>
);

const RequestDetailsModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  item: ReturnType<typeof formatRequestMessage> & {
    name: string;
    email: string;
    createdAt: string;
    contactNumber: string | null;
    status: DealRequestStatus;
    id: string;
  } | null;
}> = ({ isOpen, onClose, item }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const timer = window.setTimeout(() => setVisible(true), 10);
    return () => {
      window.clearTimeout(timer);
      setVisible(false);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  if (!isOpen || !item) return null;

  const leftHighlightFields = item.parsedFields.slice(0, 4);
  const rightStructuredFields = item.parsedFields.slice(4);

  return createPortal(
    <div
      className={`fixed inset-0 z-50 flex items-start justify-center overflow-y-auto px-4 py-4 transition-all duration-300 md:items-center ${visible ? "bg-slate-950/55" : "bg-slate-950/0"}`}
      onClick={onClose}
    >
      <div
        className={`relative w-full max-w-4xl overflow-hidden rounded-4xl bg-white shadow-[0_32px_90px_rgba(15,23,42,0.25)] transition-all duration-300 max-h-[calc(100vh-2rem)] flex flex-col ${visible ? "scale-100 opacity-100" : "scale-95 opacity-0"}`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 bg-linear-to-r from-slate-50 to-white px-6 py-5">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-slate-400">Deal Request Details</div>
            <h3 className="mt-1 text-2xl font-bold text-slate-900">{item.name}</h3>
            <p className="mt-1 text-sm text-slate-500">{item.email} · {new Date(item.createdAt).toLocaleDateString()}</p>
          </div>

          <button
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-800"
            aria-label="Close request details"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="max-h-[calc(100vh-8rem)] overflow-y-auto">
          <div className="grid items-start gap-0 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="px-6 py-6">
            <div className="rounded-2xl border border-slate-200 bg-linear-to-br from-slate-50 to-white p-5 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 4h16v10H7l-3 3V4z" />
                  </svg>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Customer message</div>
                  <p className="mt-2 whitespace-pre-wrap wrap-break-word text-[15px] font-medium leading-7 text-slate-800">
                    {item.summary}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
                <Badge tone={item.status === "new" ? "yellow" : item.status === "contacted" ? "indigo" : "gray"}>{item.status}</Badge>
                <Badge tone="gray">{new Date(item.createdAt).toLocaleDateString()}</Badge>
                <Badge tone="gray">{item.contactNumber}</Badge>
              </div>

              {item.parsedFields.length > 0 && (
                <div className="mt-5">
                  <div className="mb-2 text-[11px] font-bold uppercase tracking-widest text-slate-400">Key highlights</div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {leftHighlightFields.map((field) => (
                      <div key={`left-${field.label}-${field.value}`} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 shadow-sm">
                        <div className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{field.label}</div>
                        <div className="mt-1 text-sm font-semibold text-slate-800 leading-5 wrap-break-word">{field.value}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {item.freeformNotes.length > 0 && (
                <div className="mt-5">
                  <div className="mb-2 text-[11px] font-bold uppercase tracking-widest text-slate-400">Additional notes</div>
                  <div className="space-y-2">
                    {item.freeformNotes.map((note, noteIndex) => (
                      <div key={`${note}-${noteIndex}`} className="rounded-xl border border-amber-100 bg-amber-50/70 px-4 py-3 text-sm leading-6 text-slate-700 wrap-break-word">
                        {note}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

            <div className="border-t border-slate-100 bg-slate-50/60 px-6 py-6 lg:border-l lg:border-t-0">
            <div className="mb-3 text-[11px] font-bold uppercase tracking-widest text-slate-400">Structured details</div>
            <div className="grid grid-cols-1 gap-2">
              {rightStructuredFields.length > 0 ? (
                rightStructuredFields.map((field) => (
                  <React.Fragment key={`${field.label}-${field.value}`}>
                    {renderRequestField(field.label, field.value)}
                  </React.Fragment>
                ))
              ) : (
                <div className="rounded-xl border border-slate-200 bg-white px-4 py-5 text-sm text-slate-500 shadow-sm">
                  Remaining structured details are already shown in Key highlights.
                </div>
              )}
            </div>

            <div className="mt-6 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100">
              <div className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Request Metadata</div>
              <div className="mt-3 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-slate-500">Contact</span>
                  <span className="font-semibold text-slate-800 wrap-break-word">{item.contactNumber}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-slate-500">Status</span>
                  <Badge tone={item.status === "new" ? "yellow" : item.status === "contacted" ? "indigo" : "gray"}>{item.status}</Badge>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-slate-500">Submitted</span>
                  <span className="font-semibold text-slate-800">{new Date(item.createdAt).toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

const AdminDealRequestsPage: React.FC = () => {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<DealRequestStatus | "">("");
  const [expandedItem, setExpandedItem] = useState<(ReturnType<typeof formatRequestMessage> & {
    name: string;
    email: string;
    createdAt: string;
    contactNumber: string | null;
    status: DealRequestStatus;
    id: string;
  }) | null>(null);
  const { items, total, loading, error, query, setQuery, markContacted, markClosed } = useDealRequests();

  const applyFilters = () => setQuery({ ...query, page: 1, search: search || undefined, status: status || undefined });

  return (
    <AdminPageShell
      title="Deal Requests"
      subtitle="Track new leads and update request status"
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search requests" className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm" />
          <select value={status} onChange={(e) => setStatus(e.target.value as DealRequestStatus | "")} className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm">
            <option value="">All statuses</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="closed">Closed</option>
          </select>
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
                    <th className="px-4 py-3 text-left">Requester</th>
                    <th className="px-4 py-3 text-left">Request Summary</th>
                    <th className="px-4 py-3 text-left">Contact</th>
                    <th className="px-4 py-3 text-left">Status</th>
                    <th className="px-4 py-3 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, index) => (
                    <tr key={item.id} className={`${index % 2 === 0 ? "bg-white" : "bg-slate-50/50"} border-t border-slate-100`}>
                      <td className="px-4 py-4">
                        <div className="space-y-2">
                          <div className="font-semibold text-slate-900">{item.user.name}</div>
                          <div className="text-slate-500 text-xs">{item.user.email}</div>
                          <div className="flex flex-wrap gap-2">
                            <Badge tone="gray">{new Date(item.createdAt).toLocaleDateString()}</Badge>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 max-w-xl">
                        {(() => {
                          const request = formatRequestMessage(item.message);

                          return (
                            <div className="rounded-2xl border border-slate-200 bg-linear-to-br from-slate-50 to-white p-4 shadow-sm">
                              <div className="flex items-start gap-3 mb-3">
                                <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M4 4h16v10H7l-3 3V4z" />
                                  </svg>
                                </div>
                                <div className="min-w-0">
                                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Customer message</div>
                                  <p className="mt-1 text-sm leading-6 text-slate-700 whitespace-pre-wrap wrap-break-word font-medium">
                                    {request.summary}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
                                <div className="flex flex-wrap gap-2">
                                  {request.parsedFields.slice(0, 2).map((field) => (
                                    <Badge key={`${field.label}-${field.value}`} tone="gray">{field.label}</Badge>
                                  ))}
                                  {request.freeformNotes.length > 0 && <Badge tone="yellow">Notes</Badge>}
                                </div>

                                <AdminActionButton
                                  onClick={() =>
                                    setExpandedItem({
                                      id: item.id,
                                      name: item.user.name,
                                      email: item.user.email,
                                      createdAt: item.createdAt,
                                      contactNumber: item.contactNumber,
                                      status: item.status,
                                      ...request,
                                    })
                                  }
                                  variant="primary"
                                >
                                  Expand
                                </AdminActionButton>
                              </div>
                            </div>
                          );
                        })()}
                      </td>
                      <td className="px-4 py-4 text-slate-700 align-top">
                        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-700">
                          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.11 4.18 2 2 0 0 1 4.09 2h3a2 2 0 0 1 2 1.72c.12.92.32 1.82.59 2.69a2 2 0 0 1-.45 2.11L8 9.91a16 16 0 0 0 6 6l1.39-1.23a2 2 0 0 1 2.11-.45c.87.27 1.77.47 2.69.59A2 2 0 0 1 22 16.92z" />
                          </svg>
                          {item.contactNumber}
                        </div>
                      </td>
                      <td className="px-4 py-4"><Badge tone={item.status === "new" ? "yellow" : item.status === "contacted" ? "indigo" : "gray"}>{item.status}</Badge></td>
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap gap-2">
                          <AdminActionButton onClick={() => markContacted(item.id)} variant="secondary">Contacted</AdminActionButton>
                          <AdminActionButton onClick={() => markClosed(item.id)} variant="warning">Closed</AdminActionButton>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {items.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-10 text-center text-slate-500">No deal requests found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </AdminCard>

          <Pagination currentPage={query.page || 1} totalItems={total} itemsPerPage={query.limit || 10} onPageChange={(page) => setQuery({ ...query, page })} loading={loading} />
        </>
      )}

      <RequestDetailsModal
        isOpen={!!expandedItem}
        item={expandedItem}
        onClose={() => setExpandedItem(null)}
      />
    </AdminPageShell>
  );
};

export default AdminDealRequestsPage;
