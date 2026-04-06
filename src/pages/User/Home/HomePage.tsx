import React, { useState, useEffect } from 'react';
import DealCard from '../../../features/Deals/components/DealCard';
import { usePublicDeals } from '../../../features/Deals/hooks/usePublicDeals';
import { usePlatformStats } from '../../../features/Deals/hooks/usePlatformStats';
import { CATEGORIES } from '../../../features/Deals/enums/deals.enum';
import Pagination from '../../../components/Pagination';
import { UserDealsGridSkeleton, UserHeroStatsSkeleton } from '../../../components/UserUI';

// Filter tab definitions
const TABS = [
  {
    id: 'all', label: 'All Deals', icon: (
      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" />
      </svg>
    )
  },
  ...CATEGORIES.map(cat => ({
    id: cat.value,
    label: cat.label,
    icon: (
      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 12h18M3 6h12M3 18h8" />
      </svg>
    )
  }))
];

const SORT_OPTIONS = ['Best match', 'Price: Low to High', 'Price: High to Low', 'Most Dates'];

const HomePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('Best match');
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Build search params
  const searchParams = searchQuery.length >= 2 ? { search: searchQuery } : {};
  const categoryParam = activeTab !== 'all' ? { category: activeTab } : {};

  const { deals, total, loading, error } = usePublicDeals({
    ...searchParams,
    ...categoryParam,
    page: currentPage,
    limit: itemsPerPage,
  });

  // Reset page when filters or search change
  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchQuery]);

  // Client-side sorting (on top of backend paginated results)
  const sortedDeals = [...deals].sort((a, b) => {
    switch (sortBy) {
      case 'Price: Low to High': {
        const priceA = a.variants[0]?.displayedPrice ?? a.displayedPrice ?? a.dealPrice ?? 0;
        const priceB = b.variants[0]?.displayedPrice ?? b.displayedPrice ?? b.dealPrice ?? 0;
        return priceA - priceB;
      }
      case 'Price: High to Low': {
        const priceA = a.variants[0]?.displayedPrice ?? a.displayedPrice ?? a.dealPrice ?? 0;
        const priceB = b.variants[0]?.displayedPrice ?? b.displayedPrice ?? b.dealPrice ?? 0;
        return priceB - priceA;
      }
      case 'Most Dates':
        return b.variants.length - a.variants.length;
      default:
        return 0;
    }
  });

  const { stats, loading: statsLoading } = usePlatformStats();

  return (
    <div className="min-h-screen bg-[#fdf6e9]">

      {/* ── HERO ── */}
      <section className="relative h-[80vh] flex flex-col overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="/images/hero.jpeg"
            alt="Hero image"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-r from-[#0e2a47]/90 via-[#0e2a47]/40 to-transparent" />
        </div>

        {/* Carousel arrows (decorative) */}
        <button className="absolute left-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/10 backdrop-blur border border-white/20 flex items-center justify-center text-white hover:bg-white/20 transition-all">
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <button className="absolute right-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/10 backdrop-blur border border-white/20 flex items-center justify-center text-white hover:bg-white/20 transition-all">
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>

        {/* Hero content */}
        <div className="relative z-20 flex flex-col justify-center flex-1 px-8 md:px-16 lg:px-24 pb-48 pt-20 md:pt-24">
          <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-[#0e2a47]/60 backdrop-blur border border-[#2dd4af]/30 text-white text-[11px] font-bold tracking-widest uppercase w-fit">
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 text-[#2dd4af]" fill="currentColor">
              <path d="M9.663 17h4.673M12 3v1m6.364 1.636-.707.707M21 12h-1M4 12H3m3.343-5.657-.707-.707m2.828 9.9a5 5 0 1 1 7.072 0l-.548.547A3.374 3.374 0 0 0 14 18.469V19a2 2 0 1 1-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            AI-Powered Deal Matching
          </div>

          <h1 className="leading-tight max-w-2xl text-[clamp(2rem,5vw,3.5rem)] text-white font-['Playfair_Display',serif] mb-6">
            Exclusive Maldives deals, <br />

            <span className="font-light italic text-[#2dd4af]">matched to you</span>
          </h1>
          <p className="text-white/80 text-[15px] max-w-md mb-10 leading-relaxed">
            Subscriber-only prices from verified operators. Find the best deals for your travel style.
          </p>

          {/* Stats bar */}
          {statsLoading ? (
            <UserHeroStatsSkeleton />
          ) : (
            <div className="grid grid-cols-3 gap-12 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 px-10 py-5 w-fit mt-8">
              <div className="text-center">
                <div className="text-[#2dd4af] text-2xl font-['Playfair_Display',serif] font-bold leading-none">
                  {stats?.totalDeals || 0}
                </div>
                <div className="text-white/60 text-[10px] font-bold uppercase tracking-widest mt-1">Active Deals</div>
              </div>
              <div className="text-center">
                <div className="text-[#2dd4af] text-2xl font-['Playfair_Display',serif] font-bold leading-none">
                  {stats?.totalTravellers || 0}
                </div>
                <div className="text-white/60 text-[10px] font-bold uppercase tracking-widest mt-1">Travellers</div>
              </div>
              <div className="text-center">
                <div className="text-[#2dd4af] text-2xl font-['Playfair_Display',serif] font-bold leading-none">
                  {stats?.totalLocks || 0}
                </div>
                <div className="text-white/60 text-[10px] font-bold uppercase tracking-widest mt-1">Ongoing Locks</div>
              </div>
            </div>
          )}
        </div>

        {/* Wave bottom transition */}
        <div className="absolute bottom-0 left-0 right-0 z-10">
          <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="w-full h-16 md:h-20" fill="#fdf6e9">
            <path d="M0,40 C360,80 1080,0 1440,40 L1440,80 L0,80 Z" />
          </svg>
        </div>
      </section>

      {/* ── MAIN CONTENT ── */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 -mt-6 relative z-10">

        {/* Search & Sort Bar */}
        <div className="flex items-center gap-4 mb-6 mt-10">
          <div className="flex-1 relative">
            <svg viewBox="0 0 24 24" className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              placeholder="Search deals, locations, activities..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-5 py-3.5 bg-white rounded-2xl border border-black/5 shadow-sm text-[14px] text-slate-700 placeholder-slate-400 outline-none focus:ring-2 focus:ring-[#2dd4af]/30 transition-all shadow-xl shadow-black/5"
            />
          </div>

          {/* Sort dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowSortMenu(v => !v)}
              className="flex items-center gap-2 px-5 py-3.5 bg-white rounded-2xl border border-black/5 shadow-sm text-[13px] font-semibold text-slate-600 hover:border-[#2dd4af]/40 transition-all whitespace-nowrap cursor-pointer shadow-xl shadow-black/5"
            >
              {sortBy}
              <svg viewBox="0 0 24 24" className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
            {showSortMenu && (
              <div className="absolute right-0 top-full mt-2 bg-white rounded-2xl shadow-xl border border-black/5 z-40 min-w-50 overflow-hidden">
                {SORT_OPTIONS.map(opt => (
                  <button
                    key={opt}
                    onClick={() => { setSortBy(opt); setShowSortMenu(false); }}
                    className={`w-full text-left px-5 py-3.5 text-[13px] font-medium hover:bg-[#f2fbf9] transition-colors cursor-pointer ${sortBy === opt ? 'text-[#2dd4af] font-bold' : 'text-slate-600'}`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2 scrollbar-hide">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2.5 px-6 py-2 rounded-2xl text-[13px] font-bold whitespace-nowrap transition-all cursor-pointer border ${activeTab === tab.id
                ? 'bg-[#0e2a47] text-white shadow-xl shadow-[#0e2a47]/20 border-transparent pointer-events-none'
                : 'bg-white text-slate-500 border-black/5 hover:border-[#2dd4af]/50 hover:text-[#0e2a47] shadow-sm'
                }`}
            >
              <span className={activeTab === tab.id ? 'text-[#2dd4af]' : 'text-slate-400 group-hover:text-[#2dd4af]'}>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Results count & Pagination Top (Optional) */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-[13px] text-slate-400 font-medium tracking-wide">
            {loading ? 'Analyzing deals...' : error ? 'Error loading results' : `${total} active deal${total !== 1 ? 's' : ''} matched`}
          </p>
        </div>

        {/* Error state */}
        {error && (
          <div className="bg-white rounded-3xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-red-100 p-8 text-center mb-8">
            <p className="text-red-500 text-[14px] font-medium">{error}</p>
          </div>
        )}

        {/* Loading state */}
        {loading && <UserDealsGridSkeleton count={itemsPerPage} />}

        {/* Empty state */}
        {!loading && !error && sortedDeals.length === 0 && (
          <div className="bg-white rounded-3xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-black/5 p-16 text-center mb-8">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg viewBox="0 0 24 24" className="w-10 h-10 text-slate-300" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </div>
            <p className="text-[#0e2a47] text-[18px] font-bold mb-1">No matches found</p>
            <p className="text-slate-400 text-[14px]">Adjust your search or category filters to explore more.</p>
            <button 
              onClick={() => { setActiveTab('all'); setSearchQuery(''); }}
              className="mt-6 px-6 py-2.5 bg-[#0e2a47] text-white rounded-xl text-xs font-bold hover:bg-[#1a3d5e] transition-all cursor-pointer"
            >
              Show all deals
            </button>
          </div>
        )}

        {/* ── DEAL CARDS GRID ── */}
        {!loading && sortedDeals.length > 0 && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 pb-10">
              {sortedDeals.map(deal => (
                <div key={deal.id} className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <DealCard deal={deal} />
                </div>
              ))}
            </div>

            {/* Pagination Component */}
            <div className="pb-20">
              <Pagination 
                currentPage={currentPage}
                totalItems={total}
                itemsPerPage={itemsPerPage}
                onPageChange={setCurrentPage}
                loading={loading}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default HomePage;
