import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { IDealCard } from '../types/deals.types';
import ConfirmLockingModal from './ConfirmLockingModal';
import { formatLocalDate } from '../../../lib/date-utils';
import { resolveDealImageUrl } from '../../../lib/deal-image';

interface DealCardProps {
  deal: IDealCard;
}

const DealCard: React.FC<DealCardProps> = ({ deal }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useNavigate();

  // Use actual image URLs from the deal
  const primaryImage = resolveDealImageUrl(deal.primaryImageUrl);

  // Get the next upcoming variant for display
  const nextVariant = deal.variants[0];
  const totalAvailableSlots = deal.variants.reduce((sum, v) => sum + (v.availableSlots ?? 0), 0);
  const upcomingDatesCount = deal.variants.length;

  // Price display — use displayed price (includes platform fee) or deal base price
  const displayPrice = nextVariant?.displayedPrice ?? deal.displayedPrice ?? deal.dealPrice ?? 0;
  const originalPrice = nextVariant?.originalPrice ?? deal.originalPrice;
  const discountAmount = originalPrice ? Math.round(originalPrice - displayPrice) : 0;
  const discountPercent = originalPrice && originalPrice > 0 ? Math.round((discountAmount / originalPrice) * 100) : 0;

  // Duration text
  const durationText =
    deal.durationDays && deal.durationDays > 0
      ? `${deal.durationDays} day${deal.durationDays > 1 ? 's' : ''}`
      : deal.durationHours && deal.durationHours > 0
        ? `${deal.durationHours} hr${deal.durationHours > 1 ? 's' : ''}`
        : null;

  // Format next date
  const nextDateStr = formatLocalDate(nextVariant?.startDatetime, { month: 'short', day: 'numeric' });

  return (
    <div className="group bg-white rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden border border-black/5 hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] transition-all duration-500 w-full max-w-110">
      {/* Image Section */}
      <div className="relative h-42.5 overflow-hidden">
        <img
          src={primaryImage}
          alt={deal.title || 'Deal'}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          onError={(event) => {
            event.currentTarget.src = resolveDealImageUrl(null);
          }}
        />

        {/* Category Badge */}
        {deal.category && (
          <div className="absolute top-4 left-4">
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0e2a47] backdrop-blur-md rounded-full text-white text-[10px] font-bold tracking-wider uppercase">
              <svg viewBox="0 0 24 24" className="w-3 h-3 text-[#2dd4af]" fill="currentColor">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
              {deal.category}
            </div>
          </div>
        )}

        {/* Upcoming Dates Count */}
        {upcomingDatesCount > 0 && (
          <div className="absolute top-4 right-4">
            <div className="w-12 h-12 rounded-full bg-[#0e2a47]/40 backdrop-blur-md border border-white/20 flex flex-col items-center justify-center text-white leading-none">
              <span className="text-[12px] font-['Playfair_Display',serif] font-bold">{upcomingDatesCount}</span>
              <span className="text-[7px] uppercase tracking-tighter mt-1 opacity-80">Dates</span>
            </div>
          </div>
        )}

        {/* Spots Left Badge */}
        {totalAvailableSlots > 0 && totalAvailableSlots <= 10 && (
          <div className="absolute bottom-4 right-4 animate-bounce-slow">
            <div className="px-2 py-0.5 bg-[#ff7b54] rounded-full text-white text-[11px] font-bold shadow-lg flex items-center gap-1">
              <svg viewBox="0 0 24 24" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
              {totalAvailableSlots} spots left
            </div>
          </div>
        )}
      </div>

      {/* Content Section */}
      <div className="p-5 pb-5">
        <div className="flex items-center gap-3 text-slate-500 text-[10px] font-medium mb-2">
          {deal.location && (
            <div className="flex items-center gap-1 text-[#2dd4af]">
              <svg viewBox="0 0 24 24" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                <circle cx="12" cy="10" r="3"></circle>
              </svg>
              {deal.location}
            </div>
          )}
          {durationText && (
            <div className="flex items-center gap-1">
              <svg viewBox="0 0 24 24" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
              </svg>
              {durationText}
            </div>
          )}
          {nextDateStr && (
            <div className="flex items-center gap-1 text-[#ff7b54]">
              <svg viewBox="0 0 24 24" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              Next: {nextDateStr}
            </div>
          )}
        </div>

        <h3 className="text-[18px] font-['Playfair_Display',serif] font-bold text-[#0e2a47] leading-[1.2] mb-1 group-hover:text-[#2dd4af] transition-colors duration-300">
          {deal.title || 'Untitled Deal'}
        </h3>
        <p className="text-[11px] text-slate-400 font-medium mb-3 capitalize">
          by {deal.merchant.businessName}
        </p>

        {/* Inclusion Tags */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          <span className="px-2.5 py-0.5 bg-slate-50 border border-slate-100 rounded-md text-[9px] font-semibold text-slate-500">
            {deal.description ? deal.description.split('. ')[0] : 'No description'}
          </span>
        </div>

        {/* Upcoming Variant Date Chips */}
        {deal.variants.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {deal.variants.slice(0, 3).map((v) => {
              return (
                <span
                  key={v.id}
                  className="px-2 py-0.5 bg-[#f0fdf9] border border-[#2dd4af]/20 rounded-md text-[9px] font-semibold text-[#0e9e82] flex items-center gap-1"
                >
                  <svg viewBox="0 0 24 24" className="w-2.5 h-2.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                  {formatLocalDate(v.startDatetime, { month: 'short', day: 'numeric' }) || 'TBD'}
                  {v.availableSlots !== null && v.availableSlots <= 5 && (
                    <span className="text-[#ff7b54] ml-0.5">· {v.availableSlots} left</span>
                  )}
                </span>
              );
            })}
            {deal.variants.length > 3 && (
              <span className="px-2 py-0.5 bg-slate-50 border border-slate-100 rounded-md text-[9px] font-semibold text-slate-400">
                +{deal.variants.length - 3} more
              </span>
            )}
          </div>
        )}

        {/* Pricing Section */}
        <div className="bg-[#f2fbf9] rounded-[14px] p-3 border border-[#2dd4af]/10 mb-3">
          <div className="flex justify-between items-start">
            <div className="flex flex-col gap-0.5">
              <span className="text-slate-400 text-[11px] font-semibold">From</span>
            </div>
            <div className="flex gap-3">
              <div className="flex flex-col items-end pt-0.5">
                <span className="text-[22px] font-black text-[#0e2a47] leading-none mt-1">
                  ${displayPrice.toLocaleString()}
                </span>
                {originalPrice && originalPrice > displayPrice && (
                  <span className="text-slate-400 text-[11px] line-through mt-0.5">
                    ${originalPrice.toLocaleString()}
                  </span>
                )}
              </div>
              {discountAmount > 0 && (
                <div className="flex flex-col items-start justify-center mt-0.5">
                  <span className="text-[#2dd4af] text-[12px] font-bold">-${discountAmount}</span>
                  <span className="text-[#2dd4af] text-[10px] font-bold opacity-80">{discountPercent}% off</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Lock Expiry Info */}
        {deal.dealLockExpireTime && (
          <div className="flex gap-2.5 p-2.5 bg-[#fff9eb] border border-[#ffecbc] rounded-[14px] mb-4">
            <div className="mt-0.5 shrink-0">
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 text-[#ffb800]" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </div>
            <p className="text-[10px] leading-snug text-slate-600 font-medium">
              Lock for {deal.dealLockExpireTime} min to reserve your spot. No payment required until you confirm.
            </p>
          </div>
        )}

        {/* Footer Buttons */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setIsModalOpen(true)}
            disabled={deal.variants.length === 0}
            className="flex-1 bg-[#2dd4af] hover:bg-[#1fb899] disabled:bg-slate-200 disabled:cursor-not-allowed text-white disabled:text-slate-400 font-bold h-10 rounded-xl shadow-lg shadow-[#2dd4af]/20 hover:shadow-[#2dd4af]/30 transition-all active:scale-[0.98] flex items-center justify-center gap-1.5 text-[13px] leading-none cursor-pointer"
          >
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
            </svg>
            {deal.variants.length > 0 ? 'Lock This Deal' : 'No Dates Available'}
          </button>

          <button
            onClick={() => navigate(`/deals/${deal.id}`)}
            className="ml-4 flex items-center gap-1 text-[12px] font-bold text-slate-400 hover:text-[#0e2a47] transition-colors group/view cursor-pointer"
          >
            View
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 transition-transform group-hover/view:translate-x-1" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6"></polyline>
            </svg>
          </button>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-3px); }
        }
        .animate-bounce-slow {
          animation: bounce-slow 4s ease-in-out infinite;
        }
      `}} />

      {/* Confirm Locking Modal */}
      <ConfirmLockingModal
        deal={deal}
        variants={deal.variants}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};

export default DealCard;
