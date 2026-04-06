import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/useAuth';
import { api } from '../lib/api';

type DealRequestWizardProps = {
  showIntro?: boolean;
  compact?: boolean;
  showInlineSuccess?: boolean;
  onSuccess?: (message: string) => void;
};

type BudgetOption = {
  label: string;
  value: string;
};

type StepKey =
  | 'destination'
  | 'travelDates'
  | 'budget'
  | 'travelers'
  | 'preferences'
  | 'accommodation'
  | 'additionalRequests'
  | 'review';

type DealRequestFormState = {
  contactNumber: string;
  destination: string;
  startDate: string;
  endDate: string;
  budget: string;
  adults: number;
  children: number;
  travelerType: string;
  preferences: string[];
  accommodationType: string;
  additionalRequests: string;
};

const steps: { key: StepKey; label: string }[] = [
  { key: 'destination', label: 'Destination' },
  { key: 'travelDates', label: 'Dates' },
  { key: 'budget', label: 'Budget' },
  { key: 'travelers', label: 'Travelers' },
  { key: 'preferences', label: 'Preferences' },
  { key: 'accommodation', label: 'Stay' },
  { key: 'additionalRequests', label: 'Requests' },
  { key: 'review', label: 'Review' },
];

const destinationOptions = ['Malé', 'Maafushi', 'Ari Atoll', 'Baa Atoll', 'Addu City', 'Hulhumalé', 'Vaavu Atoll', 'Thulusdhoo'];

const budgetOptions: BudgetOption[] = [
  { label: '$500 - $1,000', value: '$500 - $1,000' },
  { label: '$1,000 - $3,000', value: '$1,000 - $3,000' },
  { label: '$3,000 - $5,000', value: '$3,000 - $5,000' },
  { label: '$5,000+', value: '$5,000+' },
];

const travelerTypes = ['Solo', 'Couple', 'Family', 'Friends', 'Work Colleagues'];
const preferenceOptions = [
  'Sunset Cruising',
  'Manta Snorkeling',
  'Whale Shark Snorkeling',
  'Nurse Shark Snorkeling',
  'Turtle Snorkeling',
  'Scuba Diving',
  'Beach BBQ',
  'Island Hopping',
  'Dolphin Watching',
  'Sandbank Picnic',
];
const accommodationOptions = ['Hotel', 'Resort', 'Villa', 'Any'];

const initialFormState = (contactNumber = ''): DealRequestFormState => ({
  contactNumber,
  destination: '',
  startDate: '',
  endDate: '',
  budget: '',
  adults: 2,
  children: 0,
  travelerType: 'Couple',
  preferences: ['Beach'],
  accommodationType: 'Any',
  additionalRequests: '',
});

const DealRequestWizard: React.FC<DealRequestWizardProps> = ({
  showIntro = true,
  compact = false,
  showInlineSuccess = true,
  onSuccess,
}) => {
  const { user, loading } = useAuth();
  const [form, setForm] = useState<DealRequestFormState>(() => initialFormState(''));
  const [currentStep, setCurrentStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user?.contactNumber) {
      setForm((prev) => ({
        ...prev,
        contactNumber: prev.contactNumber || user.contactNumber || '',
      }));
    }
  }, [user?.contactNumber]);

  const progressPercent = ((currentStep + 1) / steps.length) * 100;
  const currentStepLabel = steps[currentStep]?.label ?? 'Request';

  const updateField = <K extends keyof DealRequestFormState>(key: K, value: DealRequestFormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const togglePreference = (preference: string) => {
    setForm((prev) => ({
      ...prev,
      preferences: prev.preferences.includes(preference)
        ? prev.preferences.filter((item) => item !== preference)
        : [...prev.preferences, preference],
    }));
  };

  const goNext = () => {
    setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1));
  };

  const goBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  };

  const buildMessage = () => {
    const summaryLines = [
      `Destination: Maldives - ${form.destination || 'Not specified'}`,
      `Travel dates: ${form.startDate} to ${form.endDate}`,
      `Budget: ${form.budget}`,
      `Travelers: ${form.adults} adults, ${form.children} children, ${form.travelerType}`,
      `Preferences: ${form.preferences.join(', ')}`,
      `Accommodation: ${form.accommodationType}`,
      form.additionalRequests ? `Additional requests: ${form.additionalRequests}` : null,
    ].filter(Boolean);

    return summaryLines.join('\n');
  };

  const handleSubmit = async () => {
    if (!user) {
      setError('Please sign in before submitting a deal request.');
      return;
    }

    if (!form.contactNumber.trim() || form.contactNumber.trim().length < 7) {
      setError('Please enter a valid contact number.');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      await api.post('/deal-requests', {
        message: buildMessage(),
        contactNumber: form.contactNumber.trim(),
      });
      const successMessage = 'Your request has been sent to our team.';
      if (showInlineSuccess) {
        setSuccess(successMessage);
      }
      onSuccess?.(successMessage);
    } catch (submitError: unknown) {
      setError(submitError instanceof Error ? submitError.message : 'Failed to submit request');
    } finally {
      setSubmitting(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="space-y-4">
            <div className="rounded-xl border border-cyan-200 bg-cyan-50 px-4 py-3 text-xs font-medium text-cyan-900">
              Destination Country: <span className="font-bold">Maldives</span>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600">City / Island / Atoll</label>
              <select
                value={form.destination}
                onChange={(event) => updateField('destination', event.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
              >
                <option value="">Select destination</option>
                {destinationOptions.map((destination) => (
                  <option key={destination} value={destination}>
                    {destination}
                  </option>
                ))}
              </select>
            </div>
          </div>
        );
      case 1:
        return (
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600">Start Date</label>
              <input
                type="date"
                value={form.startDate}
                onChange={(event) => updateField('startDate', event.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600">End Date</label>
              <input
                type="date"
                value={form.endDate}
                onChange={(event) => updateField('endDate', event.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              {budgetOptions.map((option) => (
                <button
                  type="button"
                  key={option.value}
                  onClick={() => updateField('budget', option.value)}
                  className={`rounded-2xl border px-4 py-4 text-left text-sm font-semibold transition-all ${
                    form.budget === option.value
                      ? 'border-cyan-500 bg-cyan-50 text-cyan-800 shadow-sm'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-cyan-200 hover:bg-cyan-50/50'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        );
      case 3:
        return (
          <div className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Adults</p>
                    <p className="text-xs text-slate-500">16+ years</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateField('adults', Math.max(1, form.adults - 1))}
                      className="h-9 w-9 rounded-full border border-slate-200 text-slate-700 transition-colors hover:bg-slate-50"
                    >
                      −
                    </button>
                    <span className="min-w-8 text-center text-lg font-bold text-slate-900">{form.adults}</span>
                    <button
                      type="button"
                      onClick={() => updateField('adults', form.adults + 1)}
                      className="h-9 w-9 rounded-full border border-slate-200 text-slate-700 transition-colors hover:bg-slate-50"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Children</p>
                    <p className="text-xs text-slate-500">0-15 years</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateField('children', Math.max(0, form.children - 1))}
                      className="h-9 w-9 rounded-full border border-slate-200 text-slate-700 transition-colors hover:bg-slate-50"
                    >
                      −
                    </button>
                    <span className="min-w-8 text-center text-lg font-bold text-slate-900">{form.children}</span>
                    <button
                      type="button"
                      onClick={() => updateField('children', form.children + 1)}
                      className="h-9 w-9 rounded-full border border-slate-200 text-slate-700 transition-colors hover:bg-slate-50"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-600">Travel group</label>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                {travelerTypes.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => updateField('travelerType', type)}
                    className={`rounded-2xl border px-4 py-3 text-sm font-semibold transition-all ${
                      form.travelerType === type
                        ? 'border-cyan-500 bg-cyan-50 text-cyan-800'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-cyan-200 hover:bg-cyan-50/50'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          </div>
        );
      case 4:
        return (
          <div className="space-y-3">
            <label className="text-xs font-semibold text-slate-600">Choose your preferences</label>
            <div className="flex flex-wrap gap-3">
              {preferenceOptions.map((preference) => {
                const selected = form.preferences.includes(preference);
                return (
                  <button
                    type="button"
                    key={preference}
                    onClick={() => togglePreference(preference)}
                    className={`rounded-full border px-4 py-2 text-sm font-semibold transition-all ${
                      selected
                        ? 'border-cyan-500 bg-cyan-50 text-cyan-800 shadow-sm'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-cyan-200 hover:bg-cyan-50/50'
                    }`}
                  >
                    {preference}
                  </button>
                );
              })}
            </div>
          </div>
        );
      case 5:
        return (
          <div className="grid gap-3 sm:grid-cols-2">
            {accommodationOptions.map((option) => (
              <button
                type="button"
                key={option}
                onClick={() => updateField('accommodationType', option)}
                className={`rounded-2xl border px-4 py-4 text-left text-sm font-semibold transition-all ${
                  form.accommodationType === option
                    ? 'border-cyan-500 bg-cyan-50 text-cyan-800 shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-cyan-200 hover:bg-cyan-50/50'
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        );
      case 6:
        return (
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600">Additional requests</label>
            <textarea
              value={form.additionalRequests}
              onChange={(event) => updateField('additionalRequests', event.target.value)}
              placeholder="Anything else we should know? Optional: transfers, meals, activities, accessibility, etc."
              rows={6}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 resize-none"
            />
          </div>
        );
      default:
        return (
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <dl className="space-y-3 text-sm text-slate-700">
                <div className="flex justify-between gap-4 border-b border-slate-200/70 pb-2">
                  <dt>Destination</dt>
                  <dd className="font-medium text-slate-900">Maldives - {form.destination || 'Not specified'}</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-slate-200/70 pb-2">
                  <dt>Dates</dt>
                  <dd className="font-medium text-slate-900">{form.startDate} to {form.endDate}</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-slate-200/70 pb-2">
                  <dt>Budget</dt>
                  <dd className="font-medium text-slate-900">{form.budget}</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-slate-200/70 pb-2">
                  <dt>Travelers</dt>
                  <dd className="font-medium text-slate-900">{form.adults} adults, {form.children} children, {form.travelerType}</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-slate-200/70 pb-2">
                  <dt>Preferences</dt>
                  <dd className="font-medium text-slate-900 text-right">{form.preferences.join(', ')}</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-slate-200/70 pb-2">
                  <dt>Accommodation</dt>
                  <dd className="font-medium text-slate-900">{form.accommodationType}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt>Extra notes</dt>
                  <dd className="font-medium text-slate-900 text-right">{form.additionalRequests || 'None'}</dd>
                </div>
              </dl>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="w-full rounded-[1.75rem] border border-slate-200 bg-white shadow-sm overflow-hidden">
      {showIntro && (
        <div className={`bg-linear-to-r from-cyan-500 to-blue-600 text-white ${compact ? 'px-5 py-5' : 'px-6 py-7'}`}>
          <p className="text-xs uppercase tracking-[0.28em] text-cyan-50/90 font-semibold">Need a custom package?</p>
          <h1 className={`${compact ? 'mt-1 text-xl md:text-2xl' : 'mt-2 text-2xl md:text-3xl'} font-bold`}>Request a Deal</h1>
          <p className={`mt-2 max-w-2xl text-sm text-cyan-50/90 ${compact ? 'hidden md:block' : ''}`}>Build your trip step by step and we’ll prepare a tailored travel deal for you.</p>
        </div>
      )}

      <div className={compact ? 'p-4 md:p-5' : 'p-5 md:p-7'}>
        {loading ? (
          <div className="py-12 text-center text-slate-500">Loading...</div>
        ) : !user ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-800 text-sm">
            You need to sign in first to submit a deal request.
          </div>
        ) : (
          <form 
            className={compact ? 'space-y-4' : 'space-y-6'}
          >
            <div className="grid gap-4 md:grid-cols-[1.3fr_0.7fr]">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600">Contact Number</label>
                <input
                  value={form.contactNumber}
                  onChange={(event) => updateField('contactNumber', event.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  placeholder="Your phone number"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600">Requester</label>
                <input
                  value={user.name || user.email}
                  disabled
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500"
                />
              </div>
            </div>

            <div className={compact ? 'space-y-2' : 'space-y-3'}>
              <div className={`flex items-center justify-between gap-3 ${compact ? 'flex-col items-start md:flex-row md:items-center' : ''}`}>
                <div>
                  <p className={`text-xs font-semibold uppercase tracking-[0.24em] text-cyan-600 ${compact ? 'tracking-[0.18em]' : ''}`}>Step {currentStep + 1} of {steps.length}</p>
                  <h2 className={`mt-1 font-bold text-slate-900 ${compact ? 'text-base md:text-lg' : 'text-lg'}`}>{currentStepLabel}</h2>
                </div>
                <div className={`text-xs text-slate-500 ${compact ? 'hidden md:block text-right' : 'text-right'}`}>
                  <p>Custom travel request</p>
                </div>
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-linear-to-r from-lime-400 to-emerald-600 transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              <div className={compact ? 'flex gap-2 overflow-x-auto pb-1 pr-1' : 'grid grid-cols-2 gap-2 md:grid-cols-4 xl:grid-cols-8'}>
                {steps.map((step, index) => {
                  const active = index === currentStep;
                  const completed = index < currentStep;
                  return (
                    <button
                      type="button"
                      onClick={() => setCurrentStep(index)}
                      key={step.key}
                      className={`rounded-2xl border text-center transition-all ${compact ? 'min-w-22 px-2 py-2' : 'px-3 py-3'} ${
                        active
                            ? 'border-lime-500 bg-lime-50 text-lime-800'
                            : completed
                                ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                                : 'border-slate-200 bg-white text-slate-400'
                      }`}
                    >
                      <div className={`mx-auto ${compact ? 'mb-1 h-6 w-6' : 'mb-2 h-7 w-7'} flex items-center justify-center rounded-full text-xs font-bold ${active || completed ? 'bg-white/90' : 'bg-slate-100'}`}>
                        {index + 1}
                      </div>
                      <p className={`${compact ? 'text-[10px]' : 'text-[11px]'} font-semibold leading-tight`}>{step.label}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div key={currentStep} className={`${compact ? 'min-h-56' : 'min-h-70'} animate-in fade-in slide-in-from-right-2 duration-200`}>
              {renderStepContent()}
            </div>

            {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}

            <div className={`flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between ${compact ? 'pt-1' : ''}`}>
              <button
                type="button"
                onClick={goBack}
                disabled={currentStep === 0 || submitting}
                className={`rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 ${compact ? 'sm:px-4 sm:py-2' : ''}`}
              >
                Back
              </button>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setForm(initialFormState(user.contactNumber || ''));
                    setCurrentStep(0);
                    setError(null);
                    setSuccess(null);
                  }}
                  className={`rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 ${compact ? 'sm:px-4 sm:py-2' : ''}`}
                >
                  Reset
                </button>

                {currentStep < steps.length - 1 ? (
                  <button
                    type="button"
                    onClick={goNext}
                    className={`rounded-xl bg-[#2dd4af] px-5 py-2.5 text-sm font-semibold text-[#fdfdfd] shadow-lg shadow-[#2dd4af]/20 transition-all hover:scale-[1.01] hover:bg-[#25b898] hover:shadow-xl hover:shadow-[#2dd4af]/30 ${compact ? 'sm:px-4 sm:py-2' : ''}`}
                  >
                    Next
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={submitting || !!success}
                    className={`rounded-xl bg-[#2dd4af] px-5 py-2.5 text-sm font-semibold text-[#0e2a47] shadow-lg shadow-[#2dd4af]/20 transition-all hover:scale-[1.01] hover:bg-[#25b898] hover:shadow-xl hover:shadow-[#2dd4af]/30 disabled:cursor-not-allowed disabled:opacity-50 ${compact ? 'sm:px-4 sm:py-2' : ''}`}
                  >
                    {submitting ? 'Submitting...' : success ? 'Request Submitted ✓' : 'Submit Request'}
                  </button>
                )}
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default DealRequestWizard;
