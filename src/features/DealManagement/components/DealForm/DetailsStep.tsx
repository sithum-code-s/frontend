import React, { useState } from 'react';
import type { CreateDealFormData } from '../../types/deals.types';
import type { GenerateItineraryAIInput } from '../../types/deals.types';
import { generateItineraryWithAI, generateAddOnsWithAI } from '../../api/deals.api';
import GenerateItineraryModal from './GenerateItineraryModal';

interface Props {
  data: CreateDealFormData;
  onChange: (data: Partial<CreateDealFormData>) => void;
}

const DetailsStep: React.FC<Props> = ({ data, onChange }) => {
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiSuccess, setAiSuccess] = useState<string | null>(null);
  const [aiCurrentDay, setAiCurrentDay] = useState(1);
  const [addonsAILoading, setAddonsAILoading] = useState(false);
  const [addonsAIError, setAddonsAIError] = useState<string | null>(null);

  const inferredDays = data.durationDays && data.durationDays > 0
    ? data.durationDays
    : 1;

  const openAIModalForDay = (dayNumber: number) => {
    setAiCurrentDay(dayNumber);
    setAiError(null);
    setAiSuccess(null);
    setIsAIModalOpen(true);
  };

  // ─── Itinerary Helpers ───
  const addItinerary = () => {
    const items = data.itineraries || [];
    onChange({ itineraries: [...items, { dayNumber: items.length + 1, title: '', description: '' }] });
  };
  const removeItinerary = (idx: number) => {
    const items = (data.itineraries || []).filter((_, i) => i !== idx);
    onChange({ itineraries: items.map((it, i) => ({ ...it, dayNumber: i + 1 })) });
  };
  const updateItinerary = (idx: number, field: string, value: string | number) => {
    const items = [...(data.itineraries || [])];
    items[idx] = { ...items[idx], [field]: value };
    onChange({ itineraries: items });
  };

  // ─── Inclusion Helpers ───
  const addInclusion = () => {
    onChange({ inclusions: [...(data.inclusions || []), { description: '' }] });
  };
  const removeInclusion = (idx: number) => {
    onChange({ inclusions: (data.inclusions || []).filter((_, i) => i !== idx) });
  };
  const updateInclusion = (idx: number, field: 'description', value: string) => {
    const items = [...(data.inclusions || [])];
    items[idx] = { ...items[idx], [field]: value };
    onChange({ inclusions: items });
  };

  // ─── Exclusion Helpers ───
  const addExclusion = () => {
    onChange({ exclusions: [...(data.exclusions || []), { description: '' }] });
  };
  const removeExclusion = (idx: number) => {
    onChange({ exclusions: (data.exclusions || []).filter((_, i) => i !== idx) });
  };
  const updateExclusion = (idx: number, field: string, value: string | number | undefined) => {
    const items = [...(data.exclusions || [])];
    items[idx] = { ...items[idx], [field]: value };
    onChange({ exclusions: items });
  };

  const handleGenerateAddOnsWithAI = async () => {
    if (!data.title?.trim()) {
      setAddonsAIError('Please add deal title in Basic Info before AI generation.');
      return;
    }

    if (!data.location?.trim()) {
      setAddonsAIError('Please add location in Basic Info before AI generation.');
      return;
    }

    if (!data.durationDays || data.durationDays <= 0) {
      setAddonsAIError('Please add duration in Basic Info before AI generation.');
      return;
    }

    if (!data.itineraries || data.itineraries.length === 0) {
      setAddonsAIError('Please add or generate itinerary days before generating add-ons.');
      return;
    }

    try {
      setAddonsAILoading(true);
      setAddonsAIError(null);

      const generated = await generateAddOnsWithAI({
        title: data.title,
        description: data.description,
        location: data.location,
        durationDays: data.durationDays,
        dealPrice: data.dealPrice,
        displayedPrice: data.displayedPrice,
        itineraries: data.itineraries,
      });

      onChange({
        inclusions: generated.inclusions.map((item) => ({
          description: item.description,
        })),
        exclusions: generated.exclusions.map((item) => ({
          description: item.description,
          additionalPrice: item.additionalPrice,
        })),
      });
    } catch (error: unknown) {
      const message =
        typeof error === 'object' &&
        error !== null &&
        'response' in error &&
        typeof (error as { response?: { data?: { message?: string } } }).response?.data?.message === 'string'
          ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
          : error instanceof Error
          ? error.message
          : 'Failed to generate add-ons';

      setAddonsAIError(message || 'Failed to generate add-ons');
    } finally {
      setAddonsAILoading(false);
    }
  };

  const handleGenerateWithAI = async (input: GenerateItineraryAIInput) => {
    if (!data.title?.trim()) {
      setAiError('Please add deal title in Basic Info before AI generation.');
      return;
    }

    if (!data.location?.trim()) {
      setAiError('Please add location in Basic Info before AI generation.');
      return;
    }

    try {
      setAiLoading(true);
      setAiError(null);
      setAiSuccess(null);

      const contextItineraries = (data.itineraries || [])
        .filter((item) => item.dayNumber !== aiCurrentDay)
        .filter((item) => item.title?.trim() || item.description?.trim())
        .map((item) => ({
          dayNumber: item.dayNumber,
          title: item.title,
          description: item.description,
        }));

      const previousItineraries = aiCurrentDay === 1
        ? []
        : contextItineraries
            .filter((item) => (item.dayNumber || 0) < aiCurrentDay)
            .sort((a, b) => a.dayNumber - b.dayNumber);

      const futureItineraries = aiCurrentDay === inferredDays
        ? []
        : contextItineraries
            .filter((item) => (item.dayNumber || 0) > aiCurrentDay)
            .sort((a, b) => a.dayNumber - b.dayNumber);

      const generated = await generateItineraryWithAI({
        title: data.title,
        description: data.description,
        location: data.location,
        durationDays: inferredDays,
        generationDay: aiCurrentDay,
        previousItineraries,
        futureItineraries,
        ...input,
      });

      const generatedDay = generated.itineraries.find((item) => item.dayNumber === aiCurrentDay) || generated.itineraries[0];
      if (!generatedDay) {
        throw new Error(`Failed to generate Day ${aiCurrentDay}`);
      }

      const currentItineraries = [...(data.itineraries || [])];
      const dayIndex = currentItineraries.findIndex((item) => item.dayNumber === aiCurrentDay);
      const dayPayload = {
        dayNumber: aiCurrentDay,
        title: generatedDay.title,
        description: generatedDay.description,
      };

      if (dayIndex >= 0) {
        currentItineraries[dayIndex] = dayPayload;
      } else {
        currentItineraries.push(dayPayload);
      }

      const sortedItineraries = currentItineraries
        .sort((a, b) => a.dayNumber - b.dayNumber)
        .map((item, index) => ({
          dayNumber: item.dayNumber || index + 1,
          title: item.title,
          description: item.description,
        }));

      onChange({
        itineraries: sortedItineraries,
      });

      setAiSuccess(`Day ${aiCurrentDay} generated successfully.`);
      setIsAIModalOpen(false);
    } catch (error: unknown) {
      const message =
        typeof error === 'object' &&
        error !== null &&
        'response' in error &&
        typeof (error as { response?: { data?: { message?: string } } }).response?.data?.message === 'string'
          ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
          : error instanceof Error
          ? error.message
          : 'Failed to generate itinerary';

      setAiError(message || 'Failed to generate itinerary');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <>
    <div className="space-y-8">
      {/* ─── Itinerary ─── */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-[#0e2a47] mb-0.5">Itinerary</h3>
            <p className="text-sm text-slate-400">Day-by-day breakdown of the experience. Use AI on each day card.</p>
          </div>
        </div>

        {aiError && (
          <div className="mb-3 px-3 py-2 rounded-lg bg-red-50 border border-red-100 text-red-600 text-xs font-medium">
            {aiError}
          </div>
        )}

        {addonsAIError && (
          <div className="mb-3 px-3 py-2 rounded-lg bg-red-50 border border-red-100 text-red-600 text-xs font-medium">
            {addonsAIError}
          </div>
        )}

          {aiSuccess && (
            <div className="mb-3 px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs font-medium">
              {aiSuccess}
            </div>
          )}

        <div className="space-y-3">
          {(data.itineraries || []).map((item, idx) => (
            <div key={idx} className="bg-slate-50/80 rounded-xl border border-slate-100 p-4 group relative">
              <div className="flex items-center gap-3 mb-3">
                <span className="w-7 h-7 rounded-lg bg-[#2dd4af]/15 text-[#2dd4af] text-xs font-bold flex items-center justify-center">
                  {item.dayNumber}
                </span>
                <input
                  type="text"
                  value={item.title}
                  onChange={(e) => updateItinerary(idx, 'title', e.target.value)}
                  placeholder={`Day ${item.dayNumber} title`}
                  className="flex-1 px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm text-[#0e2a47] placeholder:text-slate-300 focus:outline-none focus:border-[#2dd4af] transition-all"
                />
                <button
                  type="button"
                  onClick={() => openAIModalForDay(item.dayNumber)}
                  className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-[#0e2a47] text-white hover:opacity-95 transition-opacity border-none cursor-pointer shrink-0"
                >
                  AI
                </button>
                <button
                  type="button"
                  onClick={() => removeItinerary(idx)}
                  className="p-1.5 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 transition-colors border-none cursor-pointer bg-transparent"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
              <textarea
                value={item.description || ''}
                onChange={(e) => updateItinerary(idx, 'description', e.target.value)}
                placeholder="Describe this day's activities..."
                rows={2}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm text-[#0e2a47] placeholder:text-slate-300 focus:outline-none focus:border-[#2dd4af] transition-all resize-none"
              />
            </div>
          ))}

          {(data.itineraries || []).length === 0 && (
            <div className="text-center py-8 text-slate-300 text-sm">
              No itinerary days added yet. Click "Add Day" to start.
            </div>
          )}
        </div>
        <div className="flex items-center gap-2 flex-wrap mt-3">
            <button
              type="button"
              onClick={addItinerary}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#2dd4af]/10 text-[#2dd4af] text-xs font-bold hover:bg-[#2dd4af]/20 transition-colors border-none cursor-pointer"
            >
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              Add Day
            </button>
          </div>
      </div>

      {/* ─── Inclusions ─── */}
      <div>
        <button
          type="button"
          onClick={handleGenerateAddOnsWithAI}
          disabled={addonsAILoading}
          className="flex items-center gap-1.5 px-3 py-2 mb-4 rounded-lg bg-linear-to-r from-indigo-600 to-violet-600 text-white text-xs font-bold hover:opacity-95 transition-opacity border-none cursor-pointer disabled:opacity-60"
        >
          {addonsAILoading ? 'Generating Add-ons...' : 'Generate Add-ons with AI'}
        </button>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-base font-bold text-[#0e2a47] mb-0.5">Inclusions</h3>
            <p className="text-xs text-slate-400">What's included in this deal</p>
          </div>
          <button
            type="button"
            onClick={addInclusion}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-600 text-xs font-bold hover:bg-emerald-100 transition-colors border-none cursor-pointer"
          >
            <svg viewBox="0 0 24 24" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Add
          </button>
        </div>

        <div className="space-y-2">
          {(data.inclusions || []).map((item, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                <svg viewBox="0 0 24 24" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </span>
              <input
                type="text"
                value={item.description}
                onChange={(e) => updateInclusion(idx, 'description', e.target.value)}
                placeholder="e.g. Airport transfers"
                className="flex-1 px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm text-[#0e2a47] placeholder:text-slate-300 focus:outline-none focus:border-emerald-400 transition-all"
              />
              <button
                type="button"
                onClick={() => removeInclusion(idx)}
                className="p-1 rounded text-slate-300 hover:text-red-500 transition-colors border-none cursor-pointer bg-transparent"
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* ─── Exclusions ─── */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-base font-bold text-[#0e2a47] mb-0.5">Exclusions</h3>
            <p className="text-xs text-slate-400">What's not included (optional additional price)</p>
          </div>
          <button
            type="button"
            onClick={addExclusion}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 text-red-500 text-xs font-bold hover:bg-red-100 transition-colors border-none cursor-pointer"
          >
            <svg viewBox="0 0 24 24" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Add
          </button>
        </div>

        <div className="space-y-2">
          {(data.exclusions || []).map((item, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-red-100 text-red-500 flex items-center justify-center shrink-0">
                <svg viewBox="0 0 24 24" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </span>
              <input
                type="text"
                value={item.description}
                onChange={(e) => updateExclusion(idx, 'description', e.target.value)}
                placeholder="e.g. International flights"
                className="flex-1 px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm text-[#0e2a47] placeholder:text-slate-300 focus:outline-none focus:border-red-300 transition-all"
              />
              <input
                type="number"
                value={item.additionalPrice ?? ''}
                onChange={(e) => updateExclusion(idx, 'additionalPrice', e.target.value ? Number(e.target.value) : undefined)}
                placeholder="Price"
                min={0}
                className="w-20 px-2 py-2 rounded-lg border border-slate-200 bg-white text-xs text-[#0e2a47] placeholder:text-slate-300 focus:outline-none focus:border-red-300 transition-all text-center"
              />
              <button
                type="button"
                onClick={() => removeExclusion(idx)}
                className="p-1 rounded text-slate-300 hover:text-red-500 transition-colors border-none cursor-pointer bg-transparent"
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>

    <GenerateItineraryModal
      open={isAIModalOpen}
      loading={aiLoading}
      error={aiError}
      currentDay={aiCurrentDay}
      totalDays={inferredDays}
      onClose={() => {
        if (!aiLoading) {
          setIsAIModalOpen(false);
          setAiError(null);
          setAiSuccess(null);
        }
      }}
      onGenerate={handleGenerateWithAI}
    />
    </>
  );
};

export default DetailsStep;
