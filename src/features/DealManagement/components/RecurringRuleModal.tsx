import React, { useState } from 'react';
import axios from 'axios';
import type { CreateRecurringRuleFormData, RecurringType } from '../types/deals.types';
import * as dealsApi from '../api/deals.api';
import { getLocalDateStr, formatLocalDate, formatLocalTime } from '../../../lib/date-utils';

interface Props {
  dealId: string;
  onSubmit: (data: CreateRecurringRuleFormData) => Promise<void>;
  onClose: () => void;
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const RecurringRuleModal: React.FC<Props> = ({ dealId, onSubmit, onClose }) => {
  const [form, setForm] = useState<CreateRecurringRuleFormData>({
    dealId,
    repeatType: 'daily',
    daysOfWeek: [],
    interval: 2,
    startDate: '',
    endDate: '',
    timeOfDay: '09:00',
    totalSlots: 10,
    priceOverride: undefined,
  });
  const [previewDates, setPreviewDates] = useState<string[]>([]);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [conflictingDates, setConflictingDates] = useState<string[]>([]);

  const today = getLocalDateStr(new Date());

  const handlePreview = async () => {
    // Validation for preview
    if (!form.startDate) return;
    if (form.repeatType !== 'once' && !form.endDate) return;

    setError(null);
    setPreviewLoading(true);
    setConflictingDates([]);
    
    try {
      const data: CreateRecurringRuleFormData = {
        ...form,
        startDate: getLocalDateStr(form.startDate),
        endDate: form.repeatType === 'once' ? getLocalDateStr(form.startDate) : getLocalDateStr(form.endDate),
      };

      // 1. Get predicted dates
      const result = await dealsApi.previewRecurringDates(data);
      setPreviewDates(result.dates);

      // 2. Check for conflicts with existing variants
      const availability = await dealsApi.checkVariantAvailability(
        dealId, 
        data.startDate, 
        data.endDate
      );
      
      setConflictingDates(availability.conflictingDates);
      
      if (availability.conflictingDates.length > 0) {
        setError("Some selected dates already have variants. Please choose different dates.");
      }
    } catch (err: unknown) {
      setError(axios.isAxiosError(err) ? (err.response?.data?.message || err.message) : 'Failed to preview dates');
    } finally {
      setPreviewLoading(false);
    }
  };

  // Auto-trigger preview when relevant fields change
  React.useEffect(() => {
    const isReady = form.repeatType === 'once' 
      ? !!form.startDate 
      : (!!form.startDate && !!form.endDate);
    
    if (isReady) {
      handlePreview();
    } else {
      setPreviewDates([]);
      setConflictingDates([]);
    }
  }, [form.startDate, form.endDate, form.repeatType, form.daysOfWeek, form.interval, form.timeOfDay]);

  const handleSubmit = async () => {
    if (!form.startDate || (form.repeatType !== 'once' && !form.endDate)) {
      setError('Required dates are missing');
      return;
    }
    if (conflictingDates.length > 0) {
      setError('Cannot create: One or more dates already have variants');
      return;
    }
    if (new Date(form.startDate) < new Date(today)) {
      setError('Start date cannot be in the past');
      return;
    }
    if (form.totalSlots < 1) {
      setError('At least 1 slot required');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await onSubmit({
        ...form,
        startDate: getLocalDateStr(form.startDate),
        endDate: form.repeatType === 'once' ? getLocalDateStr(form.startDate) : getLocalDateStr(form.endDate),
      });
      onClose();
    } catch (err: unknown) {
      setError(axios.isAxiosError(err) ? (err.response?.data?.message || err.message) : 'Failed to create rule');
    } finally {
      setLoading(false);
    }
  };

  const toggleDay = (day: number) => {
    const current = form.daysOfWeek || [];
    setForm((f) => ({
      ...f,
      daysOfWeek: current.includes(day) ? current.filter((d) => d !== day) : [...current, day],
    }));
  };

  return (
    <div className="fixed inset-0 z-200 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 sticky top-0 bg-white z-10">
          <div>
            <h3 className="text-base font-bold text-[#0e2a47]">Recurring Availability</h3>
            <p className="text-xs text-slate-400 mt-0.5">Auto-generate variant slots on a schedule</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all border-none cursor-pointer bg-transparent">
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="p-6 space-y-5">
          {error && (
            <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-red-50 border border-red-100 text-red-600 text-xs font-medium">
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
              {error}
            </div>
          )}

          {/* Repeat Type Description */}
          <div className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-100 italic text-[11px] text-slate-500">
            {form.repeatType === 'once' && "✨ Create a single availability slot for a specific date and time."}
            {form.repeatType === 'daily' && "📅 Create slots every single day between your chosen range."}
            {form.repeatType === 'weekly' && "🗓️ Create slots only on specific days of the week (e.g., every Sat & Sun)."}
            {form.repeatType === 'interval' && "⏰ Create slots with a custom gap (e.g., every 3 days)."}
          </div>

          {/* Repeat Type Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-2">Repeat Type</label>
            <div className="grid grid-cols-4 gap-2">
              {(['once', 'daily', 'weekly', 'interval'] as RecurringType[]).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, repeatType: type, endDate: type === 'once' ? f.startDate : f.endDate }))}
                  className={`py-2 px-3 rounded-xl text-xs font-bold capitalize transition-all border cursor-pointer ${
                    form.repeatType === type
                      ? 'bg-[#2dd4af]/10 text-[#2dd4af] border-[#2dd4af]/30 shadow-sm'
                      : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Days of Week (for weekly) */}
          {form.repeatType === 'weekly' && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-2">Days of Week</label>
              <div className="flex gap-1.5">
                {DAYS.map((day, idx) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(idx)}
                    className={`w-10 h-10 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                      (form.daysOfWeek || []).includes(idx)
                        ? 'bg-[#2dd4af] text-white border-[#2dd4af] shadow-md shadow-[#2dd4af]/20'
                        : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Interval (for interval type) */}
          {form.repeatType === 'interval' && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Frequency (Every N days)</label>
              <p className="text-[10px] text-slate-400 mb-1.5 leading-tight">e.g. Set '3' to create a slot every 3rd day</p>
              <input
                type="number"
                value={form.interval || 2}
                onChange={(e) => setForm((f) => ({ ...f, interval: Math.max(1, Number(e.target.value)) }))}
                min={1}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#0e2a47] focus:outline-none focus:border-[#2dd4af] focus:ring-2 focus:ring-[#2dd4af]/10 transition-all font-bold"
              />
            </div>
          )}

          {/* Date Range */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                {form.repeatType === 'once' ? 'Target Date *' : 'Generate From *'}
              </label>
              <input
                type="date"
                value={form.startDate}
                min={today}
                onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value, endDate: f.repeatType === 'once' ? e.target.value : f.endDate }))}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#0e2a47] focus:outline-none focus:border-[#2dd4af] focus:ring-2 focus:ring-[#2dd4af]/10 transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                {form.repeatType === 'once' ? 'End Date (Disabled)' : 'Generate Until *'}
              </label>
              <input
                type="date"
                value={form.endDate}
                min={form.startDate || today}
                disabled={form.repeatType === 'once'}
                onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#0e2a47] focus:outline-none focus:border-[#2dd4af] focus:ring-2 focus:ring-[#2dd4af]/10 transition-all disabled:opacity-50 disabled:bg-slate-50"
              />
            </div>
          </div>

          {/* Time of Day */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Time of Day</label>
            <input
              type="time"
              value={form.timeOfDay || '09:00'}
              onChange={(e) => setForm((f) => ({ ...f, timeOfDay: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#0e2a47] focus:outline-none focus:border-[#2dd4af] focus:ring-2 focus:ring-[#2dd4af]/10 transition-all"
            />
          </div>

          {/* Slots & Price */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Slots per Date *</label>
              <input
                type="number"
                value={form.totalSlots}
                onChange={(e) => setForm((f) => ({ ...f, totalSlots: Math.max(1, Number(e.target.value)) }))}
                min={1}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#0e2a47] focus:outline-none focus:border-[#2dd4af] focus:ring-2 focus:ring-[#2dd4af]/10 transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Price Override ($)</label>
              <input
                type="number"
                value={form.priceOverride ?? ''}
                onChange={(e) => setForm((f) => ({ ...f, priceOverride: e.target.value ? Number(e.target.value) : undefined }))}
                placeholder="Deal price"
                min={0}
                step={0.01}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#0e2a47] placeholder:text-slate-300 focus:outline-none focus:border-[#2dd4af] focus:ring-2 focus:ring-[#2dd4af]/10 transition-all"
              />
            </div>
          </div>

          {/* Preview Button */}
          <button
            type="button"
            onClick={handlePreview}
            disabled={previewLoading}
            className="w-full py-2.5 rounded-xl text-sm font-bold text-[#2dd4af] bg-[#2dd4af]/8 border border-[#2dd4af]/20 hover:bg-[#2dd4af]/15 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {previewLoading ? (
              <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" /><path d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" fill="currentColor" className="opacity-75" /></svg>
            ) : (
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
            )}
            Preview Generated Dates
          </button>

          {/* Preview Results */}
          {previewDates.length > 0 && (
            <div className="bg-slate-50 rounded-xl border border-slate-100 p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-[#0e2a47]">Generated Dates</span>
                <span className="px-2 py-0.5 rounded-full bg-[#2dd4af]/10 text-[#2dd4af] text-[10px] font-bold">
                  {previewDates.length} dates
                </span>
              </div>
              <div className="max-h-40 overflow-y-auto space-y-1 pr-1">
                {previewDates.map((date) => (
                  <div key={date} className="flex items-center gap-2 text-xs py-1">
                    <span className={`w-1.5 h-1.5 rounded-full ${conflictingDates.some(cd => getLocalDateStr(cd) === getLocalDateStr(date)) ? 'bg-red-500' : 'bg-[#2dd4af]'}`} />
                    <span className={conflictingDates.some(cd => getLocalDateStr(cd) === getLocalDateStr(date)) ? 'text-red-600 font-medium' : 'text-slate-600'}>
                      {formatLocalDate(date, {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                      {' · '}
                      {formatLocalTime(date)}
                      {conflictingDates.some(cd => getLocalDateStr(cd) === getLocalDateStr(date)) && (
                        <span className="ml-2 px-1.5 py-0.5 rounded bg-red-50 text-[9px] uppercase tracking-wider">Already exists</span>
                      )}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-500 hover:bg-slate-100 transition-all border-none cursor-pointer bg-transparent">
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading || previewLoading || conflictingDates.length > 0 || !form.startDate || (form.repeatType !== 'once' && !form.endDate)}
              className="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-[#2dd4af] hover:bg-[#25b898] shadow-md shadow-[#2dd4af]/20 transition-all border-none cursor-pointer disabled:opacity-50 disabled:grayscale flex items-center gap-2"
            >
              {loading && (
                <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" /><path d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" fill="currentColor" className="opacity-75" /></svg>
              )}
              Create & Generate
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecurringRuleModal;
