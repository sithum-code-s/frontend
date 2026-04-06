import React, { useState } from 'react';
import axios from 'axios';
import type { IDealVariant, UpdateVariantFormData } from '../types/deals.types';
import { formatLocalDate } from '../../../lib/date-utils';

interface Props {
  variant: IDealVariant;
  onSubmit: (id: string, data: UpdateVariantFormData) => Promise<void>;
  onClose: () => void;
}

const EditVariantModal: React.FC<Props> = ({ variant, onSubmit, onClose }) => {
  const [form, setForm] = useState<UpdateVariantFormData>({
    title: variant.title || '',
    totalSlots: variant.totalSlots ?? 0,
    availableSlots: variant.availableSlots ?? 0,
    dealPrice: variant.dealPrice ?? undefined,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const occupiedSlots = variant.slots 
    ? variant.slots.filter((s) => s.status === 'booked' || s.status === 'locked').length 
    : 0;
  
  const cancelledSlots = variant.slots 
    ? variant.slots.filter((s) => s.status === 'cancelled').length 
    : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.totalSlots !== undefined && form.totalSlots < occupiedSlots) {
      setError(`Cannot reduce below ${occupiedSlots} booked/locked slots`);
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const payload: UpdateVariantFormData = { ...form };
      // Recalculate available slots
      if (payload.totalSlots !== undefined) {
        // totalSlots includes cancelled slots that might be deleted? 
        // Actually repo deletes available/cancelled when shrinking.
        // So we need to correctly tell the client the new availableSlots.
        payload.availableSlots = Math.max(0, payload.totalSlots - occupiedSlots - Math.min(cancelledSlots, payload.totalSlots - occupiedSlots));
        // Wait, the backend logic for recalculateVariantAvailability handles this correctly.
        // We just need a good estimate for the UI or let backend do it.
      }
      await onSubmit(variant.id, payload);
      onClose();
    } catch (err: unknown) {
      setError(axios.isAxiosError(err) ? (err.response?.data?.message || err.message) : 'Failed to update');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-200 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-[#0e2a47]">Edit Variant</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {formatLocalDate(variant.startDatetime, { weekday: 'short', month: 'short', day: 'numeric' }) || 'No date'}
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all border-none cursor-pointer bg-transparent">
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-red-50 border border-red-100 text-red-600 text-xs font-medium">
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
              {error}
            </div>
          )}

          {/* Occupancy info */}
          <div className="space-y-2">
            {occupiedSlots > 0 && (
              <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-700 text-[10px] font-medium leading-tight">
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
                {occupiedSlots} slot(s) already booked or locked. Price changes are locked.
              </div>
            )}
            {cancelledSlots > 0 && (
              <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-100 text-slate-500 text-[10px] font-medium leading-tight">
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>
                {cancelledSlots} slot(s) are currently cancelled.
              </div>
            )}
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Title</label>
            <input
              type="text"
              value={form.title || ''}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="Optional label"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#0e2a47] placeholder:text-slate-300 focus:outline-none focus:border-[#2dd4af] focus:ring-2 focus:ring-[#2dd4af]/10 transition-all font-bold"
            />
          </div>

          {/* Slots */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Total Slots</label>
            <input
              type="number"
              value={form.totalSlots}
              onChange={(e) => setForm((f) => ({ ...f, totalSlots: Math.max(occupiedSlots, Number(e.target.value)) }))}
              min={occupiedSlots}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#0e2a47] focus:outline-none focus:border-[#2dd4af] focus:ring-2 focus:ring-[#2dd4af]/10 transition-all font-bold"
            />
            <p className="text-[10px] text-slate-400 mt-1 leading-tight">
              Min: {occupiedSlots} (booked/locked) · Max shrinkage will remove available/cancelled slots first.
            </p>
          </div>

          {/* Price */}
          <div className={`${occupiedSlots > 0 ? 'opacity-70 grayscale-[0.3]' : ''}`}>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5 items-center justify-between">
              Deal Price ($)
              {occupiedSlots > 0 && <span className="text-[9px] font-black text-amber-500 uppercase tracking-tighter">🔒 Locked</span>}
            </label>
            <input
              type="number"
              value={form.dealPrice ?? ''}
              onChange={(e) => setForm((f) => ({ ...f, dealPrice: e.target.value ? Number(e.target.value) : undefined }))}
              disabled={occupiedSlots > 0}
              min={0}
              step={0.01}
              className={`w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#0e2a47] placeholder:text-slate-300 focus:outline-none focus:border-[#2dd4af] focus:ring-2 focus:ring-[#2dd4af]/10 transition-all font-bold ${occupiedSlots > 0 ? 'bg-slate-50 cursor-not-allowed' : ''}`}
            />
            {form.dealPrice && (
              <p className="text-[10px] text-[#2dd4af] font-semibold mt-2">
                Displayed to user: ${(Math.round(form.dealPrice * 1.03 * 100) / 100).toFixed(2)} (+3% platform commission)
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-500 hover:bg-slate-100 transition-all border-none cursor-pointer bg-transparent">
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-[#2dd4af] hover:bg-[#25b898] shadow-md shadow-[#2dd4af]/20 transition-all border-none cursor-pointer disabled:opacity-50 flex items-center gap-2"
            >
              {loading && (
                <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" /><path d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" fill="currentColor" className="opacity-75" /></svg>
              )}
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditVariantModal;
