import React, { useMemo, useState } from 'react';
import axios from 'axios';
import type { IDealVariant, CalendarDay, IBookingSummary, ILockSummary } from '../types/deals.types';
import { getLocalDateStr, formatLocalDate } from '../../../lib/date-utils';

interface Props {
  variants: IDealVariant[];
  onVariantClick: (variant: IDealVariant) => void;
  onCancelVariant: (id: string) => Promise<IDealVariant>;
  onCancelSlot: (slotId: string) => Promise<void>;
  onRestoreSlot: (slotId: string) => Promise<void>;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface SlotData {
  id?: string;
  type: 'booked' | 'locked' | 'available' | 'cancelled';
  status: string;
  data?: IBookingSummary | ILockSummary;
}

const getSlotUserLabel = (slot: SlotData): string | null => {
  if (slot.type === 'booked') {
    const booking = slot.data as IBookingSummary | undefined;
    return booking?.user?.name ? `Booked by ${booking.user.name}` : 'Booked';
  }

  if (slot.type === 'locked') {
    const lock = slot.data as ILockSummary | undefined;
    return lock?.user?.name ? `Locked by ${lock.user.name}` : 'Locked';
  }

  return null;
};

const VariantCalendar: React.FC<Props> = ({ variants, onVariantClick, onCancelVariant, onCancelSlot, onRestoreSlot }) => {
  const [startDate, setStartDate] = useState(() => {
    const now = new Date();
    // Start from the Sunday of the current week
    const day = now.getDay();
    const diff = now.getDate() - day;
    const sunday = new Date(now.setDate(diff));
    sunday.setHours(0, 0, 0, 0);
    return sunday;
  });

  const [selectedSlot, setSelectedSlot] = useState<{
    variant: IDealVariant;
    slot: SlotData;
    index: number;
  } | null>(null);

  const calendarDays = useMemo((): CalendarDay[] => {
    const days: CalendarDay[] = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < 7; i++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);
      const dateStr = getLocalDateStr(date);

      const dayVariants = variants.filter((v) => {
        if (!v.startDatetime) return false;
        return getLocalDateStr(new Date(v.startDatetime)) === dateStr;
      });

      days.push({
        date,
        dateStr,
        isCurrentMonth: true, // In 1-week view, all shown days are "current"
        isToday: date.getTime() === today.getTime(),
        isPast: date < today,
        variants: dayVariants,
      });
    }

    return days;
  }, [startDate, variants]);

  const getSlotsForVariant = (v: IDealVariant): SlotData[] => {
    if (v.slots && v.slots.length > 0) {
      return v.slots.map(s => {
        let type: SlotData['type'] = 'available';
        let data: IBookingSummary | ILockSummary | undefined;

        if (s.status === 'booked') {
          type = 'booked';
          data = s.bookings?.[0];
        } else if (s.status === 'locked') {
          type = 'locked';
          data = s.locks?.[0];
        } else if (s.status === 'cancelled') {
          type = 'cancelled';
        }

        // Special case if variant itself is cancelled
        if (v.status === 'cancelled') type = 'cancelled';

        return { id: s.id, type, status: s.status, data };
      });
    }

    // Fallback logic for backward compatibility (if no slots generated yet)
    const total = v.totalSlots || 0;
    const slots: SlotData[] = [];

    if (v.status === 'cancelled') {
      return new Array(total).fill({ type: 'cancelled', status: 'cancelled' });
    }

    // Add bookings (Only Paid or Pending)
    v.bookings?.filter(b => b.paymentStatus === 'paid' || b.paymentStatus === 'pending').forEach(b => {
      const qty = b.quantity || 0;
      for (let i = 0; i < qty; i++) {
        if (slots.length < total) slots.push({ type: 'booked', status: 'booked', data: b });
      }
    });

    // Add locks (Only Active)
    v.locks?.forEach(l => {
      const qty = l.quantity || 0;
      for (let i = 0; i < qty; i++) {
        if (slots.length < total) slots.push({ type: 'locked', status: 'locked', data: l });
      }
    });

    // Fill remaining with available
    while (slots.length < total) {
      slots.push({ type: 'available', status: 'available' });
    }

    return slots;
  };

  const prevPeriod = () => {
    const next = new Date(startDate);
    next.setDate(startDate.getDate() - 7);
    setStartDate(next);
  };

  const nextPeriod = () => {
    const next = new Date(startDate);
    next.setDate(startDate.getDate() + 7);
    setStartDate(next);
  };

  const goToToday = () => {
    const now = new Date();
    const day = now.getDay();
    const diff = now.getDate() - day;
    const sunday = new Date(now.setDate(diff));
    sunday.setHours(0, 0, 0, 0);
    setStartDate(sunday);
  };

  const handleCancelClick = async (variantId: string) => {
    try {
      await onCancelVariant(variantId);
      setSelectedSlot(null);
    } catch (err: unknown) {
      alert(axios.isAxiosError(err) ? (err.response?.data as { message?: string } | undefined)?.message || err.message : 'Failed to cancel variant');
    }
  };

  const handleCancelSlotClick = async (slotId: string) => {
    try {
      await onCancelSlot(slotId);
      setSelectedSlot(null);
    } catch (err: unknown) {
      alert(axios.isAxiosError(err) ? (err.response?.data as { message?: string } | undefined)?.message || err.message : 'Failed to cancel slot');
    }
  };

  const handleRestoreSlotClick = async (slotId: string) => {
    try {
      await onRestoreSlot(slotId);
      setSelectedSlot(null);
    } catch (err: unknown) {
      alert(axios.isAxiosError(err) ? (err.response?.data as { message?: string } | undefined)?.message || err.message : 'Failed to restore slot');
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden relative">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-white sticky top-0 z-10">
        <div className="flex flex-col">
          <h3 className="text-sm font-bold text-[#0e2a47]">
            {formatLocalDate(startDate, { month: 'short', day: 'numeric' })} - {formatLocalDate(calendarDays[6]?.date, { month: 'short', day: 'numeric', year: 'numeric' })}
          </h3>
          <p className="text-[10px] text-slate-400 font-medium">Weekly View</p>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={prevPeriod} className="p-2 rounded-lg text-slate-400 hover:text-[#0e2a47] hover:bg-slate-100 transition-all border-none cursor-pointer bg-transparent">
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6" /></svg>
          </button>
          <button onClick={goToToday} className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-500 hover:bg-slate-100 transition-all border-none cursor-pointer bg-transparent">Today</button>
          <button onClick={nextPeriod} className="p-2 rounded-lg text-slate-400 hover:text-[#0e2a47] hover:bg-slate-100 transition-all border-none cursor-pointer bg-transparent">
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6" /></svg>
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 px-5 py-2 bg-slate-50 border-b border-slate-100 text-[10px] font-bold">
        <div className="flex items-center gap-1"><span className="w-2 h-2 bg-emerald-500 rounded-sm"></span><span className="text-slate-500">Booked</span></div>
        <div className="flex items-center gap-1"><span className="w-2 h-2 bg-amber-500 rounded-sm"></span><span className="text-slate-500">Locked</span></div>
        <div className="flex items-center gap-1"><span className="w-2 h-2 bg-slate-200 rounded-sm border border-slate-300"></span><span className="text-slate-500">Available</span></div>
        <div className="flex items-center gap-1"><span className="w-2 h-2 bg-red-400 rounded-sm"></span><span className="text-slate-500">Cancelled</span></div>
      </div>

      <div className="grid grid-cols-7 border-b border-slate-100">
        {WEEKDAYS.map(day => <div key={day} className="py-2 text-center text-[10px] font-bold text-slate-400 uppercase tracking-wider">{day}</div>)}
      </div>

      <div className="grid grid-cols-7">
        {calendarDays.map((day, idx) => (
          <div key={idx} className={`min-h-55 border-b border-r border-slate-50 p-1 pb-10 relative ${!day.isCurrentMonth ? 'bg-slate-50/40' : 'bg-white'}`}>
            <span className={`text-[10px] font-bold ${day.isToday ? 'bg-[#2dd4af] text-white w-5 h-5 rounded-full flex items-center justify-center' : day.isCurrentMonth ? 'text-[#0e2a47]' : 'text-slate-300'} mb-1 inline-block`}>
              {day.date.getDate()}
            </span>

            <div className="space-y-1">
              {day.variants.map((v) => {
                const variantSlots = getSlotsForVariant(v);
                return (
                  <div key={v.id} className="relative group/variant bg-slate-50 rounded border border-slate-200 overflow-hidden">
                    <div
                      onClick={() => onVariantClick(v)}
                      className="px-1 py-2 bg-white/50 border-b border-slate-100 flex justify-between items-center bg-linear-to-r from-slate-100 to-transparent cursor-pointer hover:from-[#2dd4af]/10"
                    >
                      <span className="text-[7px] font-black text-slate-500 tracking-tighter uppercase">{v.title || 'Variant'}</span>
                      <span className="text-[7px] font-bold text-[#2dd4af]">${v.displayedPrice}</span>
                    </div>
                    {/* Multi-Row Visualization */}
                    <div className="flex flex-col h-80">
                      {variantSlots.map((slot, sIdx) => (
                        <div
                          key={sIdx}
                          onClick={() => setSelectedSlot({ variant: v, slot, index: sIdx })}
                          title={getSlotUserLabel(slot) || undefined}
                          className={`flex-1 border-b border-slate-200 last:border-0 cursor-pointer transition-all hover:scale-x-105 hover:z-20 hover:brightness-110 hover:shadow-lg relative group/slot ${
                            slot.type === 'booked' ? 'bg-emerald-500' :
                            slot.type === 'locked' ? 'bg-amber-500' :
                            slot.type === 'cancelled' ? 'bg-red-200' :
                            'bg-white'
                          }`}
                        >
                          {(slot.type === 'booked' || slot.type === 'locked') && (
                            <div className="absolute inset-0 flex items-center justify-center px-1 pointer-events-none">
                              <span className="text-[8px] leading-none font-black uppercase tracking-tight text-white/95 truncate">
                                {slot.type === 'booked'
                                  ? ((slot.data as IBookingSummary | undefined)?.user?.name || 'Booked')
                                  : ((slot.data as ILockSummary | undefined)?.user?.name || 'Locked')}
                              </span>
                            </div>
                          )}
                          {/* Hover Overlay */}
                          <div className="absolute inset-0 border-2 border-white opacity-0 group-hover/slot:opacity-40 transition-opacity" />
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Slot Details Modal */}
      {selectedSlot && (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#0e2a47]/40 backdrop-blur-sm" onClick={() => setSelectedSlot(null)} />
          <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-300">
            <div className={`px-8 py-6 border-b border-slate-100 flex items-center justify-between ${selectedSlot.slot.type === 'booked' ? 'bg-emerald-50/50' :
                selectedSlot.slot.type === 'locked' ? 'bg-amber-50/50' :
                  'bg-slate-50/30'
              }`}>
              <div className="flex flex-col gap-0.5">
                <h3 className="text-base font-black text-[#0e2a47] tracking-tight">Slot #{selectedSlot.index + 1}</h3>
                <div className="flex items-center gap-2">
                  <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${selectedSlot.slot.type === 'booked' ? 'bg-emerald-100 text-emerald-700' :
                      selectedSlot.slot.type === 'locked' ? 'bg-amber-100 text-amber-700' :
                        'bg-white text-slate-500 border border-slate-200'
                    }`}>
                    {selectedSlot.slot.type}
                  </span>
                </div>
              </div>
              <button onClick={() => setSelectedSlot(null)} className="p-2 rounded-xl hover:bg-black/5 text-slate-400 transition-colors border-none cursor-pointer bg-transparent">
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
              </button>
            </div>

            <div className="p-8">
              {selectedSlot.slot.type === 'booked' && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 font-bold">{(selectedSlot.slot.data as IBookingSummary).user?.name[0]}</div>
                    <div>
                      <p className="text-sm font-bold text-[#0e2a47]">{(selectedSlot.slot.data as IBookingSummary).user?.name}</p>
                    </div>
                  </div>
                  <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                    <p className="text-[10px] font-bold text-emerald-600 uppercase mb-1">Booked Slots</p>
                    <p className="text-sm font-bold text-[#0e2a47]">
                      {(selectedSlot.slot.data as IBookingSummary)._count?.slots || (selectedSlot.slot.data as IBookingSummary).quantity || 1} Slot(s)
                    </p>
                  </div>
                  <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                    <p className="text-[10px] font-bold text-emerald-600 uppercase mb-1">Contact Details</p>
                    <p className="text-sm font-semibold text-[#0e2a47]">
                      {(selectedSlot.slot.data as IBookingSummary).user?.email || 'No email'}
                    </p>
                    <p className="text-sm font-semibold text-[#0e2a47]">
                      {(selectedSlot.slot.data as IBookingSummary).user?.contactNumber || 'No contact number'}
                    </p>
                  </div>
                </div>
              )}

              {selectedSlot.slot.type === 'locked' && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 font-bold">{(selectedSlot.slot.data as ILockSummary).user?.name[0]}</div>
                    <div>
                      <p className="text-sm font-bold text-[#0e2a47]">{(selectedSlot.slot.data as ILockSummary).user?.name}</p>
                    </div>
                  </div>
                  <div className="p-3 bg-amber-50 rounded-xl border border-amber-100">
                    <p className="text-[10px] font-bold text-amber-600 uppercase mb-1">Occupied Slots</p>
                    <p className="text-sm font-bold text-[#0e2a47]">
                      {(selectedSlot.slot.data as ILockSummary)._count?.slots || (selectedSlot.slot.data as ILockSummary).quantity || 1} Slot(s)
                    </p>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 italic text-[11px] text-slate-400 text-center">
                    Contact details hidden until booking is confirmed.
                  </div>
                </div>
              )}

              {selectedSlot.slot.status === 'available' && (
                <div className="text-center py-4">
                  <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mx-auto mb-3">
                    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" /></svg>
                  </div>
                  <h4 className="text-sm font-bold text-[#0e2a47] mb-1">Available Slot</h4>
                  <p className="text-xs text-slate-400 mb-6 px-4">This slot is empty. You can cancel this specific slot or the overall variant.</p>

                  <div className="flex flex-col gap-3">
                    <button
                      onClick={() => {
                        if (selectedSlot.slot.id) {
                          handleCancelSlotClick(selectedSlot.slot.id);
                        } else {
                          alert('This legacy slot needs a database refresh. Your backend has been updated to fix this; please refresh the page.');
                        }
                      }}
                      className={`w-full py-3.5 rounded-2xl text-[11px] font-black uppercase tracking-wider transition-all border-none cursor-pointer ${selectedSlot.slot.id
                          ? 'bg-[#0e2a47] text-white hover:bg-[#1a3a5a] shadow-xl shadow-[#0e2a47]/20 active:scale-95'
                          : 'bg-slate-50 text-slate-300 cursor-not-allowed'
                        }`}
                    >
                      Cancel Specific Slot
                    </button>
                    <button
                      onClick={() => handleCancelClick(selectedSlot.variant.id)}
                      className="w-full py-3 rounded-2xl bg-red-50 text-red-600 text-[11px] font-black uppercase tracking-wider hover:bg-red-100 transition-all border border-red-100 cursor-pointer active:scale-95"
                    >
                      Cancel Entire Day Variant
                    </button>
                  </div>
                </div>
              )}

              {selectedSlot.slot.type === 'cancelled' && (
                <div className="text-center py-4">
                  <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center text-red-400 mx-auto mb-3">
                    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18.36 6.64a9 9 0 1 1-12.73 0" /><polyline points="12 2 12 12" /></svg>
                  </div>
                  <h4 className="text-sm font-bold text-[#0e2a47] mb-1">Cancelled Slot</h4>
                  <p className="text-xs text-slate-400 mb-6 px-4">This slot was manually cancelled. You can restore it to make it available for booking again.</p>
                  
                  <button 
                    onClick={() => {
                      if (selectedSlot.slot.id) {
                        handleRestoreSlotClick(selectedSlot.slot.id);
                      } else {
                        alert('This legacy slot cannot be restored directly. Please refresh the page.');
                      }
                    }}
                    className={`w-full py-3.5 rounded-2xl text-[11px] font-black uppercase tracking-wider transition-all border-none cursor-pointer ${
                      selectedSlot.slot.id 
                        ? 'bg-[#2dd4af] text-white hover:bg-[#25b191] shadow-xl shadow-[#2dd4af]/20 active:scale-95' 
                        : 'bg-slate-50 text-slate-300 cursor-not-allowed'
                    }`}
                  >
                    Restore to Available
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default VariantCalendar;
