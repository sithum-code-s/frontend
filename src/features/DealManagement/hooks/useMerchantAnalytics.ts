import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import * as dealsApi from '../api/deals.api';
import type { IMerchantAnalyticsResponse } from '../types/deals.types';

export const useMerchantAnalytics = (startDate?: string, endDate?: string) => {
  const [data, setData] = useState<IMerchantAnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const analytics = await dealsApi.getMerchantOverallAnalytics({ startDate, endDate });
      setData(analytics);
    } catch (err: unknown) {
      console.error('fetchMerchantAnalytics error:', err);
      setError(axios.isAxiosError(err) ? (err.response?.data as { message?: string } | undefined)?.message || err.message : 'Failed to fetch analytics');
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  return { data, loading, error, refetch: fetchAnalytics };
};
