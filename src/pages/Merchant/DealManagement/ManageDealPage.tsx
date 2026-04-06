import React, { useState, useCallback, useEffect } from 'react';
import { useDeal, useVariants } from '../../../features/DealManagement/hooks/useDeals';
import VariantCalendar from '../../../features/DealManagement/components/VariantCalendar';
import VariantTable from '../../../features/DealManagement/components/VariantTable';
import EditVariantModal from '../../../features/DealManagement/components/EditVariantModal';
import RecurringRuleModal from '../../../features/DealManagement/components/RecurringRuleModal';
import BulkActionsToolbar from '../../../features/DealManagement/components/BulkActionsToolbar';
import * as dealsApi from '../../../features/DealManagement/api/deals.api';
import type { IDeal, IDealVariant, IBookingSummary } from '../../../features/DealManagement/types/deals.types';
import { formatLocalDate } from '../../../lib/date-utils';
import BookingsEarningsTab from '../../../features/DealManagement/components/BookingsEarningsTab';
import { MerchantActionButton, MerchantCardsSkeleton } from '../../../features/MerchantDashboard/components/MerchantUI';

import { useParams, useNavigate } from 'react-router-dom';

interface Props {
  dealId: string;
  onBack: () => void;
  onEdit?: () => void;
}

type Tab = 'details' | 'availability' | 'bookings';
type ViewMode = 'calendar' | 'list';

const ManageDealPage: React.FC<Props> = ({ dealId, onBack, onEdit: _onEdit }) => {
  const { tab = 'details' } = useParams<{ tab?: string }>();
  const navigate = useNavigate();
  const activeTab = tab as Tab;

  const { deal, loading: dealLoading, refetch } = useDeal(dealId);

  const getBasePath = () => '/merchant-dashboard';

  const handleTabClick = (tabKey: Tab) => {
    navigate(`${getBasePath()}/deals/${dealId}/manage/${tabKey}`);
  };

  const tabs: { key: Tab; label: string }[] = [
    { key: 'details', label: 'Details' },
    { key: 'availability', label: 'Availability' },
    { key: 'bookings', label: 'Bookings & Earnings' },
  ];

  if (dealLoading) {
    return (
      <div className="px-4 lg:px-8 py-6 space-y-6">
        <MerchantCardsSkeleton cards={2} />
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <div className="h-4 w-40 rounded bg-slate-200 animate-pulse mb-4" />
          <div className="space-y-3">
            <div className="h-3 w-full rounded bg-slate-100 animate-pulse" />
            <div className="h-3 w-5/6 rounded bg-slate-100 animate-pulse" />
            <div className="h-3 w-2/3 rounded bg-slate-100 animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!deal) {
    return (
      <div className="px-4 lg:px-8 py-12 text-center">
        <p className="text-lg font-semibold text-slate-400">Deal not found</p>
        <div className="mt-4 flex justify-center">
          <MerchantActionButton onClick={onBack} variant="secondary">
            Back to Deals
          </MerchantActionButton>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 lg:px-8 py-6 relative">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-4">
          <MerchantActionButton
            onClick={onBack}
            variant="secondary"
          >
            Back
          </MerchantActionButton>
          <div>
            <h1 className="text-xl font-bold text-[#0e2a47]">{deal.title || 'Untitled Deal'}</h1>
            <div className="flex items-center gap-3 mt-1">
              {deal.location && (
                <span className="flex items-center gap-1 text-xs text-slate-400">
                  <svg viewBox="0 0 24 24" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
                  {deal.location}
                </span>
              )}
              {deal.displayedPrice && (
                <span className="text-xs font-bold text-[#2dd4af]">${deal.displayedPrice.toFixed(0)}</span>
              )}
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${deal.isActive ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-slate-100 text-slate-500 border border-slate-200'}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${deal.isActive ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                {deal.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 mb-6 bg-slate-100/50 rounded-xl p-1 w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => handleTabClick(tab.key)}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all border-none cursor-pointer ${activeTab === tab.key
              ? 'bg-white text-[#0e2a47] shadow-sm'
              : 'text-slate-400 hover:text-slate-600 bg-transparent'
              }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="min-h-100">
        {activeTab === 'details' && (
          <DetailsTab deal={deal} variantsCount={0} onDealUpdated={refetch} />
        )}

        {activeTab === 'availability' && (
          <AvailabilityTab dealId={dealId} />
        )}

        {activeTab === 'bookings' && (
          <BookingsEarningsTab dealId={dealId} />
        )}
      </div>
    </div>
  );
};

// ─── Sub-components for separate data loading ───

const DetailsTab: React.FC<{ deal: IDeal, variantsCount: number, onDealUpdated?: () => Promise<void> | void }> = ({ deal, variantsCount, onDealUpdated }) => {
  const hasBookings = (deal._count?.bookings ?? 0) > 0;
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [form, setForm] = useState({
    category: deal.category || '',
    durationDays: deal.durationDays?.toString() || '',
    durationHours: deal.durationHours?.toString() || '',
    dealPrice: deal.dealPrice?.toString() || '',
    originalPrice: deal.originalPrice?.toString() || '',
    description: deal.description || '',
    itineraries: (deal.itineraries || []).map((item) => ({
      dayNumber: item.dayNumber?.toString() || '',
      title: item.title || '',
      description: item.description || '',
    })),
    inclusions: (deal.inclusions || []).map((inc) => inc.description || ''),
    exclusions: (deal.exclusions || []).map((exc) => ({
      description: exc.description || '',
      additionalPrice: exc.additionalPrice?.toString() || '',
    })),
  });

  useEffect(() => {
    setForm({
      category: deal.category || '',
      durationDays: deal.durationDays?.toString() || '',
      durationHours: deal.durationHours?.toString() || '',
      dealPrice: deal.dealPrice?.toString() || '',
      originalPrice: deal.originalPrice?.toString() || '',
      description: deal.description || '',
      itineraries: (deal.itineraries || []).map((item) => ({
        dayNumber: item.dayNumber?.toString() || '',
        title: item.title || '',
        description: item.description || '',
      })),
      inclusions: (deal.inclusions || []).map((inc) => inc.description || ''),
      exclusions: (deal.exclusions || []).map((exc) => ({
        description: exc.description || '',
        additionalPrice: exc.additionalPrice?.toString() || '',
      })),
    });
    setIsEditing(false);
    setSaveError(null);
  }, [deal]);

  const toNumberOrUndefined = (value: string) => {
    if (!value.trim()) return undefined;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  };

  const buildDurationValidationMessage = (): string | null => {
    const durationDays = toNumberOrUndefined(form.durationDays);
    const validItineraries = form.itineraries
      .filter((item) => Number.isFinite(Number(item.dayNumber)) && Number(item.dayNumber) > 0 && item.title.trim());
    
    if (!durationDays || durationDays <= 0) {
      return 'Please set duration days (must be greater than 0)';
    }

    if (validItineraries.length === 0) {
      return 'Please add at least one itinerary day';
    }

    if (durationDays !== validItineraries.length) {
      const diff = durationDays - validItineraries.length;
      if (diff > 0) {
        return `Please add ${diff} more itinerary day${diff > 1 ? 's' : ''} (duration is ${durationDays}, but only ${validItineraries.length} day${validItineraries.length !== 1 ? 's' : ''} configured)`;
      } else {
        const removeCount = Math.abs(diff);
        return `Please remove ${removeCount} itinerary day${removeCount > 1 ? 's' : ''} (duration is ${durationDays}, but ${validItineraries.length} days are configured)`;
      }
    }

    return null;
  };

  const handleSave = async () => {
    setSaveError(null);
    
    // Validate duration matches itinerary days
    const validationError = buildDurationValidationMessage();
    if (validationError) {
      setSaveError(validationError);
      return;
    }

    setSaving(true);
    try {
      await dealsApi.updateDeal(deal.id, {
        category: form.category.trim() || undefined,
        durationDays: toNumberOrUndefined(form.durationDays),
        durationHours: toNumberOrUndefined(form.durationHours),
        dealPrice: toNumberOrUndefined(form.dealPrice),
        originalPrice: toNumberOrUndefined(form.originalPrice),
        description: form.description.trim() || undefined,
        itineraries: form.itineraries
          .map((item) => ({
            dayNumber: Number(item.dayNumber),
            title: item.title.trim(),
            description: item.description.trim() || undefined,
          }))
          .filter((item) => Number.isFinite(item.dayNumber) && item.dayNumber > 0 && item.title)
          .sort((a, b) => a.dayNumber - b.dayNumber),
        inclusions: form.inclusions
          .map((item) => item.trim())
          .filter(Boolean)
          .map((description) => ({ description })),
        exclusions: form.exclusions
          .map((item) => ({
            description: item.description.trim(),
            additionalPrice: toNumberOrUndefined(item.additionalPrice),
          }))
          .filter((item) => item.description)
          .map((item) => ({
            description: item.description,
            additionalPrice: item.additionalPrice,
          })),
      });
      await onDealUpdated?.();
      setIsEditing(false);
    } catch (err: unknown) {
      setSaveError(err instanceof Error ? err.message : 'Failed to update deal details');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Overview Card */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-[#0e2a47]">Deal Overview</h3>
          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              disabled={hasBookings}
              title={hasBookings ? 'Editing is disabled because this deal already has bookings.' : 'Edit deal details'}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-[#2dd4af] bg-[#2dd4af]/5 hover:bg-[#2dd4af]/10 transition-all border border-[#2dd4af]/20 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#2dd4af]/5"
            >
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
              Edit Deal Details
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setSaveError(null);
                }}
                disabled={saving}
                className="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-600 bg-slate-50 hover:bg-slate-100 transition-all border border-slate-200 cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-[#2dd4af] hover:bg-[#25b898] transition-all border border-[#2dd4af] cursor-pointer disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Details'}
              </button>
            </div>
          )}
        </div>
        {hasBookings && (
          <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
            This deal already has bookings. Editing deal details is disabled.
          </div>
        )}
        {saveError && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
            {saveError}
          </div>
        )}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-slate-50 rounded-xl p-4">
            <span className="text-xs text-slate-400 font-semibold">Category</span>
            {isEditing ? (
              <input
                value={form.category}
                disabled={saving}
                onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm font-bold text-[#0e2a47] outline-none focus:border-[#2dd4af]"
              />
            ) : (
              <p className="text-sm font-bold text-[#0e2a47] mt-1 capitalize">{deal.category || '—'}</p>
            )}
          </div>
          <div className="bg-slate-50 rounded-xl p-4">
            <span className="text-xs text-slate-400 font-semibold">Duration</span>
            {isEditing ? (
              <div className="mt-1 flex items-center gap-2">
                <input
                  type="number"
                  min={0}
                  value={form.durationDays}
                  disabled={saving}
                  onChange={(e) => setForm((prev) => ({ ...prev, durationDays: e.target.value }))}
                  placeholder="Days"
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm font-bold text-[#0e2a47] outline-none focus:border-[#2dd4af]"
                />
                <input
                  type="number"
                  min={0}
                  value={form.durationHours}
                  disabled={saving}
                  onChange={(e) => setForm((prev) => ({ ...prev, durationHours: e.target.value }))}
                  placeholder="Hours"
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm font-bold text-[#0e2a47] outline-none focus:border-[#2dd4af]"
                />
              </div>
            ) : (
              <p className="text-sm font-bold text-[#0e2a47] mt-1">
                {deal.durationDays ? `${deal.durationDays}d` : ''} {deal.durationHours ? `${deal.durationHours}h` : '—'}
              </p>
            )}
          </div>
          <div className="bg-slate-50 rounded-xl p-4">
            <span className="text-xs text-slate-400 font-semibold">Final Price</span>
            {isEditing ? (
              <div className="mt-1 grid grid-cols-1 gap-2">
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={form.dealPrice}
                  disabled={saving}
                  onChange={(e) => setForm((prev) => ({ ...prev, dealPrice: e.target.value }))}
                  placeholder="Deal Price"
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm font-bold text-[#0e2a47] outline-none focus:border-[#2dd4af]"
                />
              </div>
            ) : (
              <p className="text-sm font-bold text-[#2dd4af] mt-1">${deal.displayedPrice?.toFixed(2) || '—'}</p>
            )}
          </div>
          <div className="bg-slate-50 rounded-xl p-4">
            <span className="text-xs text-slate-400 font-semibold">Original Price</span>
            {isEditing ? (
              <div className="mt-1 grid grid-cols-1 gap-2">
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={form.originalPrice}
                  disabled={saving}
                  onChange={(e) => setForm((prev) => ({ ...prev, originalPrice: e.target.value }))}
                  placeholder="Original Price"
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm font-bold text-[#0e2a47] outline-none focus:border-[#2dd4af]"
                />
              </div>
            ) : (
              <p className="text-sm font-bold text-[#0e2a47] mt-1">${deal.originalPrice?.toFixed(2) || '—'}</p>
            )}
          </div>
          <div className="bg-slate-50 rounded-xl p-4">
            <span className="text-xs text-slate-400 font-semibold">Active Variants</span>
            <p className="text-sm font-bold text-[#0e2a47] mt-1">{deal.variants?.filter((v) => v.status === 'active').length ?? variantsCount ?? '—'}</p>
          </div>
        </div>
        {(deal.description || isEditing) && (
          <div className="mt-4">
            <span className="text-xs text-slate-400 font-semibold">Description</span>
            {isEditing ? (
              <textarea
                value={form.description}
                disabled={saving}
                onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                rows={4}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#2dd4af]"
              />
            ) : (
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">{deal.description}</p>
            )}
          </div>
        )}

        {/* Inclusions */}
        {(deal.inclusions && deal.inclusions.length > 0) || isEditing ? (
          <div className="mt-4">
            <span className="text-xs text-slate-400 font-semibold">Inclusions</span>
            {isEditing ? (
              <div className="mt-2 space-y-2">
                {form.inclusions.map((inc, idx) => (
                  <div key={`inc-${idx}`} className="flex items-center gap-2">
                    <input
                      value={inc}
                      disabled={saving}
                      onChange={(e) => {
                        const next = [...form.inclusions];
                        next[idx] = e.target.value;
                        setForm((prev) => ({ ...prev, inclusions: next }));
                      }}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#2dd4af]"
                      placeholder="Inclusion item"
                    />
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => setForm((prev) => ({ ...prev, inclusions: prev.inclusions.filter((_, i) => i !== idx) }))}
                      className="px-2.5 py-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 text-xs font-bold"
                    >
                      Remove
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setForm((prev) => ({ ...prev, inclusions: [...prev.inclusions, ''] }))}
                  className="mt-1 px-3 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 text-xs font-bold"
                >
                  + Add Inclusion
                </button>
              </div>
            ) : (
              <ul className="mt-2 space-y-2">
                {deal.inclusions?.map((inc) => (
                  <li key={inc.id} className="flex items-start gap-2 px-3 py-2 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-100">
                    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 mt-0.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
                    <span className="leading-relaxed">{inc.description}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : null}

        {/* Exclusions */}
        {(deal.exclusions && deal.exclusions.length > 0) || isEditing ? (
          <div className="mt-4">
            <span className="text-xs text-slate-400 font-semibold">Exclusions</span>
            {isEditing ? (
              <div className="mt-2 space-y-2">
                {form.exclusions.map((exc, idx) => (
                  <div key={`exc-${idx}`} className="grid grid-cols-1 lg:grid-cols-[1fr_140px_auto] gap-2 items-center">
                    <input
                      value={exc.description}
                      disabled={saving}
                      onChange={(e) => {
                        const next = [...form.exclusions];
                        next[idx] = { ...next[idx], description: e.target.value };
                        setForm((prev) => ({ ...prev, exclusions: next }));
                      }}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#2dd4af]"
                      placeholder="Exclusion item"
                    />
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      value={exc.additionalPrice}
                      disabled={saving}
                      onChange={(e) => {
                        const next = [...form.exclusions];
                        next[idx] = { ...next[idx], additionalPrice: e.target.value };
                        setForm((prev) => ({ ...prev, exclusions: next }));
                      }}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#2dd4af]"
                      placeholder="Extra $"
                    />
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => setForm((prev) => ({ ...prev, exclusions: prev.exclusions.filter((_, i) => i !== idx) }))}
                      className="px-2.5 py-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 text-xs font-bold"
                    >
                      Remove
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setForm((prev) => ({ ...prev, exclusions: [...prev.exclusions, { description: '', additionalPrice: '' }] }))}
                  className="mt-1 px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 text-red-700 text-xs font-bold"
                >
                  + Add Exclusion
                </button>
              </div>
            ) : (
              <ul className="mt-2 space-y-2">
                {deal.exclusions?.map((exc) => (
                  <li key={exc.id} className="flex items-start gap-2 px-3 py-2 rounded-xl bg-red-50 text-red-700 text-xs font-semibold border border-red-100">
                    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 mt-0.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                    <span className="leading-relaxed">
                      {exc.description}
                      {exc.additionalPrice ? ` (+$${exc.additionalPrice})` : ''}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : null}
      </div>

      {/* Itinerary Card */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-[#0e2a47]">Itinerary</h3>
        </div>
        {isEditing ? (
          <div className="space-y-3">
            {form.itineraries.map((item, idx) => (
              <div key={`itinerary-${idx}`} className="rounded-xl border border-slate-200 p-3 bg-slate-50/60">
                <div className="grid grid-cols-1 lg:grid-cols-[120px_1fr_auto] gap-2 items-center">
                  <input
                    type="number"
                    min={1}
                    value={item.dayNumber}
                    disabled={saving}
                    onChange={(e) => {
                      const next = [...form.itineraries];
                      next[idx] = { ...next[idx], dayNumber: e.target.value };
                      setForm((prev) => ({ ...prev, itineraries: next }));
                    }}
                    placeholder="Day"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#2dd4af]"
                  />
                  <input
                    value={item.title}
                    disabled={saving}
                    onChange={(e) => {
                      const next = [...form.itineraries];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setForm((prev) => ({ ...prev, itineraries: next }));
                    }}
                    placeholder="Title"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#2dd4af]"
                  />
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => setForm((prev) => ({ ...prev, itineraries: prev.itineraries.filter((_, i) => i !== idx) }))}
                    className="px-2.5 py-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 text-xs font-bold disabled:opacity-50"
                  >
                    Remove
                  </button>
                </div>
                <textarea
                  value={item.description}
                  disabled={saving}
                  onChange={(e) => {
                    const next = [...form.itineraries];
                    next[idx] = { ...next[idx], description: e.target.value };
                    setForm((prev) => ({ ...prev, itineraries: next }));
                  }}
                  rows={2}
                  placeholder="Description"
                  className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#2dd4af]"
                />
              </div>
            ))}
            <button
              type="button"
              disabled={saving}
              onClick={() => setForm((prev) => ({
                ...prev,
                itineraries: [...prev.itineraries, { dayNumber: '', title: '', description: '' }],
              }))}
              className="mt-1 px-3 py-1.5 rounded-lg border border-[#2dd4af]/30 bg-[#2dd4af]/10 text-[#0e8f75] text-xs font-bold disabled:opacity-50"
            >
              + Add Itinerary Day
            </button>
          </div>
        ) : deal.itineraries && deal.itineraries.length > 0 ? (
          <div className="space-y-4">
            {deal.itineraries.map((item) => (
              <div key={item.id} className="flex gap-4">
                <div className="flex flex-col items-center shrink-0">
                  <span className="w-8 h-8 rounded-xl bg-[#2dd4af]/10 text-[#2dd4af] text-xs font-bold flex items-center justify-center">
                    {item.dayNumber ?? '—'}
                  </span>
                  <div className="w-0.5 flex-1 bg-slate-100 mt-2" />
                </div>
                <div className="pb-4">
                  <h4 className="text-sm font-bold text-[#0e2a47]">{item.title || `Day ${item.dayNumber ?? ''}`}</h4>
                  {item.description && <p className="text-xs text-slate-500 mt-1 leading-relaxed">{item.description}</p>}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-400 text-center py-8">No itinerary configured</p>
        )}
      </div>
    </div>
  );
};

const AvailabilityTab: React.FC<{ dealId: string }> = ({ dealId }) => {
  const {
    variants,
    loading: variantsLoading,
    updateVariant,
    cancelVariant,
    deleteVariant,
    bulkCancel,
    bulkUpdatePrice,
    bulkUpdateSlots,
    createRecurringRule,
    cancelSlot,
    restoreSlot,
  } = useVariants(dealId);

  const [viewMode, setViewMode] = useState<ViewMode>('calendar');
  const [showRecurringModal, setShowRecurringModal] = useState(false);
  const [editingVariant, setEditingVariant] = useState<IDealVariant | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [viewingBookings, setViewingBookings] = useState<IDealVariant | null>(null);
  const [bookings, setBookings] = useState<IBookingSummary[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);

  const handleToggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleToggleSelectAll = useCallback(() => {
    setSelectedIds((prev) => {
      if (prev.size === variants.length) return new Set();
      return new Set(variants.map((v) => v.id));
    });
  }, [variants]);

  const handleViewBookings = async (variant: IDealVariant) => {
    setViewingBookings(variant);
    setBookingsLoading(true);
    try {
      const data = await dealsApi.getVariantBookings(variant.id);
      setBookings(data);
    } catch {
      setBookings([]);
    } finally {
      setBookingsLoading(false);
    }
  };

  return (
    <div>
      {/* Toolbar */}
      <div className="flex items-center justify-between mb-4">
        {/* View Toggle */}
        <div className="flex items-center gap-1 bg-slate-100/50 rounded-lg p-0.5">
          <button
            onClick={() => setViewMode('calendar')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all border-none cursor-pointer flex items-center gap-1.5 ${viewMode === 'calendar'
              ? 'bg-white text-[#0e2a47] shadow-sm'
              : 'text-slate-400 hover:text-slate-600 bg-transparent'
              }`}
          >
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            Calendar
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all border-none cursor-pointer flex items-center gap-1.5 ${viewMode === 'list'
              ? 'bg-white text-[#0e2a47] shadow-sm'
              : 'text-slate-400 hover:text-slate-600 bg-transparent'
              }`}
          >
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" />
            </svg>
            List
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowRecurringModal(true)}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-[#2dd4af] hover:bg-[#25b898] shadow-md shadow-[#2dd4af]/20 transition-all border-none cursor-pointer"
          >
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Add Availability
          </button>
        </div>
      </div>

      {/* Loading */}
      {variantsLoading ? (
        <div className="flex items-center justify-center py-12">
          <svg className="animate-spin w-6 h-6 text-[#2dd4af]" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" /><path d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" fill="currentColor" className="opacity-75" /></svg>
        </div>
      ) : viewMode === 'calendar' ? (
        <VariantCalendar
          variants={variants}
          onVariantClick={setEditingVariant}
          onCancelVariant={cancelVariant}
          onCancelSlot={cancelSlot}
          onRestoreSlot={restoreSlot}
        />
      ) : (
        <VariantTable
          variants={variants}
          selectedIds={selectedIds}
          onToggleSelect={handleToggleSelect}
          onToggleSelectAll={handleToggleSelectAll}
          onEdit={setEditingVariant}
          onCancel={cancelVariant}
          onDelete={deleteVariant}
          onViewBookings={handleViewBookings}
        />
      )}

      {/* Modals */}
      {editingVariant && (
        <EditVariantModal
          variant={editingVariant}
          onSubmit={async (id, data) => {
            await updateVariant(id, data);
          }}
          onClose={() => setEditingVariant(null)}
        />
      )}

      {showRecurringModal && (
        <RecurringRuleModal
          dealId={dealId}
          onSubmit={async (data) => {
            await createRecurringRule(data);
          }}
          onClose={() => setShowRecurringModal(false)}
        />
      )}

      {/* Bookings Drawer */}
      {viewingBookings && (
        <div className="fixed inset-0 z-200 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setViewingBookings(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[80vh] overflow-y-auto animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 sticky top-0 bg-white z-10">
              <div>
                <h3 className="text-base font-bold text-[#0e2a47]">Bookings</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {formatLocalDate(viewingBookings.startDatetime, { month: 'short', day: 'numeric', year: 'numeric' }) || '—'}
                </p>
              </div>
              <button onClick={() => setViewingBookings(null)} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all border-none cursor-pointer bg-transparent">
                <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <div className="p-6">
              {bookingsLoading ? (
                <div className="text-center py-8">
                  <svg className="animate-spin w-6 h-6 text-[#2dd4af] mx-auto" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" /><path d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" fill="currentColor" className="opacity-75" /></svg>
                </div>
              ) : bookings.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-8">No bookings for this variant</p>
              ) : (
                <div className="space-y-3">
                  {bookings.map((b) => (
                    <div key={b.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div>
                        <p className="text-sm font-semibold text-[#0e2a47]">{b.user?.name || 'Guest'}</p>
                        <p className="text-xs text-slate-400">{b.user?.email}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-[#2dd4af]">${b.totalPrice?.toFixed(0) || '0'}</p>
                        <p className="text-[10px] text-slate-400">Qty: {b.quantity || 1}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Bulk Actions Toolbar */}
      <BulkActionsToolbar
        selectedCount={selectedIds.size}
        onBulkCancel={async () => {
          await bulkCancel(Array.from(selectedIds));
          setSelectedIds(new Set());
        }}
        onBulkUpdatePrice={async (price) => {
          await bulkUpdatePrice(Array.from(selectedIds), price);
          setSelectedIds(new Set());
        }}
        onBulkUpdateSlots={async (slots) => {
          await bulkUpdateSlots(Array.from(selectedIds), slots);
          setSelectedIds(new Set());
        }}
        onClearSelection={() => setSelectedIds(new Set())}
      />

    </div>
  );
};


export default ManageDealPage;
