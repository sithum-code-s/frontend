import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/useAuth';
import { api } from '../../../lib/api';

//////////////////////////////////////////////////////
// STEP OPTIONS DATA
//////////////////////////////////////////////////////

const TRAVEL_STYLES = [
  { value: 'luxury', label: 'Luxury Escape', icon: '✨', desc: 'Private villas, premium resorts' },
  { value: 'romantic', label: 'Romantic Getaway', icon: '💑', desc: 'Honeymoon, couples retreat' },
  { value: 'relaxation', label: 'Relaxation', icon: '🏖️', desc: 'Beach, spa, slow living' },
  { value: 'diving', label: 'Diving Adventure', icon: '🤿', desc: 'Reefs, sharks, manta rays' },
  { value: 'budget', label: 'Budget Island Life', icon: '🎒', desc: 'Local islands, guesthouses' },
  { value: 'eco', label: 'Eco & Marine', icon: '🌿', desc: 'Sustainable, conservation' },
];

const LOCATIONS = [
  { value: 'male_atoll', label: 'North Malé Atoll', icon: '🏝️' },
  { value: 'south_male', label: 'South Malé Atoll', icon: '🌊' },
  { value: 'ari_atoll', label: 'Ari Atoll', icon: '🐠' },
  { value: 'baa_atoll', label: 'Baa Atoll (UNESCO)', icon: '🪸' },
  { value: 'vaavu_atoll', label: 'Vaavu Atoll', icon: '🦈' },
  { value: 'laccadive', label: 'Lhaviyani Atoll', icon: '🌅' },
];

const ACCOMMODATION_TYPES = [
  { value: 'overwater_villa', label: 'Overwater Villa', icon: '🏝️' },
  { value: 'beach_villa', label: 'Beach Villa', icon: '🏖️' },
  { value: 'private_island', label: 'Private Island Resort', icon: '🌴' },
  { value: 'boutique_resort', label: 'Boutique Resort', icon: '✨' },
  { value: 'guesthouse', label: 'Local Guesthouse', icon: '🏠' },
  { value: 'liveaboard', label: 'Liveaboard Yacht', icon: '🛥️' },
];

const ACTIVITIES = [
  { value: 'snorkeling', label: 'Snorkeling', icon: '🤿' },
  { value: 'scuba_diving', label: 'Scuba Diving', icon: '🐠' },
  { value: 'manta_swim', label: 'Swim with Manta Rays', icon: '🪶' },
  { value: 'shark_diving', label: 'Shark Diving', icon: '🦈' },
  { value: 'sandbank', label: 'Sandbank Picnic', icon: '🏝️' },
  { value: 'sunset_cruise', label: 'Sunset Dolphin Cruise', icon: '🌅' },
  { value: 'spa', label: 'Overwater Spa', icon: '💆‍♀️' },
  { value: 'jet_ski', label: 'Jet Ski / Water Sports', icon: '🚤' },
];

const TRIP_DURATIONS = [
  { value: 'weekend', label: '2–3 days', desc: 'Quick weekend getaway' },
  { value: 'week', label: '5–7 days', desc: 'Full week vacation' },
  { value: 'two_weeks', label: '10–14 days', desc: 'Extended holiday' },
  { value: 'month', label: '30+ days', desc: 'Long-term travel' },
];

const GROUP_TYPES = [
  { value: 'solo', label: 'Solo', icon: '🧑' },
  { value: 'couple', label: 'Couple', icon: '💑' },
  { value: 'family', label: 'Family', icon: '👨‍👩‍👧‍👦' },
  { value: 'friends', label: 'Friends', icon: '👯' },
];

const TRANSFER_TYPES = [
  { value: 'speedboat', label: 'Speedboat', icon: '🚤' },
  { value: 'seaplane', label: 'Seaplane', icon: '🛩️' },
  { value: 'domestic', label: 'Domestic Flight', icon: '✈️' },
];

const DIVER_LEVELS = [
  { value: 'non_diver', label: 'Not a Diver', icon: '🏊', desc: 'No diving experience' },
  { value: 'beginner', label: 'Beginner', icon: '🤿', desc: 'Never dived or recently certified' },
  { value: 'intermediate', label: 'Intermediate', icon: '🐠', desc: 'Comfortable at depth' },
  { value: 'advanced', label: 'Advanced', icon: '🦈', desc: '70+ dives' },
  { value: 'instructor', label: 'Instructor', icon: '👨‍🏫', desc: 'Certified instructor+' },
];

const TOTAL_STEPS = 8;

//////////////////////////////////////////////////////
// COMPONENT
//////////////////////////////////////////////////////

const UserOnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const { fetchUser } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Personal info state
  const [phoneNumber, setPhoneNumber] = useState('');
  const [privacyAgreed, setPrivacyAgreed] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(true);

  // Preferences state
  const [travelStyle, setTravelStyle] = useState<string[]>([]);
  const [budgetMin, setBudgetMin] = useState(100);
  const [budgetMax, setBudgetMax] = useState(5000);
  const [preferredLocations, setPreferredLocations] = useState<string[]>([]);
  const [accommodationTypes, setAccommodationTypes] = useState<string[]>([]);
  const [activityInterests, setActivityInterests] = useState<string[]>([]);
  const [diverLevel, setDiverLevel] = useState('');
  const [tripDuration, setTripDuration] = useState('');
  const [travelGroupType, setTravelGroupType] = useState('');
  const [transportPreference, setTransportPreference] = useState('');

  const toggleArray = (arr: string[], value: string, setter: React.Dispatch<React.SetStateAction<string[]>>) => {
    setter(arr.includes(value) ? arr.filter(v => v !== value) : [...arr, value]);
  };

  const canProceed = () => {
    switch (step) {
      case 1: return travelStyle.length > 0;
      case 2: return budgetMin < budgetMax;
      case 3: return preferredLocations.length > 0;
      case 4: return accommodationTypes.length > 0;
      case 5: return activityInterests.length > 0;
      case 6: return diverLevel !== '';
      case 7: return tripDuration !== '' && travelGroupType !== '' && transportPreference !== '';
      case 8: return phoneNumber.trim().length > 0;
      default: return false;
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    try {
      // Save preferences
      await api.post('/user-preferences', {
        travelStyle,
        budgetMin,
        budgetMax,
        preferredLocations,
        accommodationTypes,
        activityInterests,
        diverLevel,
        tripDuration,
        travelGroupType,
        transportPreference,
      });

      // Update user profile with phone number
      if (phoneNumber.trim()) {
        await api.patch('/user-profile', {
          contactNumber: phoneNumber,
        });
      }

      await fetchUser();
      navigate('/');
    } catch (err: unknown) {
      setError(axios.isAxiosError(err) ? (err.response?.data?.message || err.message) : 'Failed to save preferences');
    } finally {
      setLoading(false);
    }
  };

  const progressPercent = (step / TOTAL_STEPS) * 100;

  // Privacy Modal Component
  const PrivacyModal = () => (
    <div className={`fixed inset-0 flex items-center justify-center z-50 transition-opacity duration-300 ${showPrivacyModal ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
      <div className="fixed inset-0 bg-black/50" onClick={() => {}} />
      <div className="relative bg-white rounded-2xl shadow-2xl max-w-md mx-4 p-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
        <div className="text-center mb-6">
          <div className="text-4xl mb-3">🔒</div>
          <h2 className="text-2xl font-bold text-[#0e2a47]" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
            Your Privacy Matters
          </h2>
        </div>

        <div className="space-y-4 mb-8">
          <p className="text-gray-700 text-sm leading-relaxed">
            <strong>Data Protection Notice:</strong> Your personal information is safe with us.
          </p>
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 space-y-2">
            <p className="text-sm text-gray-700">
              ✓ Your data is encrypted and securely stored
            </p>
            <p className="text-sm text-gray-700">
              ✓ We never share your information with third parties
            </p>
            <p className="text-sm text-gray-700">
              ✓ You can update or delete your data anytime
            </p>
            <p className="text-sm text-gray-700">
              ✓ We comply with international privacy regulations
            </p>
          </div>
        </div>

        <label className="flex items-center gap-3 mb-6 cursor-pointer">
          <input
            type="checkbox"
            checked={privacyAgreed}
            onChange={(e) => setPrivacyAgreed(e.target.checked)}
            className="w-5 h-5 accent-emerald-500 cursor-pointer"
          />
          <span className="text-sm text-gray-700">
            I acknowledge that I've read and understand the privacy notice
          </span>
        </label>

        <button
          onClick={() => setShowPrivacyModal(false)}
          disabled={!privacyAgreed}
          className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Continue to Onboarding
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-linear-to-br from-[#0e2a47] via-[#112d4e] to-[#0a192f] flex flex-col">
      {/* Privacy Modal */}
      {showPrivacyModal && <PrivacyModal />}

      {/* Top bar */}
      <div className="px-6 py-4 flex items-center justify-between" style={{ opacity: showPrivacyModal ? 0.5 : 1 }}>
        <div className="flex items-center gap-2">
          <img src="/logo1.png" alt="Beyond Isla" className="w-8 h-8 object-contain" />
          <span className="text-white font-bold text-lg">Beyond Isla</span>
        </div>
        <span className="text-white/50 text-xs">{showPrivacyModal ? 'Privacy Notice' : `Step ${step} of ${TOTAL_STEPS}`}</span>
      </div>

      {/* Progress bar */}
      <div className="px-6" style={{ opacity: showPrivacyModal ? 0.5 : 1, pointerEvents: showPrivacyModal ? 'none' : 'auto' }}>
        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-linear-to-r from-emerald-400 to-emerald-500 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center px-6 py-8" style={{ opacity: showPrivacyModal ? 0.5 : 1, pointerEvents: showPrivacyModal ? 'none' : 'auto' }}>
        <div className="w-full max-w-xl">
          {/* Step 1: Travel Style */}
          {step === 1 && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="text-center">
                <h1 className="text-3xl font-bold text-white mb-2" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                  What's your travel style?
                </h1>
                <p className="text-white/60 text-sm">Select all that describe your ideal vacation</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {TRAVEL_STYLES.map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => toggleArray(travelStyle, opt.value, setTravelStyle)}
                    className={`p-4 rounded-2xl border-2 text-left transition-all duration-200 ${
                      travelStyle.includes(opt.value)
                        ? 'border-emerald-400 bg-emerald-400/10 shadow-lg shadow-emerald-500/10'
                        : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/8'
                    }`}
                  >
                    <span className="text-2xl">{opt.icon}</span>
                    <p className="text-white font-semibold text-sm mt-2">{opt.label}</p>
                    <p className="text-white/40 text-xs mt-0.5">{opt.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Budget */}
          {step === 2 && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="text-center">
                <h1 className="text-3xl font-bold text-white mb-2" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                  Set your budget range
                </h1>
                <p className="text-white/60 text-sm">We'll show deals that match your budget</p>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-8 space-y-8">
                <div className="text-center">
                  <span className="text-4xl font-bold text-emerald-400">${budgetMin}</span>
                  <span className="text-white/40 mx-3">—</span>
                  <span className="text-4xl font-bold text-emerald-400">${budgetMax}</span>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="text-white/60 text-xs uppercase tracking-wider font-semibold">Minimum</label>
                    <input
                      type="range"
                      min={150}
                      max={10000}
                      step={50}
                      value={budgetMin}
                      onChange={(e) => setBudgetMin(Number(e.target.value))}
                      className="w-full accent-emerald-400 mt-2"
                    />
                  </div>
                  <div>
                    <label className="text-white/60 text-xs uppercase tracking-wider font-semibold">Maximum</label>
                    <input
                      type="range"
                      min={50}
                      max={10000}
                      step={50}
                      value={budgetMax}
                      onChange={(e) => setBudgetMax(Number(e.target.value))}
                      className="w-full accent-emerald-400 mt-2"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Preferred Locations */}
          {step === 3 && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="text-center">
                <h1 className="text-3xl font-bold text-white mb-2" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                  Where do you dream of going?
                </h1>
                <p className="text-white/60 text-sm">Pick your favorite destinations</p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {LOCATIONS.map(loc => (
                  <button
                    key={loc.value}
                    onClick={() => toggleArray(preferredLocations, loc.value, setPreferredLocations)}
                    className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all duration-200 ${
                      preferredLocations.includes(loc.value)
                        ? 'border-emerald-400 bg-emerald-400/10 shadow-lg shadow-emerald-500/10'
                        : 'border-white/10 bg-white/5 hover:border-white/20'
                    }`}
                  >
                    <span className="text-3xl">{loc.icon}</span>
                    <span className="text-white text-xs font-semibold">{loc.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 4: Accommodation Types */}
          {step === 4 && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="text-center">
                <h1 className="text-3xl font-bold text-white mb-2" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                  Where would you like to stay?
                </h1>
                <p className="text-white/60 text-sm">Select your preferred accommodation types</p>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {ACCOMMODATION_TYPES.map(acc => (
                  <button
                    key={acc.value}
                    onClick={() => toggleArray(accommodationTypes, acc.value, setAccommodationTypes)}
                    className={`p-5 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all duration-200 ${
                      accommodationTypes.includes(acc.value)
                        ? 'border-emerald-400 bg-emerald-400/10 shadow-lg shadow-emerald-500/10'
                        : 'border-white/10 bg-white/5 hover:border-white/20'
                    }`}
                  >
                    <span className="text-3xl">{acc.icon}</span>
                    <span className="text-white text-xs font-semibold">{acc.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 5: Activities */}
          {step === 5 && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="text-center">
                <h1 className="text-3xl font-bold text-white mb-2" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                  What activities excite you?
                </h1>
                <p className="text-white/60 text-sm">We'll personalize your feed with relevant deals</p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {ACTIVITIES.map(act => (
                  <button
                    key={act.value}
                    onClick={() => toggleArray(activityInterests, act.value, setActivityInterests)}
                    className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all duration-200 ${
                      activityInterests.includes(act.value)
                        ? 'border-emerald-400 bg-emerald-400/10 shadow-lg shadow-emerald-500/10'
                        : 'border-white/10 bg-white/5 hover:border-white/20'
                    }`}
                  >
                    <span className="text-2xl">{act.icon}</span>
                    <span className="text-white text-xs font-semibold text-center">{act.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 6: Diver Level */}
          {step === 6 && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="text-center">
                <h1 className="text-3xl font-bold text-white mb-2" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                  What's your diving experience?
                </h1>
                <p className="text-white/60 text-sm">Help us recommend the perfect diving experiences</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {DIVER_LEVELS.map(level => (
                  <button
                    key={level.value}
                    onClick={() => setDiverLevel(level.value)}
                    className={`p-4 rounded-2xl border-2 text-left transition-all duration-200 ${
                      diverLevel === level.value
                        ? 'border-emerald-400 bg-emerald-400/10 shadow-lg shadow-emerald-500/10'
                        : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/8'
                    }`}
                  >
                    <span className="text-2xl">{level.icon}</span>
                    <p className="text-white font-semibold text-sm mt-2">{level.label}</p>
                    <p className="text-white/40 text-xs mt-0.5">{level.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 7: Trip Duration & Group & Transfer */}
          {step === 7 && (
            <div className="space-y-8 animate-in fade-in duration-300">
              <div className="text-center">
                <h1 className="text-3xl font-bold text-white mb-2" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                  Almost there!
                </h1>
                <p className="text-white/60 text-sm">Just a couple more details</p>
              </div>

              {/* Trip Duration */}
              <div>
                <h3 className="text-white/80 text-sm font-semibold mb-3 uppercase tracking-wider">Preferred trip duration</h3>
                <div className="grid grid-cols-2 gap-3">
                  {TRIP_DURATIONS.map(dur => (
                    <button
                      key={dur.value}
                      onClick={() => setTripDuration(dur.value)}
                      className={`p-4 rounded-2xl border-2 text-left transition-all duration-200 ${
                        tripDuration === dur.value
                          ? 'border-emerald-400 bg-emerald-400/10'
                          : 'border-white/10 bg-white/5 hover:border-white/20'
                      }`}
                    >
                      <p className="text-white font-semibold text-sm">{dur.label}</p>
                      <p className="text-white/40 text-xs mt-0.5">{dur.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Group Type */}
              <div>
                <h3 className="text-white/80 text-sm font-semibold mb-3 uppercase tracking-wider">Who do you travel with?</h3>
                <div className="flex flex-wrap gap-3">
                  {GROUP_TYPES.map(grp => (
                    <button
                      key={grp.value}
                      onClick={() => setTravelGroupType(grp.value)}
                      className={`px-5 py-3 rounded-full border-2 flex items-center gap-2 transition-all duration-200 ${
                        travelGroupType === grp.value
                          ? 'border-emerald-400 bg-emerald-400/10'
                          : 'border-white/10 bg-white/5 hover:border-white/20'
                      }`}
                    >
                      <span className="text-lg">{grp.icon}</span>
                      <span className="text-white text-sm font-medium">{grp.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Transfer Type */}
              <div>
                <h3 className="text-white/80 text-sm font-semibold mb-3 uppercase tracking-wider">
                  Preferred transfer
                </h3>

                <div className="flex flex-wrap gap-3">
                  {TRANSFER_TYPES.map(tr => (
                    <button
                      key={tr.value}
                      onClick={() => setTransportPreference(tr.value)}
                      className={`px-5 py-3 rounded-full border-2 flex items-center gap-2 transition-all duration-200 ${
                        transportPreference === tr.value
                          ? 'border-emerald-400 bg-emerald-400/10'
                          : 'border-white/10 bg-white/5 hover:border-white/20'
                      }`}
                    >
                      <span className="text-lg">{tr.icon}</span>
                      <span className="text-white text-sm font-medium">{tr.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Error */}
            {/* Step 8: Phone Number */}
            {step === 8 && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <div className="text-center">
                  <h1 className="text-3xl font-bold text-white mb-2" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                    One more thing!
                  </h1>
                  <p className="text-white/60 text-sm">Help us reach you with exclusive offers</p>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-2xl p-8 space-y-6">
                  <div>
                    <label className="text-white/80 text-sm font-semibold mb-3 block uppercase tracking-wider">Phone Number</label>
                    <input
                      type="tel"
                      placeholder="+1 (555) 000-0000"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 focus:outline-none focus:border-emerald-400 focus:bg-white/15 transition-all"
                    />
                    <p className="text-white/40 text-xs mt-2">We'll use this to send you booking confirmations and updates</p>
                  </div>

                  {/* Privacy Reminder */}
                  <div className="bg-emerald-500/10 border border-emerald-400/30 rounded-xl p-4 flex gap-3">
                    <span className="text-emerald-300 text-xl shrink-0">🔒</span>
                    <p className="text-emerald-100 text-xs">
                      Your phone number is encrypted and protected. We never share your information with third parties.
                    </p>
                  </div>
                </div>
              </div>
            )}
          {error && (
            <div className="mt-4 text-sm text-red-400 bg-red-500/10 border border-red-400/20 rounded-xl px-4 py-3">
              {error}
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8">
            {step > 1 ? (
              <button
                onClick={() => setStep(s => s - 1)}
                className="px-6 py-2.5 rounded-xl border border-white/10 text-white/60 text-sm font-medium hover:bg-white/5 transition-all"
              >
                ← Back
              </button>
            ) : (
              <div />
            )}

            {step < TOTAL_STEPS ? (
              <button
                onClick={() => setStep(s => s + 1)}
                disabled={!canProceed()}
                className="px-8 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold shadow-lg shadow-emerald-500/20 transition-all disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98]"
              >
                Continue →
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={!canProceed() || loading}
                className="px-8 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold shadow-lg shadow-emerald-500/20 transition-all disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98]"
              >
                  {loading ? 'Saving...' : 'Complete Setup & Sign In ✓'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserOnboardingPage;
