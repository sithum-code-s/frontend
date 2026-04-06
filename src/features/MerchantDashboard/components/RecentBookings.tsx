import React from 'react';
import type { IMerchantBooking } from '../../Bookings/types/merchant.types';
import { formatLocalDate } from '../../../lib/date-utils';

interface RecentBookingsProps {
  bookings: IMerchantBooking[];
}

const statusStyles: Record<string, { bg: string; text: string; dot: string }> = {
  confirmed: { bg: 'bg-emerald-50', text: 'text-emerald-600', dot: 'bg-emerald-500' },
  pending: { bg: 'bg-amber-50', text: 'text-amber-600', dot: 'bg-amber-500' },
  cancelled: { bg: 'bg-red-50', text: 'text-red-500', dot: 'bg-red-500' },
  completed: { bg: 'bg-blue-50', text: 'text-blue-600', dot: 'bg-blue-500' },
};

const getInitials = (name: string) => {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
};

const getAvatarColor = (name: string) => {
  const colors = [
    'from-violet-500 to-purple-600',
    'from-blue-500 to-indigo-600',
    'from-teal-500 to-emerald-600',
    'from-orange-500 to-red-500',
    'from-pink-500 to-rose-600',
    'from-cyan-500 to-blue-500',
  ];
  const index = name.charCodeAt(0) % colors.length;
  return colors[index];
};

const timeAgo = (dateString: string) => {
  const now = new Date();
  const date = new Date(dateString);
  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffHours < 1) return 'Just now';
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatLocalDate(dateString, { month: 'short', day: 'numeric' });
};

const RecentBookings: React.FC<RecentBookingsProps> = ({ bookings }) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
        <div>
          <h3 className="text-[14px] font-semibold text-slate-800 mb-0.5">Recent Bookings</h3>
          <p className="text-[12px] text-slate-500">{bookings.length} bookings this week</p>
        </div>
        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 cursor-pointer transition-colors">
          View All
          <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-slate-50/50">
              <th className="text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider px-6 py-3">Guest</th>
              <th className="text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider px-6 py-3">Package</th>
              <th className="text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider px-6 py-3">Check-in</th>
              <th className="text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider px-6 py-3">Amount</th>
              <th className="text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider px-6 py-3">Status</th>
              <th className="text-right text-[11px] font-bold text-slate-400 uppercase tracking-wider px-6 py-3">Booked</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking, index) => {
              const style = statusStyles[booking.status];
              return (
                <tr
                  key={booking.id}
                  className={`hover:bg-slate-50/60 transition-colors cursor-pointer ${
                    index < bookings.length - 1 ? 'border-b border-slate-50' : ''
                  }`}
                >
                  <td className="px-6 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full bg-linear-to-br ${getAvatarColor(booking.guestName)} flex items-center justify-center text-white text-[11px] font-bold shadow-sm`}>
                        {getInitials(booking.guestName)}
                      </div>
                      <span className="text-[13px] font-semibold text-[#0e2a47]">{booking.guestName}</span>
                    </div>
                  </td>
                  <td className="px-6 py-3.5">
                    <span className="text-[13px] text-slate-600">{booking.packageTitle}</span>
                  </td>
                  <td className="px-6 py-3.5">
                    <span className="text-[13px] text-slate-500">
                      {formatLocalDate(booking.checkIn, { month: 'short', day: 'numeric' })}
                    </span>
                  </td>
                  <td className="px-6 py-3.5">
                    <span className="text-[13px] font-bold text-[#0e2a47]">${booking.totalPrice.toLocaleString()}</span>
                  </td>
                  <td className="px-6 py-3.5">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${style.bg} ${style.text}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                      {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    <span className="text-[12px] text-slate-400">{timeAgo(booking.bookedAt)}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List */}
      <div className="md:hidden divide-y divide-slate-50">
        {bookings.map((booking) => {
          const style = statusStyles[booking.status];
          return (
            <div key={booking.id} className="flex items-center gap-3 px-4 py-3.5 hover:bg-slate-50/60 transition-colors cursor-pointer">
              <div className={`w-9 h-9 rounded-full bg-linear-to-br ${getAvatarColor(booking.guestName)} flex items-center justify-center text-white text-[11px] font-bold shadow-sm shrink-0`}>
                {getInitials(booking.guestName)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-0.5">
                  <span className="text-[13px] font-semibold text-[#0e2a47] truncate">{booking.guestName}</span>
                  <span className="text-[13px] font-bold text-[#0e2a47] shrink-0">${booking.totalPrice}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-400 truncate">{booking.packageTitle}</span>
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${style.bg} ${style.text}`}>
                    <span className={`w-1 h-1 rounded-full ${style.dot}`} />
                    {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RecentBookings;
