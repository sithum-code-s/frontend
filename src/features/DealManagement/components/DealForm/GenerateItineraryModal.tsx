import React, { useState } from "react";
import type { GenerateItineraryAIInput } from "../../types/deals.types";

interface Props {
  open: boolean;
  loading: boolean;
  error: string | null;
  currentDay: number;
  totalDays: number;
  onClose: () => void;
  onGenerate: (payload: GenerateItineraryAIInput) => Promise<void>;
}

const defaultInput: GenerateItineraryAIInput = {
  travelerType: "couples",
  travelStyle: "relaxation",
  accommodationLevel: "4-star",
  highlights: "",
  pace: "balanced",
  notes: "",
};

const GenerateItineraryModal: React.FC<Props> = ({
  open,
  loading,
  error,
  currentDay,
  totalDays,
  onClose,
  onGenerate,
}) => {
  const [input, setInput] = useState<GenerateItineraryAIInput>(defaultInput);

  if (!open) return null;

  const update = (key: keyof GenerateItineraryAIInput, value: string) => {
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.highlights.trim()) return;
    await onGenerate({
      ...input,
      highlights: input.highlights.trim(),
      notes: input.notes?.trim() || undefined,
    });
    setInput((prev) => ({ ...prev, highlights: '' }));
  };

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/45 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-2xl rounded-3xl border border-white/40 bg-white shadow-[0_20px_50px_rgba(14,42,71,0.22)] overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="px-6 py-4 bg-linear-to-r from-[#0e2a47] to-[#153a5f] text-white flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold">Generate Itinerary With AI</h3>
            <p className="text-xs text-white/80 mt-0.5">Day {currentDay} of {totalDays}. Add highlights for this day, then generate and continue.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="p-2 rounded-lg hover:bg-white/10 transition-colors border-none bg-transparent text-white cursor-pointer disabled:opacity-50"
            aria-label="Close"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <form onSubmit={submit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="space-y-1.5">
              <span className="text-xs font-semibold text-slate-600">Traveler Type</span>
              <select
                value={input.travelerType}
                onChange={(e) => update("travelerType", e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm text-[#0e2a47] bg-white focus:outline-none focus:border-[#2dd4af]"
              >
                <option value="couples">Couples</option>
                <option value="families">Families</option>
                <option value="solo">Solo Travelers</option>
                <option value="friends">Friends Group</option>
                <option value="luxury">Luxury Travelers</option>
                <option value="budget">Budget Travelers</option>
              </select>
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-semibold text-slate-600">Travel Style</span>
              <select
                value={input.travelStyle}
                onChange={(e) => update("travelStyle", e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm text-[#0e2a47] bg-white focus:outline-none focus:border-[#2dd4af]"
              >
                <option value="adventure">Adventure</option>
                <option value="relaxation">Relaxation</option>
                <option value="cultural">Cultural</option>
                <option value="party">Party</option>
                <option value="nature">Nature</option>
              </select>
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-semibold text-slate-600">Accommodation Level</span>
              <select
                value={input.accommodationLevel}
                onChange={(e) => update("accommodationLevel", e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm text-[#0e2a47] bg-white focus:outline-none focus:border-[#2dd4af]"
              >
                <option value="budget">Budget</option>
                <option value="3-star">3 Star</option>
                <option value="4-star">4 Star</option>
                <option value="5-star">5 Star</option>
                <option value="luxury-villa">Luxury Villa</option>
              </select>
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-semibold text-slate-600">Pace</span>
              <select
                value={input.pace}
                onChange={(e) => update("pace", e.target.value as GenerateItineraryAIInput["pace"])}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm text-[#0e2a47] bg-white focus:outline-none focus:border-[#2dd4af]"
              >
                <option value="relaxed">Relaxed</option>
                <option value="balanced">Balanced</option>
                <option value="packed">Packed</option>
              </select>
            </label>
          </div>

          <label className="space-y-1.5 block">
            <span className="text-xs font-semibold text-slate-600">Day {currentDay} Highlights</span>
            <textarea
              value={input.highlights}
              onChange={(e) => update("highlights", e.target.value)}
              placeholder={`e.g. Day ${currentDay}: breakfast, snorkeling, sunset cruise`}
              rows={3}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm text-[#0e2a47] bg-white focus:outline-none focus:border-[#2dd4af] resize-none"
              required
            />
          </label>

          <label className="space-y-1.5 block">
            <span className="text-xs font-semibold text-slate-600">Special Notes (Optional)</span>
            <textarea
              value={input.notes || ""}
              onChange={(e) => update("notes", e.target.value)}
              placeholder="Any special conditions, honeymoon notes, meal preferences..."
              rows={2}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm text-[#0e2a47] bg-white focus:outline-none focus:border-[#2dd4af] resize-none"
            />
          </label>

          {error && (
            <div className="px-3 py-2 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors border-none bg-transparent cursor-pointer disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !input.highlights.trim()}
              className="px-4 py-2 rounded-xl text-sm font-bold text-white bg-[#2dd4af] hover:bg-[#25b898] transition-colors border-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
                    <path d="M4 12a8 8 0 0 1 8-8" stroke="currentColor" strokeWidth="3" className="opacity-75" />
                  </svg>
                  Generating...
                </>
              ) : (
                `Generate Day ${currentDay}`
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default GenerateItineraryModal;
