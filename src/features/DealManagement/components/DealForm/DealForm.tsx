import React, { useState } from 'react';
import axios from 'axios';
import StepIndicator from './StepIndicator';
import BasicInfoStep from './BasicInfoStep';
import PricingStep from './PricingStep';
import DetailsStep from './DetailsStep';
import type { CreateDealFormData } from '../../types/deals.types';
import { MerchantActionButton } from '../../../../features/MerchantDashboard/components/MerchantUI';

interface DealFormProps {
  onSubmit: (data: CreateDealFormData) => Promise<void>;
  onCancel: () => void;
  initialData?: Partial<CreateDealFormData>;
  isEdit?: boolean;
}

const STEPS = ['Basic Info', 'Pricing & Images', 'Details'];

const defaultFormData: CreateDealFormData = {
  title: '',
  description: '',
  location: '',
  category: '',
  durationType: 'days',
  durationDays: undefined,
  durationHours: undefined,
  dealPrice: undefined,
  originalPrice: undefined,
  displayedPrice: undefined,
  primaryImageUrl: '',
  secondImageUrl: '',
  thirdImageUrl: '',
  fourthImageUrl: '',
  itineraries: [],
  inclusions: [],
  exclusions: [],
};

const DealForm: React.FC<DealFormProps> = ({ onSubmit, onCancel, initialData, isEdit }) => {
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState<CreateDealFormData>({
    ...defaultFormData,
    ...initialData,
  });
  const [loading, setLoading] = useState(false);
  const [isUploadingImages, setIsUploadingImages] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (partial: Partial<CreateDealFormData>) => {
    setFormData((prev) => ({ ...prev, ...partial }));
  };

  const handleNext = () => {
    if (step === 0) {
      if (!formData.title.trim()) {
        setError('Deal title is required');
        return;
      }
      if (!formData.location?.trim()) {
        setError('Location is required');
        return;
      }
      if (!formData.category?.trim()) {
        setError('Category is required');
        return;
      }
      if (!formData.durationDays) {
        setError('Number of Days is required');
        return;
      }
    }

    if (step === 1 && isUploadingImages) {
      setError('Please wait until all images finish uploading.');
      return;
    }

    if (step === 1) {
      if (formData.originalPrice === undefined || Number.isNaN(formData.originalPrice)) {
        setError('Original Price is required');
        return;
      }

      if (formData.dealPrice === undefined || Number.isNaN(formData.dealPrice)) {
        setError('Deal Price is required');
        return;
      }
    }

    setError(null);
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const handleBack = () => {
    setError(null);
    setStep((s) => Math.max(s - 1, 0));
  };

  const buildRowValidationMessage = () => {
    const itineraryIssues = (formData.itineraries || [])
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => !item.title?.trim())
      .map(({ index }) => `Itinerary day ${index + 1} needs a title.`);

    const inclusionIssues = (formData.inclusions || [])
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => !item.description?.trim())
      .map(({ index }) => `Inclusion ${index + 1} needs a description.`);

    const exclusionIssues = (formData.exclusions || [])
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => !item.description?.trim())
      .map(({ index }) => `Exclusion ${index + 1} needs a description.`);

    const issues = [...itineraryIssues, ...inclusionIssues, ...exclusionIssues];
    if (issues.length === 0) return null;

    return `Please complete the highlighted rows before creating the deal: ${issues.join(' ')}`;
  };

  const handleSubmit = async () => {
    if (!formData.title.trim()) {
      setError('Deal title is required');
      return;
    }

    if (!formData.durationDays) {
      setError('Number of Days is required');
      return;
    }

    const rowValidationMessage = buildRowValidationMessage();
    if (rowValidationMessage) {
      setError(rowValidationMessage);
      return;
    }

    const itineraryDays = (formData.itineraries || []).length;
    if (itineraryDays !== formData.durationDays) {
      const expectedLabel = formData.durationDays === 1 ? '1 day' : `${formData.durationDays} days`;
      const actualLabel = itineraryDays === 1 ? '1 itinerary day' : `${itineraryDays} itinerary days`;
      const difference = Math.abs(formData.durationDays - itineraryDays);
      const actionLabel = itineraryDays < formData.durationDays
        ? `Please add ${difference === 1 ? '1 more itinerary day' : `${difference} more itinerary days`}.`
        : `Please remove ${difference === 1 ? '1 itinerary day' : `${difference} itinerary days`}.`;

      setError(
        `Your package duration is set to ${expectedLabel}, but you have added ${actualLabel}. ${actionLabel} The number of itinerary days must match the package duration before you can create the deal.`
      );
      return;
    }

    if (isUploadingImages) {
      setError('Please wait until all images finish uploading.');
      return;
    }

    setError(null);
    setLoading(true);
    try {
      // Clean up empty optional strings to undefined to satisfy backend strict validation
      const cleanedData = { ...formData };
      cleanedData.durationType = 'days';
      cleanedData.durationHours = undefined;
      const keysToClean: (keyof CreateDealFormData)[] = [
        'description', 'primaryImageUrl', 'secondImageUrl', 'thirdImageUrl', 'fourthImageUrl'
      ];
      keysToClean.forEach(key => {
        if (cleanedData[key] === '') {
          delete cleanedData[key];
        }
      });
      await onSubmit(cleanedData);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const respData = err.response?.data;
        if (respData?.errors) {
          // format zod errors into a string
          const errorMsgs = Object.entries(respData.errors)
            .map(([field, msgs]) => `${field}: ${(msgs as string[]).join(', ')}`)
            .join(' | ');
          setError(errorMsgs);
        } else {
          setError(respData?.message || err.message || 'Failed to save deal');
        }
      } else {
        setError(err instanceof Error ? err.message : 'Failed to save deal');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="px-4 lg:px-8 py-6 w-full max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-[#0e2a47]">{isEdit ? 'Edit Deal' : 'Create New Deal'}</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            {isEdit ? 'Update your deal information' : 'Set up a new travel package for your customers'}
          </p>
        </div>
        <MerchantActionButton
          onClick={onCancel}
          variant="secondary"
          showArrow={false}
        >
          Close
        </MerchantActionButton>
      </div>

      {/* Step Indicator */}
      <StepIndicator steps={STEPS} currentStep={step} />

      {/* Error */}
      {error && (
        <div className="mb-4 flex items-center gap-2 px-4 py-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm font-medium">
          <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" />
          </svg>
          {error}
        </div>
      )}

      {/* Form Card */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 min-h-125 h-[60vh] max-h-175 overflow-y-auto custom-scrollbar">
        {step === 0 && <BasicInfoStep data={formData} onChange={handleChange} />}
        {step === 1 && (
          <PricingStep
            data={formData}
            onChange={handleChange}
            onUploadStatusChange={setIsUploadingImages}
          />
        )}
        {step === 2 && <DetailsStep data={formData} onChange={handleChange} />}
      </div>

      {/* Footer Actions */}
      <div className="flex items-center justify-between mt-6">
        <MerchantActionButton
          onClick={step === 0 ? onCancel : handleBack}
          variant="secondary"
          showArrow={step !== 0}
        >
          {step === 0 ? 'Cancel' : '← Back'}
        </MerchantActionButton>

        {step < STEPS.length - 1 ? (
          <MerchantActionButton
            onClick={handleNext}
            variant="primary"
          >
            Next →
          </MerchantActionButton>
        ) : (
          <MerchantActionButton
            onClick={handleSubmit}
            variant="primary"
            disabled={loading || isUploadingImages}
          >
            {loading && (
              <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
                <path d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" fill="currentColor" className="opacity-75" />
              </svg>
            )}
            {isUploadingImages ? 'Uploading Images...' : isEdit ? 'Save Changes' : 'Create Deal'}
          </MerchantActionButton>
        )}
      </div>
    </div>
  );
};

export default DealForm;
