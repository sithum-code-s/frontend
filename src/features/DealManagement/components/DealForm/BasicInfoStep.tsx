import React from 'react';
import type { CreateDealFormData } from '../../types/deals.types';
import { CATEGORIES } from '../../../Deals/enums/deals.enum';

interface Props {
  data: CreateDealFormData;
  onChange: (data: Partial<CreateDealFormData>) => void;
}

const BasicInfoStep: React.FC<Props> = ({ data, onChange }) => {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-bold text-[#0e2a47] mb-1">Basic Information</h3>
        <p className="text-sm text-slate-400">Describe your deal to attract travellers</p>
      </div>

      {/* Title */}
      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1.5">Deal Title *</label>
        <input
          type="text"
          value={data.title}
          onChange={(e) => onChange({ title: e.target.value })}
          placeholder="e.g. Maldives Dive Adventure Package"
          className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm text-[#0e2a47] placeholder:text-slate-300 focus:outline-none focus:border-[#2dd4af] focus:ring-2 focus:ring-[#2dd4af]/10 transition-all"
        />
      </div>

      {/* Description */}
      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1.5">Description</label>
        <textarea
          value={data.description || ''}
          onChange={(e) => onChange({ description: e.target.value })}
          placeholder="Describe the experience in detail..."
          rows={4}
          className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm text-[#0e2a47] placeholder:text-slate-300 focus:outline-none focus:border-[#2dd4af] focus:ring-2 focus:ring-[#2dd4af]/10 transition-all resize-none"
        />
      </div>

      {/* Location + Category */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">Location *</label>
          <input
            type="text"
            value={data.location || ''}
            onChange={(e) => onChange({ location: e.target.value })}
            placeholder="e.g. Maafushi, Maldives"
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm text-[#0e2a47] placeholder:text-slate-300 focus:outline-none focus:border-[#2dd4af] focus:ring-2 focus:ring-[#2dd4af]/10 transition-all"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">Category *</label>
          <select
            value={data.category || ''}
            onChange={(e) => onChange({ category: e.target.value })}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm text-[#0e2a47] focus:outline-none focus:border-[#2dd4af] focus:ring-2 focus:ring-[#2dd4af]/10 transition-all"
          >
            <option value="">Select category</option>
            {CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Duration */}
      <div>
        <div className="mb-2">
          <label className="block text-xs font-semibold text-slate-600 mb-1">Duration *</label>
          <p className="text-[11px] text-slate-400">
            Enter the number of days for this package.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4">
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={data.durationDays ?? ''}
            onChange={(e) => {
              const sanitizedValue = e.target.value.replace(/\D/g, '');
              const days = sanitizedValue ? Number(sanitizedValue) : undefined;
              let newItineraries = data.itineraries || [];
              
              if (days && days > 0) {
                // Generate or truncate itinerary rows to match 'days'
                if (newItineraries.length < days) {
                  const itemsToAdd = days - newItineraries.length;
                  for (let i = 0; i < itemsToAdd; i++) {
                    newItineraries.push({ 
                      dayNumber: newItineraries.length + 1, 
                      title: '', 
                      description: '' 
                    });
                  }
                } else if (newItineraries.length > days) {
                  newItineraries = newItineraries.slice(0, days);
                }
              } else {
                newItineraries = [];
              }

              onChange({ durationType: 'days', durationDays: days, durationHours: undefined, itineraries: newItineraries });
            }}
            placeholder="Number of Days"
            className="px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm text-[#0e2a47] placeholder:text-slate-400 focus:outline-none focus:border-[#2dd4af] focus:ring-2 focus:ring-[#2dd4af]/10 transition-all"
          />
        </div>
      </div>
    </div>
  );
};

export default BasicInfoStep;
