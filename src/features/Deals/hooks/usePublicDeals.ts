import { useState, useEffect, useCallback } from 'react';
import { getPublicDeals } from '../api/deals.api';
import type { IDealCard, IPaginatedResponse } from '../types/deals.types';
import type { GetPublicDealsParamsDto } from '../dtos/deals.dto';

interface UsePublicDealsReturn {
  deals: IDealCard[];
  total: number;
  page: number;
  limit: number;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export const usePublicDeals = (options?: GetPublicDealsParamsDto): UsePublicDealsReturn => {
  const [paginatedData, setPaginatedData] = useState<IPaginatedResponse<IDealCard> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDeals = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getPublicDeals(options);
      setPaginatedData(data);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to fetch deals');
    } finally {
      setLoading(false);
    }
  }, [
    options?.location, 
    options?.category, 
    options?.search, 
    options?.page, 
    options?.limit,
    options?.minPrice,
    options?.maxPrice
  ]);

  useEffect(() => {
    fetchDeals();
  }, [fetchDeals]);

  return { 
    deals: paginatedData?.data || [], 
    total: paginatedData?.total || 0,
    page: paginatedData?.page || 1,
    limit: paginatedData?.limit || 10,
    loading, 
    error, 
    refetch: fetchDeals 
  };
};
