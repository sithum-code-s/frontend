import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import * as dealsApi from '../api/deals.api';
import type {
  IDeal,
  IDealVariant,
  CreateDealFormData,
  CreateVariantFormData,
  UpdateVariantFormData,
  CreateRecurringRuleFormData,
} from '../types/deals.types';

export function useDeals() {
  const [deals, setDeals] = useState<IDeal[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDeals = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await dealsApi.getMyDeals();
      setDeals(data);
    } catch (err: unknown) {
      setError(axios.isAxiosError(err) ? (err.response?.data?.message || err.message) : 'Failed to load deals');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDeals();
  }, [fetchDeals]);

  const createDeal = async (data: CreateDealFormData) => {
    const deal = await dealsApi.createDeal(data);
    setDeals((prev) => [deal, ...prev]);
    return deal;
  };

  return { deals, loading, error, fetchDeals, createDeal };
}

export function useDeal(dealId: string | null) {
  const [deal, setDeal] = useState<IDeal | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDeal = useCallback(async () => {
    if (!dealId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await dealsApi.getDeal(dealId);
      setDeal(data);
    } catch (err: unknown) {
      setError(axios.isAxiosError(err) ? (err.response?.data?.message || err.message) : 'Failed to load deal');
    } finally {
      setLoading(false);
    }
  }, [dealId]);

  useEffect(() => {
    fetchDeal();
  }, [fetchDeal]);

  return { deal, loading, error, refetch: fetchDeal };
}

export function useVariants(dealId: string | null) {
  const [variants, setVariants] = useState<IDealVariant[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchVariants = useCallback(async (params?: { status?: string; startDate?: string; endDate?: string }) => {
    if (!dealId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await dealsApi.getVariantsByDeal(dealId, params);
      setVariants(data);
    } catch (err: unknown) {
      setError(axios.isAxiosError(err) ? (err.response?.data?.message || err.message) : 'Failed to load variants');
    } finally {
      setLoading(false);
    }
  }, [dealId]);

  useEffect(() => {
    fetchVariants();
  }, [fetchVariants]);

  const createVariant = async (data: CreateVariantFormData) => {
    const variant = await dealsApi.createVariant(data);
    setVariants((prev) => [...prev, variant].sort((a, b) =>
      new Date(a.startDatetime || 0).getTime() - new Date(b.startDatetime || 0).getTime()
    ));
    return variant;
  };

  const updateVariant = async (id: string, data: UpdateVariantFormData) => {
    const updated = await dealsApi.updateVariant(id, data);
    setVariants((prev) => prev.map((v) => (v.id === id ? { ...v, ...updated } : v)));
    return updated;
  };

  const cancelVariant = async (id: string) => {
    const cancelled = await dealsApi.cancelVariant(id);
    setVariants((prev) => prev.map((v) => (v.id === id ? { ...v, status: 'cancelled' as const } : v)));
    return cancelled;
  };

  const deleteVariant = async (id: string) => {
    await dealsApi.deleteVariant(id);
    setVariants((prev) => prev.filter((v) => v.id !== id));
  };

  const cancelSlot = async (slotId: string) => {
    await dealsApi.cancelSlot(slotId);
    await fetchVariants();
  };

  const restoreSlot = async (slotId: string) => {
    await dealsApi.restoreSlot(slotId);
    await fetchVariants();
  };

  const bulkCancel = async (ids: string[]) => {
    await dealsApi.bulkCancelVariants(ids);
    setVariants((prev) =>
      prev.map((v) => (ids.includes(v.id) ? { ...v, status: 'cancelled' as const } : v))
    );
  };

  const bulkUpdatePrice = async (ids: string[], price: number) => {
    await dealsApi.bulkUpdatePrice(ids, price);
    setVariants((prev) =>
      prev.map((v) => (ids.includes(v.id) ? { ...v, dealPrice: price } : v))
    );
  };

  const bulkUpdateSlots = async (ids: string[], slots: number) => {
    await dealsApi.bulkUpdateSlots(ids, slots);
    await fetchVariants();
  };

  const createRecurringRule = async (data: CreateRecurringRuleFormData) => {
    const result = await dealsApi.createRecurringRule(data);
    await fetchVariants();
    return result;
  };

  return {
    variants,
    loading,
    error,
    fetchVariants,
    createVariant,
    updateVariant,
    cancelVariant,
    deleteVariant,
    bulkCancel,
    bulkUpdatePrice,
    bulkUpdateSlots,
    createRecurringRule,
    cancelSlot,
    restoreSlot,
  };
}
