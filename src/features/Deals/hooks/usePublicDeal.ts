import { useState, useEffect, useCallback } from 'react';
import { getPublicDeal } from '../api/deals.api';
import type { IDealDetail } from '../types/deals.types';

interface UsePublicDealReturn {
  deal: IDealDetail | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export const usePublicDeal = (id: string | undefined): UsePublicDealReturn => {
  const [deal, setDeal] = useState<IDealDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDeal = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      const data = await getPublicDeal(id);
      setDeal(data);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to fetch deal');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDeal();
  }, [fetchDeal]);

  return { deal, loading, error, refetch: fetchDeal };
};
