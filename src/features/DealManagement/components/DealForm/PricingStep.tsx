import React, { useEffect, useMemo, useState } from 'react';
import type { CreateDealFormData } from '../../types/deals.types';
import { uploadDealImageToStorage } from '../../utils/deal-image-upload';
import { DEFAULT_DEAL_IMAGE_URL } from '../../../../lib/deal-image';

interface Props {
  data: CreateDealFormData;
  onChange: (data: Partial<CreateDealFormData>) => void;
  onUploadStatusChange?: (isUploading: boolean) => void;
}

const IMAGE_SLOTS = [
  { key: 'primaryImageUrl' as const, label: 'Primary Image', required: true },
  { key: 'secondImageUrl' as const, label: 'Second Image', required: false },
  { key: 'thirdImageUrl' as const, label: 'Third Image', required: false },
  { key: 'fourthImageUrl' as const, label: 'Fourth Image', required: false },
];

const PricingStep: React.FC<Props> = ({ data, onChange, onUploadStatusChange }) => {
  const [uploadingBySlot, setUploadingBySlot] = useState<Record<string, boolean>>({});
  const [uploadErrorBySlot, setUploadErrorBySlot] = useState<Record<string, string | null>>({});

  const isUploading = useMemo(
    () => Object.values(uploadingBySlot).some(Boolean),
    [uploadingBySlot],
  );

  useEffect(() => {
    onUploadStatusChange?.(isUploading);
  }, [isUploading, onUploadStatusChange]);

  const setSlotUploading = (slot: string, value: boolean) => {
    setUploadingBySlot((prev) => ({ ...prev, [slot]: value }));
  };

  const setSlotError = (slot: string, value: string | null) => {
    setUploadErrorBySlot((prev) => ({ ...prev, [slot]: value }));
  };

  const handleFileChange = async (
    slot: 'primaryImageUrl' | 'secondImageUrl' | 'thirdImageUrl' | 'fourthImageUrl',
    file: File | null,
  ) => {
    if (!file) {
      return;
    }

    setSlotUploading(slot, true);
    setSlotError(slot, null);

    try {
      const uploadedUrl = await uploadDealImageToStorage(file, slot);
      onChange({ [slot]: uploadedUrl });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to upload image.';
      setSlotError(slot, message);
    } finally {
      setSlotUploading(slot, false);
    }
  };

  const handleRemoveImage = (
    slot: 'primaryImageUrl' | 'secondImageUrl' | 'thirdImageUrl' | 'fourthImageUrl',
  ) => {
    onChange({ [slot]: '' });
    setSlotError(slot, null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-bold text-[#0e2a47] mb-1">Pricing & Images</h3>
        <p className="text-sm text-slate-400">Set your pricing and upload deal images</p>
      </div>

      {/* Pricing */}
      <div className="bg-linear-to-br from-slate-50 to-white rounded-2xl border border-slate-100 p-5">
        <h4 className="text-sm font-bold text-[#0e2a47] mb-4">Pricing</h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-0.5">Original Price ($)</label>
            <p className="text-[10px] text-slate-400 mb-1.5 leading-tight">Fake high price to show discount</p>
            <input
              type="number"
              value={data.originalPrice ?? ''}
              onChange={(e) => onChange({ originalPrice: e.target.value ? Number(e.target.value) : undefined })}
              placeholder="0.00"
              min={0}
              step={0.01}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm text-[#0e2a47] placeholder:text-slate-300 focus:outline-none focus:border-[#2dd4af] focus:ring-2 focus:ring-[#2dd4af]/10 transition-all"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-0.5">Deal Price ($)</label>
            <p className="text-[10px] text-slate-400 mb-1.5 leading-tight">Your actual selling price</p>
            <input
              type="number"
              value={data.dealPrice ?? ''}
              onChange={(e) => onChange({ dealPrice: e.target.value ? Number(e.target.value) : undefined })}
              placeholder="0.00"
              min={0}
              step={0.01}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm text-[#0e2a47] placeholder:text-slate-300 focus:outline-none focus:border-[#2dd4af] focus:ring-2 focus:ring-[#2dd4af]/10 transition-all font-bold"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0e2a47] mb-0.5">Displayed Price ($)</label>
            <p className="text-[10px] text-[#2dd4af] font-semibold mb-1.5 leading-tight">Includes 3% platform commission</p>
            <input
              type="number"
              value={data.dealPrice ? Math.round(data.dealPrice * 1.03) : ''}
              disabled
              placeholder="0.00"
              className="w-full px-4 py-3 rounded-xl border border-emerald-100 bg-emerald-50/50 text-sm text-[#0e2a47] placeholder:text-slate-300 focus:outline-none transition-all font-bold opacity-80 cursor-not-allowed"
            />
          </div>
        </div>

        {data.originalPrice && data.dealPrice && data.originalPrice > data.dealPrice && (
          <div className="mt-3 flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-100">
            <svg viewBox="0 0 24 24" className="w-4 h-4 text-emerald-600 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span className="text-xs font-semibold text-emerald-700">
              {Math.round(((data.originalPrice - Math.round(data.dealPrice * 1.03)) / data.originalPrice) * 100)}% discount applied vs Displayed Price
            </span>
          </div>
        )}
      </div>

      {/* Images */}
      <div className="bg-linear-to-br from-slate-50 to-white rounded-2xl border border-slate-100 p-5">
        <h4 className="text-sm font-bold text-[#0e2a47] mb-4">Images</h4>
        <p className="text-xs text-slate-400 mb-4">
          Upload JPG, JPEG, PNG, or WEBP files. Maximum file size: 5MB.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {IMAGE_SLOTS.map(({ key, label, required }) => (
            <div key={key}>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                {label}
                {required && <span className="text-[#ff7b54] ml-1">*</span>}
              </label>

              <div className="rounded-xl border border-slate-200 bg-white p-2">
                <div className="relative h-30 rounded-lg overflow-hidden bg-slate-100 mb-2">
                  <img
                    src={data[key] || DEFAULT_DEAL_IMAGE_URL}
                    alt={label}
                    className="w-full h-full object-cover"
                    onError={(event) => {
                      event.currentTarget.src = DEFAULT_DEAL_IMAGE_URL;
                    }}
                  />
                  {uploadingBySlot[key] && (
                    <div className="absolute inset-0 bg-[#0e2a47]/55 flex items-center justify-center">
                      <span className="text-white text-xs font-semibold animate-pulse">Uploading...</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <label className="flex-1">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                      onChange={(e) => {
                        void handleFileChange(key, e.target.files?.[0] ?? null);
                        e.currentTarget.value = '';
                      }}
                      className="hidden"
                      disabled={uploadingBySlot[key]}
                    />
                    <span className="w-full inline-flex justify-center items-center px-3 py-2 rounded-lg text-xs font-semibold text-[#0e2a47] bg-[#e8fffa] hover:bg-[#d9fbf3] transition-all cursor-pointer">
                      {data[key] ? 'Replace' : 'Upload'}
                    </span>
                  </label>

                  {data[key] && (
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(key)}
                      className="px-3 py-2 rounded-lg text-xs font-semibold text-[#b45309] bg-amber-50 hover:bg-amber-100 transition-all border border-amber-100 cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>

              {uploadErrorBySlot[key] && (
                <p className="mt-1.5 text-[11px] text-red-500 font-medium">{uploadErrorBySlot[key]}</p>
              )}
            </div>
          ))}
        </div>
        {isUploading && (
          <p className="mt-3 text-xs text-[#0e2a47] font-semibold">
            Please wait until image uploads finish before moving forward.
          </p>
        )}
      </div>
    </div>
  );
};

export default PricingStep;
