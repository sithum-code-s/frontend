import React, { useState } from 'react';
import type { IUserLock } from '../types/deals.types';
import { formatLocalDate } from '../../../lib/date-utils';
import { resolveDealImageUrl } from '../../../lib/deal-image';

interface LockedDealDetailModalProps {
  isOpen: boolean;
  lock: IUserLock;
  onClose: () => void;
  onConfirmBooking: () => void;
}

type TabType = 'lock' | 'deal';

const LockedDealDetailModal: React.FC<LockedDealDetailModalProps> = ({
  isOpen,
  lock,
  onClose,
  onConfirmBooking,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('lock');

  if (!isOpen) return null;

  const isExpired = lock.status === 'expired' || !lock.expiresAt || new Date(lock.expiresAt as string) < new Date();
  const primaryImage = resolveDealImageUrl(lock.deal?.primaryImageUrl);
  
  // Debug log
  console.log('Modal Image Debug:', {
    dealPrimaryImageUrl: lock.deal?.primaryImageUrl,
    resolvedImage: primaryImage,
    defaultImage: '/images/default-deal.svg'
  });
  
  // Calculate time remaining
  const expirationTime = lock.expiresAt ? new Date(lock.expiresAt as string).getTime() : 0;
  const nowTime = new Date().getTime();
  const timeRemainingMs = expirationTime - nowTime;
  const timeRemainingSeconds = Math.floor(timeRemainingMs / 1000);
  
  const days = Math.floor(timeRemainingSeconds / (24 * 3600));
  const hours = Math.floor((timeRemainingSeconds % (24 * 3600)) / 3600);
  const minutes = Math.floor((timeRemainingSeconds % 3600) / 60);
  const seconds = timeRemainingSeconds % 60;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl mx-4 bg-white rounded-3xl shadow-2xl max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Image Section - Fixed (not scrollable) */}
        <div className="relative h-56 bg-slate-100 overflow-hidden shrink-0">
          <img
            src={primaryImage}
            alt={lock.deal?.title || 'Deal'}
            className="w-full h-full object-cover"
            onError={(e) => {
              console.log('Image failed to load, using fallback');
              e.currentTarget.src = resolveDealImageUrl(null);
            }}
            onLoad={() => {
              console.log('Image loaded successfully:', primaryImage);
            }}
          />
          {isExpired && (
            <div className="absolute inset-0 bg-red-900/30 flex items-center justify-center">
              <span className="px-4 py-2 bg-red-500 text-white font-bold text-lg rounded-lg">EXPIRED</span>
            </div>
          )}
        </div>

        {/* Header with Close Button */}
        <div className="sticky top-0 bg-linear-to-b from-white to-white/90 backdrop-blur-sm border-b border-black/5 px-6 py-4 flex items-center justify-between shrink-0">
          <h2 className="text-2xl font-bold text-[#0e2a47]">Deal Details</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-full transition-colors"
            aria-label="Close modal"
          >
            <svg className="w-6 h-6 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto flex-1">
          {/* Deal Title & Basic Info */}
          <div className="p-6 border-b border-slate-100">
            <h3 style={{ fontFamily: "'Playfair Display', Georgia, serif" }} className="text-2xl font-extrabold text-[#0e2a47] mb-2">
              {lock.deal?.title || 'Unknown Deal'}
            </h3>
            <div className="flex items-center gap-2 text-slate-600 mb-3">
              <svg viewBox="0 0 24 24" className="w-4 h-4 text-[#2dd4af]" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <span className="font-medium">{lock.deal?.location || 'Unknown Location'}</span>
            </div>
            {lock.deal?.category && (
              <div className="inline-block px-3 py-1 bg-[#0e2a47] text-white text-xs font-bold rounded-full">
                {lock.deal.category}
              </div>
            )}
          </div>

          {/* Tabs */}
          <div className="flex border-b border-slate-200 bg-slate-50/50 px-6">
            <button
              onClick={() => setActiveTab('lock')}
              className={`py-4 px-6 font-bold text-sm border-b-2 transition-colors ${
                activeTab === 'lock'
                  ? 'border-[#2dd4af] text-[#2dd4af]'
                  : 'border-transparent text-slate-600 hover:text-slate-800'
              }`}
          >
            Lock Details
          </button>
          <button
            onClick={() => setActiveTab('deal')}
            className={`py-4 px-6 font-bold text-sm border-b-2 transition-colors ${
              activeTab === 'deal'
                ? 'border-[#2dd4af] text-[#2dd4af]'
                : 'border-transparent text-slate-600 hover:text-slate-800'
            }`}
          >
            Deal Information
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 space-y-6">
          {activeTab === 'lock' && (
            <div className="space-y-5">
              {/* Lock Status */}
              <div className="bg-linear-to-br from-slate-50 to-slate-25 rounded-2xl p-5 border border-slate-200">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-bold text-[#0e2a47]">Lock Status</h4>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      lock.status === 'active'
                        ? 'bg-emerald-100 text-emerald-700'
                        : lock.status === 'converted'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {lock.status.toUpperCase()}
                  </span>
                </div>
                <p className="text-slate-700 text-sm">
                  {lock.status === 'active' && 'Your lock is active. Complete your booking before it expires.'}
                  {lock.status === 'converted' && 'Your lock has been converted to a booking.'}
                  {lock.status === 'expired' && 'Your lock has expired.'}
                </p>
              </div>

              {/* Time Information */}
              <div className="grid grid-cols-2 gap-4">
                {/* Locked At */}
                <div className="bg-linear-to-br from-blue-50 to-blue-25 rounded-2xl p-4 border border-blue-200">
                  <p className="text-xs font-bold text-slate-600 uppercase mb-2">Locked At</p>
                  <p className="text-lg font-bold text-[#0e2a47]">
                    {formatLocalDate(lock.createdAt, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>

                {/* Expires At */}
                <div className="bg-linear-to-br from-orange-50 to-orange-25 rounded-2xl p-4 border border-orange-200">
                  <p className="text-xs font-bold text-slate-600 uppercase mb-2">Expires At</p>
                  <p className="text-lg font-bold text-[#0e2a47]">
                    {lock.expiresAt ? formatLocalDate(lock.expiresAt, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'N/A'}
                  </p>
                </div>
              </div>

              {/* Time Remaining */}
              {!isExpired && lock.expiresAt && (
                <div className="bg-linear-to-br from-[#2dd4af]/10 to-cyan-50 rounded-2xl p-5 border border-[#2dd4af]/30">
                  <p className="text-xs font-bold text-slate-600 uppercase mb-3">Time Remaining</p>
                  <div className="flex items-baseline gap-4">
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-black text-[#2dd4af]">{String(days).padStart(2, '0')}</span>
                      <span className="text-xs font-bold text-slate-600">days</span>
                    </div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-black text-[#2dd4af]">{String(hours).padStart(2, '0')}</span>
                      <span className="text-xs font-bold text-slate-600">hrs</span>
                    </div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-black text-[#2dd4af]">{String(minutes).padStart(2, '0')}</span>
                      <span className="text-xs font-bold text-slate-600">mins</span>
                    </div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-black text-[#2dd4af]">{String(seconds).padStart(2, '0')}</span>
                      <span className="text-xs font-bold text-slate-600">secs</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Quantity Locked */}
              <div className="bg-linear-to-br from-purple-50 to-purple-25 rounded-2xl p-5 border border-purple-200">
                <p className="text-xs font-bold text-slate-600 uppercase mb-2">Slots Locked</p>
                <p className="text-3xl font-black text-purple-600">{lock.quantity || 0}</p>
                <p className="text-xs text-slate-600 mt-2">
                  {lock.quantity === 1 ? 'slot' : 'slots'} reserved for your booking
                </p>
              </div>

              {/* Lock Price */}
              <div className="bg-linear-to-br from-emerald-50 to-emerald-25 rounded-2xl p-5 border border-emerald-200">
                <p className="text-xs font-bold text-slate-600 uppercase mb-2">Locked Price</p>
                <p className="text-3xl font-black text-emerald-600">${lock.lockedPrice?.toFixed(2) || '0.00'}</p>
                <p className="text-xs text-slate-600 mt-2">Total amount for {lock.quantity} {lock.quantity === 1 ? 'slot' : 'slots'}</p>
              </div>
            </div>
          )}

          {activeTab === 'deal' && (
            <div className="space-y-5">
              {/* Deal Dates */}
              {lock.variant && (
                <div className="bg-linear-to-br from-slate-50 to-slate-25 rounded-2xl p-5 border border-slate-200 space-y-3">
                  <h4 className="font-bold text-[#0e2a47] mb-4">Travel Dates</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs font-bold text-slate-600 uppercase mb-1">Start Date</p>
                      <p className="text-lg font-bold text-[#0e2a47]">
                        {formatLocalDate(lock.variant.startDatetime, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-600 uppercase mb-1">End Date</p>
                      <p className="text-lg font-bold text-[#0e2a47]">
                        {formatLocalDate(lock.variant.endDatetime, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Deal Price Info */}
              {lock.variant && (
                <div className="bg-linear-to-br from-blue-50 to-blue-25 rounded-2xl p-5 border border-blue-200">
                  <h4 className="font-bold text-[#0e2a47] mb-4">Pricing</h4>
                  <div className="space-y-3">
                    {lock.variant.displayedPrice && (
                      <div className="flex items-center justify-between pb-3 border-b border-blue-200">
                        <p className="text-slate-600 font-medium">Per Slot Price</p>
                        <p className="text-lg font-bold text-[#0e2a47]">${lock.variant.displayedPrice.toFixed(2)}</p>
                      </div>
                    )}
                    <div className="flex items-center justify-between">
                      <p className="text-slate-600 font-medium">Your Locked Total</p>
                      <p className="text-2xl font-black text-blue-600">${lock.lockedPrice?.toFixed(2) || '0.00'}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Available Slots */}
              {lock.variant && lock.variant.availableSlots !== null && (
                <div className="bg-linear-to-br from-cyan-50 to-cyan-25 rounded-2xl p-5 border border-cyan-200">
                  <p className="text-xs font-bold text-slate-600 uppercase mb-2">Availability</p>
                  <p className="text-2xl font-black text-cyan-600">{lock.variant.availableSlots} Slots Available</p>
                  <p className="text-xs text-slate-600 mt-2">Limited availability - book soon!</p>
                </div>
              )}

              {/* Variant Title */}
              {lock.variant?.title && (
                <div className="bg-linear-to-br from-indigo-50 to-indigo-25 rounded-2xl p-5 border border-indigo-200">
                  <h4 className="font-bold text-[#0e2a47] mb-2">Package</h4>
                  <p className="text-base font-semibold text-slate-700">{lock.variant.title}</p>
                </div>
              )}
            </div>
          )}
        </div>
        </div>

        {/* Action Buttons */}
        <div className="border-t border-slate-200 p-6 bg-slate-50/50 flex gap-3 shrink-0">
          <button
            onClick={onClose}
            className="flex-1 px-6 py-3 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded-lg transition-colors"
          >
            Close
          </button>
          {lock.status === 'active' && !isExpired && (
            <button
              onClick={() => {
                onConfirmBooking();
                onClose();
              }}
              className="flex-1 px-6 py-3 bg-[#2dd4af] hover:bg-[#25b898] text-white font-bold rounded-lg transition-colors shadow-lg shadow-[#2dd4af]/20"
            >
              Confirm Booking
            </button>
          )}
          {isExpired && (
            <button
              disabled
              className="flex-1 px-6 py-3 bg-red-100 text-red-700 font-bold rounded-lg cursor-not-allowed"
            >
              Expired
            </button>
          )}
          {lock.status === 'converted' && (
            <button
              disabled
              className="flex-1 px-6 py-3 bg-emerald-100 text-emerald-700 font-bold rounded-lg cursor-default"
            >
              Already Booked
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default LockedDealDetailModal;
