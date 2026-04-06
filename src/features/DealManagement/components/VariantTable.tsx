import React from 'react';
import type { IDealVariant } from '../types/deals.types';
import { formatLocalDate, formatLocalTime } from '../../../lib/date-utils';
import { MerchantConfirmModal } from '../../../features/MerchantDashboard/components/MerchantUI';

interface Props {
  variants: IDealVariant[];
  selectedIds: Set<string>;
  onToggleSelect: (id: string) => void;
  onToggleSelectAll: () => void;
  onEdit: (variant: IDealVariant) => void;
  onCancel: (id: string) => void;
  onDelete: (id: string) => void;
  onViewBookings: (variant: IDealVariant) => void;
}

const statusBadge: Record<string, { bg: string; text: string; dot: string }> = {
  active: { bg: 'bg-emerald-50 border-emerald-100', text: 'text-emerald-700', dot: 'bg-emerald-500' },
  sold_out: { bg: 'bg-red-50 border-red-100', text: 'text-red-700', dot: 'bg-red-500' },
  cancelled: { bg: 'bg-slate-100 border-slate-200', text: 'text-slate-500', dot: 'bg-slate-400' },
};

const VariantTable: React.FC<Props> = ({
  variants,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  onEdit,
  onCancel,
  onDelete,
  onViewBookings,
}) => {
  const [confirmCancelId, setConfirmCancelId] = React.useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(null);
  const allSelected = variants.length > 0 && variants.every((v) => selectedIds.has(v.id));
  const now = new Date();

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100">
              <th className="py-3 px-4 text-left w-10">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={onToggleSelectAll}
                  className="w-4 h-4 rounded border-slate-300 text-[#2dd4af] focus:ring-[#2dd4af]/20 cursor-pointer accent-[#2dd4af]"
                />
              </th>
              <th className="py-3 px-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">Date</th>
              <th className="py-3 px-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">Time</th>
              <th className="py-3 px-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">Slots</th>
              <th className="py-3 px-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">Price</th>
              <th className="py-3 px-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-wider">Status</th>
              <th className="py-3 px-4 text-right text-[10px] font-bold text-slate-400 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody>
            {variants.map((variant) => {
              const isSelected = selectedIds.has(variant.id);
              const isPast = variant.startDatetime ? new Date(variant.startDatetime) < now : false;
              const isLowSlots = (variant.availableSlots ?? 0) > 0 && (variant.availableSlots ?? 0) <= 3;
              const badge = statusBadge[variant.status] || statusBadge.active;

              return (
                <tr
                  key={variant.id}
                  className={`border-b border-slate-50 transition-colors ${isSelected ? 'bg-[#2dd4af]/4' : 'hover:bg-slate-50/50'
                    } ${isPast ? 'opacity-70' : ''}`}
                >
                  {/* Checkbox */}
                  <td className="py-3 px-4">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => onToggleSelect(variant.id)}
                      className="w-4 h-4 rounded border-slate-300 text-[#2dd4af] focus:ring-[#2dd4af]/20 cursor-pointer accent-[#2dd4af]"
                    />
                  </td>

                  {/* Date */}
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[#0e2a47]">
                        {formatLocalDate(variant.startDatetime, { month: 'short', day: 'numeric', year: 'numeric' }) || '—'}
                      </span>
                      {isPast && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-600 text-[9px] font-bold border border-amber-100">
                          PAST
                        </span>
                      )}
                    </div>
                    {variant.title && (
                      <span className="text-xs text-slate-400">{variant.title}</span>
                    )}
                  </td>

                  {/* Time */}
                  <td className="py-3 px-4 text-sm text-slate-600">
                    {formatLocalTime(variant.startDatetime) || '—'}
                  </td>

                  {/* Slots */}
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-bold ${isLowSlots ? 'text-amber-600' : 'text-[#0e2a47]'}`}>
                        {variant.availableSlots ?? 0}
                      </span>
                      <span className="text-xs text-slate-400">/ {variant.totalSlots ?? 0}</span>
                      {isLowSlots && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-600 text-[9px] font-bold border border-amber-100">
                          LOW
                        </span>
                      )}
                    </div>
                    {/* Progress bar */}
                    <div className="w-full h-1 rounded-full bg-slate-100 mt-1 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${variant.availableSlots === 0 ? 'bg-red-400' : isLowSlots ? 'bg-amber-400' : 'bg-emerald-400'
                          }`}
                        style={{
                          width: `${variant.totalSlots
                              ? ((variant.totalSlots - (variant.availableSlots ?? 0)) / variant.totalSlots) * 100
                              : 0
                            }%`,
                        }}
                      />
                    </div>
                  </td>

                  {/* Price */}
                  <td className="py-3 px-4">
                    <span className="text-sm font-bold text-[#2dd4af]">
                      ${(variant.displayedPrice ?? variant.dealPrice ?? 0).toFixed(0)}
                    </span>
                    {variant.originalPrice && variant.displayedPrice && variant.originalPrice > variant.displayedPrice && (
                      <span className="text-xs text-slate-400 line-through ml-1.5">
                        ${variant.originalPrice.toFixed(0)}
                      </span>
                    )}
                  </td>

                  {/* Status */}
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold border ${badge.bg} ${badge.text}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                      {variant.status.replace('_', ' ')}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => onEdit(variant)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors border-none cursor-pointer bg-transparent"
                        title="Edit"
                      >
                        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </button>
                      {variant.status !== 'cancelled' && (
                        <button
                          onClick={() => setConfirmCancelId(variant.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors border-none cursor-pointer bg-transparent"
                          title="Cancel"
                        >
                          <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" />
                          </svg>
                        </button>
                      )}
                      <button
                        onClick={() => {
                          if (variant.bookings?.length || variant.locks?.length) {
                            alert('Cannot delete a variant with active bookings or locks.');
                            return;
                          }
                          setConfirmDeleteId(variant.id);
                        }}
                        className={`p-1.5 rounded-lg transition-colors border-none cursor-pointer bg-transparent ${(variant.bookings?.length || variant.locks?.length)
                            ? 'text-slate-200 cursor-not-allowed'
                            : 'text-slate-400 hover:text-red-600 hover:bg-red-50'
                          }`}
                        title={(variant.bookings?.length || variant.locks?.length) ? 'Cannot delete: Slots occupied' : 'Delete Variant'}
                      >
                        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><line x1="10" y1="11" x2="10" y2="17" /><line x1="14" y1="11" x2="14" y2="17" />
                        </svg>
                      </button>
                      <button
                        onClick={() => onViewBookings(variant)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-violet-600 hover:bg-violet-50 transition-colors border-none cursor-pointer bg-transparent"
                        title="View Bookings"
                      >
                        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}

            {variants.length === 0 && (
              <tr>
                <td colSpan={7} className="py-12 text-center">
                  <div className="text-slate-300 mb-2">
                    <svg viewBox="0 0 24 24" className="w-10 h-10 mx-auto" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
                    </svg>
                  </div>
                  <p className="text-sm font-semibold text-slate-400">No variants yet</p>
                  <p className="text-xs text-slate-300 mt-1">Add dates manually or set up a recurring schedule</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <MerchantConfirmModal
        isOpen={confirmCancelId !== null}
        title="Cancel Variant"
        message="Are you sure you want to cancel this variant? This action cannot be undone."
        confirmLabel="Cancel Variant"
        tone="danger"
        onConfirm={async () => {
          if (confirmCancelId) {
            await onCancel(confirmCancelId);
            setConfirmCancelId(null);
          }
        }}
        onCancel={() => setConfirmCancelId(null)}
      />

      <MerchantConfirmModal
        isOpen={confirmDeleteId !== null}
        title="Delete Variant"
        message="Delete this variant permanently? This cannot be undone."
        confirmLabel="Delete Variant"
        tone="danger"
        onConfirm={async () => {
          if (confirmDeleteId) {
            await onDelete(confirmDeleteId);
            setConfirmDeleteId(null);
          }
        }}
        onCancel={() => setConfirmDeleteId(null)}
      />
    </div>
  );
};

export default VariantTable;
