import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LockedDealCard from '../../../features/Deals/components/LockedDealCard';
import { getMyLocks } from '../../../features/Deals/api/deals.api';
import type { IUserLock, ILockResponse } from '../../../features/Deals/types/deals.types';
import { useLockedDeal } from '../../../context/locked-deal.context';
import Pagination from '../../../components/Pagination';
import { UserLockedDealsListSkeleton } from '../../../components/UserUI';

const MyDealsPage: React.FC = () => {
  const [locks, setLocks] = useState<IUserLock[]>([]);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const ITEMS_PER_PAGE = 10;

  const { setLockedDealFromLock } = useLockedDeal();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchLocks = async () => {
      try {
        setLoading(true);
        const res = await getMyLocks({ page: currentPage, limit: ITEMS_PER_PAGE });
        setLocks(res.data);
        setTotal(res.total);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to fetch your locks');
      } finally {
        setLoading(false);
      }
    };
    fetchLocks();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentPage]);

  const handleCompleteBooking = (lock: IUserLock) => {
    // We map IUserLock fields to what the context expects (ILockResponse). 
    // Types align mostly, so an assertion or light mapper is fine.
    setLockedDealFromLock(lock as unknown as ILockResponse, lock.deal?.title || null, lock.deal?.primaryImageUrl || null);
    navigate('/booking-add-ons');
  };

  return (
    <div className="min-h-screen bg-[#fdf6e9] pt-0 animate-in fade-in duration-500">
      {/* Hero Section */}
      <div className="relative pt-16 pb-6 md:pt-24 md:pb-8 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="/images/hero4.png"
            alt="Explore travel deals"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-r from-[#0e2a47]/90 via-[#0e2a47]/65 to-[#0e2a47]/35" />
        </div>

        <div className="max-w-6xl mx-auto px-6 relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="font-['Playfair_Display',Georgia,serif] text-[1.8rem] md:text-[2.6rem] font-light text-white/90 mb-3 tracking-wide">
              Your Locked <em className="text-[#2dd4af] font-['Cormorant_Garamond',Georgia,serif] italic font-semibold">Deals</em>
            </h1>
            <p className="text-sm md:text-base text-white/80 font-light">
              Complete your bookings before they expire.
            </p>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="max-w-6xl mx-auto px-6 py-12">
        {loading && <UserLockedDealsListSkeleton count={3} />}

        {error && !loading && (
          <div className="bg-white rounded-3xl p-8 border border-red-100 text-center">
             <p className="text-red-500 font-semibold">{error}</p>
          </div>
        )}

        {!loading && !error && locks.length === 0 && (
          <div className="bg-white rounded-3xl p-12 border border-black/5 text-center shadow-[0_4px_20px_rgb(0,0,0,0.03)]">
             <p className="text-slate-500">You haven't locked any deals yet.</p>
             <button onClick={() => navigate('/')} className="mt-4 px-6 py-2.5 bg-[#2dd4af] text-white rounded-xl font-bold hover:bg-[#25b898] transition-colors cursor-pointer">
                Browse Deals
             </button>
          </div>
        )}

        {!loading && !error && locks.length > 0 && (
          <div className="flex flex-col gap-6">
            {locks.map((lock) => (
              <LockedDealCard
                key={lock.id}
                lock={lock}
                onComplete={() => handleCompleteBooking(lock)}
              />
            ))}
            
            <Pagination
              currentPage={currentPage}
              totalItems={total}
              itemsPerPage={ITEMS_PER_PAGE}
              onPageChange={setCurrentPage}
              loading={loading}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default MyDealsPage;
