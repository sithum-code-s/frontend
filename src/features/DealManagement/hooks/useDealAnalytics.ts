import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import * as dealsApi from '../api/deals.api';
import type { IDealAnalytics } from '../types/deals.types';

export const useDealAnalytics = (dealId: string, startDate?: string, endDate?: string) => {
  const [data, setData] = useState<IDealAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const analytics = await dealsApi.getDealAnalytics(dealId, { startDate, endDate });
      setData(analytics);
    } catch (err: unknown) {
      console.error('fetchAnalytics error:', err);
      setError(axios.isAxiosError(err) ? (err.response?.data as { message?: string } | undefined)?.message || err.message : 'Failed to fetch analytics');
    } finally {
      setLoading(false);
    }
  }, [dealId, startDate, endDate]);

  useEffect(() => {
    if (dealId) {
      fetchAnalytics();
    }
  }, [fetchAnalytics, dealId]);

  return { data, loading, error, refetch: fetchAnalytics };
};
