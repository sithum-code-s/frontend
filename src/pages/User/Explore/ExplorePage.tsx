import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { usePublicDeals } from '../../../features/Deals/hooks/usePublicDeals';
import { DealCategory, CATEGORIES } from '../../../features/Deals/enums/deals.enum';
import type { IDealCard } from '../../../features/Deals/types/deals.types';
import Pagination from '../../../components/Pagination';
import { UserCard } from '../../../components/UserUI';
import ExploreFilters from './ExploreFilters';
import { EXPLORE_TABS, type ExploreSortOption, type ExploreTabId } from './explore.constants';
import CategoryRow from './CategoryRow';

const ITEMS_PER_PAGE = 6;
const DEFAULT_SORT: ExploreSortOption = 'Best match';

const getCategoryLabel = (category?: string | null) => {
  if (!category) return 'Other';
  return CATEGORIES.find((item) => item.value === category)?.label ?? category;
};

const sortDeals = (deals: IDealCard[], sortBy: ExploreSortOption) => {
  const nextDeals = [...deals];

  switch (sortBy) {
    case 'Price: Low to High':
      return nextDeals.sort((a, b) => {
        const priceA = a.variants[0]?.displayedPrice ?? a.displayedPrice ?? a.dealPrice ?? 0;
        const priceB = b.variants[0]?.displayedPrice ?? b.displayedPrice ?? b.dealPrice ?? 0;
        return priceA - priceB;
      });
    case 'Price: High to Low':
      return nextDeals.sort((a, b) => {
        const priceA = a.variants[0]?.displayedPrice ?? a.displayedPrice ?? a.dealPrice ?? 0;
        const priceB = b.variants[0]?.displayedPrice ?? b.displayedPrice ?? b.dealPrice ?? 0;
        return priceB - priceA;
      });
    case 'Most Dates':
      return nextDeals.sort((a, b) => b.variants.length - a.variants.length);
    default:
      return nextDeals;
  }
};

const ExplorePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [activeTab, setActiveTab] = useState<ExploreTabId>((searchParams.get('category') as ExploreTabId) || 'all');
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [sortBy, setSortBy] = useState<ExploreSortOption>((searchParams.get('sort') as ExploreSortOption) || DEFAULT_SORT);
  const [currentPage, setCurrentPage] = useState(Number(searchParams.get('page') || '1') || 1);
  const [showSortMenu, setShowSortMenu] = useState(false);

  const updateSearchParams = (nextState: {
    activeTab: ExploreTabId;
    searchQuery: string;
    sortBy: ExploreSortOption;
    page: number;
  }) => {
    const params = new URLSearchParams();

    if (nextState.searchQuery.trim().length >= 2) {
      params.set('search', nextState.searchQuery.trim());
    }

    if (nextState.activeTab !== 'all') {
      params.set('category', nextState.activeTab);
    }

    if (nextState.sortBy !== DEFAULT_SORT) {
      params.set('sort', nextState.sortBy);
    }

    if (nextState.page > 1) {
      params.set('page', String(nextState.page));
    }

    setSearchParams(params, { replace: true });
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
    updateSearchParams({
      activeTab,
      searchQuery: value,
      sortBy,
      page: 1,
    });
  };

  const handleTabChange = (value: ExploreTabId) => {
    setActiveTab(value);
    setCurrentPage(1);
    setShowSortMenu(false);
    updateSearchParams({
      activeTab: value,
      searchQuery,
      sortBy,
      page: 1,
    });
  };

  const handleSortChange = (value: ExploreSortOption) => {
    setSortBy(value);
    setShowSortMenu(false);
    updateSearchParams({
      activeTab,
      searchQuery,
      sortBy: value,
      page: currentPage,
    });
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    updateSearchParams({
      activeTab,
      searchQuery,
      sortBy,
      page,
    });
  };

  const apiParams = useMemo(() => {
    const trimmedSearch = searchQuery.trim();

    return {
      page: currentPage,
      limit: ITEMS_PER_PAGE,
      ...(trimmedSearch.length >= 2 ? { search: trimmedSearch } : {}),
      ...(activeTab !== 'all' ? { category: activeTab } : {}),
    };
  }, [activeTab, currentPage, searchQuery]);

  const { deals, total, loading, error } = usePublicDeals(apiParams);

  const sortedDeals = useMemo(() => sortDeals(deals, sortBy), [deals, sortBy]);

  const groupedSections = useMemo(() => {
    const groups = new Map<string, IDealCard[]>();

    sortedDeals.forEach((deal) => {
      const key = deal.category || DealCategory.OTHER;
      const bucket = groups.get(key) || [];
      bucket.push(deal);
      groups.set(key, bucket);
    });

    const orderedKeys = [
      ...EXPLORE_TABS.filter((tab) => tab.id !== 'all').map((tab) => tab.id),
      ...Array.from(groups.keys()).filter((key) => !EXPLORE_TABS.some((tab) => tab.id === key)),
    ].filter((key, index, array) => array.indexOf(key) === index);

    return orderedKeys
      .filter((key) => groups.has(key))
      .map((key) => ({
        key,
        title: getCategoryLabel(key),
        deals: groups.get(key) || [],
      }));
  }, [sortedDeals]);

  const totalPages = Math.ceil(total / ITEMS_PER_PAGE);
  const categorySummary = activeTab === 'all' ? 'all categories' : getCategoryLabel(activeTab);

  return (
    <div className="min-h-screen bg-[#fdf6e9]">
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
              Discover travel <em className="text-[#2dd4af] font-['Cormorant_Garamond',Georgia,serif] italic font-semibold">Deals</em>
            </h1>
            <p className="text-sm md:text-base text-white/80 font-light">
              Browse curated travel experiences.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 mt-10 relative z-10 pb-16">
        <ExploreFilters
          activeTab={activeTab}
          searchQuery={searchQuery}
          sortBy={sortBy}
          showSortMenu={showSortMenu}
          onSearchQueryChange={handleSearchChange}
          onTabChange={handleTabChange}
          onSortChange={handleSortChange}
          onToggleSortMenu={() => setShowSortMenu((value) => !value)}
        />

        <div className="flex items-center justify-between gap-4 mb-6">
          <p className="text-[13px] text-slate-400 font-medium tracking-wide">
            {loading
              ? 'Analyzing deals...'
              : error
                ? 'Error loading results'
                : `${total} active deal${total !== 1 ? 's' : ''} matched in ${categorySummary}`}
          </p>
          {totalPages > 1 && (
            <p className="text-[12px] text-slate-400 font-medium tracking-wide">
              Page {currentPage} of {totalPages}
            </p>
          )}
        </div>

        {error && (
          <UserCard className="p-8 text-center mb-8">
            <p className="text-red-500 text-[14px] font-medium">{error}</p>
          </UserCard>
        )}

        {loading ? (
          <div className="space-y-10">
            {EXPLORE_TABS.filter((tab) => tab.id !== 'all').slice(0, 3).map((tab) => (
              <CategoryRow key={tab.id} title={tab.label} deals={[]} loading />
            ))}
          </div>
        ) : groupedSections.length === 0 ? (
          <UserCard className="p-16 text-center">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg viewBox="0 0 24 24" className="w-10 h-10 text-slate-300" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </div>
            <p className="text-[#0e2a47] text-[18px] font-bold mb-1">No matches found</p>
            <p className="text-slate-400 text-[14px]">
              Try a different search term, category, or sort option.
            </p>
            <button
              onClick={() => {
                setActiveTab('all');
                setSearchQuery('');
                setSortBy(DEFAULT_SORT);
                setCurrentPage(1);
                setShowSortMenu(false);
                setSearchParams(new URLSearchParams(), { replace: true });
              }}
              className="mt-6 px-6 py-2.5 bg-[#0e2a47] text-white rounded-xl text-xs font-bold hover:bg-[#1a3d5e] transition-all cursor-pointer"
            >
              Reset filters
            </button>
          </UserCard>
        ) : (
          <div className="space-y-10">
            {groupedSections.map((section) => (
              <CategoryRow
                key={section.key}
                title={section.title}
                deals={section.deals}
              />
            ))}
          </div>
        )}

        {!loading && sortedDeals.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalItems={total}
            itemsPerPage={ITEMS_PER_PAGE}
            onPageChange={handlePageChange}
            loading={loading}
          />
        )}
      </div>
    </div>
  );
};

export default ExplorePage;
