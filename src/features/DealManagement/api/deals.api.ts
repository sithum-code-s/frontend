import { api } from '../../../lib/api';
import type {
  IDeal,
  IDealVariant,
  IBookingSummary,
  IRecurringRule,
  CreateDealFormData,
  GenerateItineraryAIRequest,
  GenerateItineraryAIResponse,
  CreateVariantFormData,
  UpdateVariantFormData,
  CreateRecurringRuleFormData,
  IDealAnalytics,
  IMerchantAnalyticsResponse,
  ISlotActionResponse,
  GenerateAddOnsAIRequest,
  GenerateAddOnsAIResponse,
} from '../types/deals.types';

const BASE = '/deals';

// ─── Deal API ───

export const createDeal = async (data: CreateDealFormData): Promise<IDeal> => {
  const res = await api.post(BASE, data);
  return res.data;
};

export const getDeal = async (id: string): Promise<IDeal> => {
  const res = await api.get(`${BASE}/${id}`);
  return res.data;
};

export const getMyDeals = async (): Promise<IDeal[]> => {
  const res = await api.get(`${BASE}/my-deals`);
  return res.data;
};

export const getMerchantOverallAnalytics = async (
  params?: { startDate?: string; endDate?: string }
): Promise<IMerchantAnalyticsResponse> => {
  const res = await api.get(`${BASE}/merchant/analytics`, { params });
  return res.data;
};

export const updateDeal = async (id: string, data: Partial<CreateDealFormData>): Promise<IDeal> => {
  const res = await api.put(`${BASE}/${id}`, data);
  return res.data;
};

export const getDealAnalytics = async (
  dealId: string,
  params?: { startDate?: string; endDate?: string }
): Promise<IDealAnalytics> => {
  const res = await api.get(`${BASE}/${dealId}/analytics`, { params });
  return res.data;
};

// ─── Variant API ───

export const createVariant = async (data: CreateVariantFormData): Promise<IDealVariant> => {
  const res = await api.post(`${BASE}/variants`, data);
  return res.data;
};

export const getVariantsByDeal = async (
  dealId: string,
  params?: { status?: string; startDate?: string; endDate?: string }
): Promise<IDealVariant[]> => {
  const res = await api.get(`${BASE}/${dealId}/variants`, { params });
  return res.data;
};

export const getVariant = async (id: string): Promise<IDealVariant> => {
  const res = await api.get(`${BASE}/variants/${id}`);
  return res.data;
};

export const updateVariant = async (id: string, data: UpdateVariantFormData): Promise<IDealVariant> => {
  const res = await api.patch(`${BASE}/variants/${id}`, data);
  return res.data;
};

export const cancelVariant = async (id: string): Promise<IDealVariant> => {
  const res = await api.patch(`${BASE}/variants/${id}/cancel`);
  return res.data;
};

export const cancelSlot = async (id: string): Promise<ISlotActionResponse> => {
  const res = await api.patch(`${BASE}/variants/slots/${id}/cancel`);
  return res.data;
};

export const restoreSlot = async (id: string): Promise<ISlotActionResponse> => {
  const res = await api.patch(`${BASE}/variants/slots/${id}/restore`);
  return res.data;
};

export const deleteVariant = async (id: string): Promise<void> => {
  const res = await api.delete(`${BASE}/variants/${id}`);
  return res.data;
};

export const getVariantBookings = async (variantId: string): Promise<IBookingSummary[]> => {
  const res = await api.get(`${BASE}/variants/${variantId}/bookings`);
  return res.data;
};

// ─── Bulk Operations ───

export const bulkCancelVariants = async (variantIds: string[]) => {
  const res = await api.post(`${BASE}/variants/bulk-cancel`, { variantIds });
  return res.data;
};

export const bulkUpdatePrice = async (variantIds: string[], finalPrice: number) => {
  const res = await api.post(`${BASE}/variants/bulk-update-price`, { variantIds, finalPrice });
  return res.data;
};

export const bulkUpdateSlots = async (variantIds: string[], totalSlots: number) => {
  const res = await api.post(`${BASE}/variants/bulk-update-slots`, { variantIds, totalSlots });
  return res.data;
};

export const checkVariantAvailability = async (
  dealId: string,
  startDate: string,
  endDate: string
): Promise<{ conflictingDates: string[] }> => {
  const res = await api.post(`${BASE}/variants/check-availability`, { dealId, startDate, endDate });
  return res.data;
};

// ─── Recurring Rules ───

export const createRecurringRule = async (
  data: CreateRecurringRuleFormData
): Promise<{ rule: IRecurringRule; generatedCount: number; previewDates: string[] }> => {
  const res = await api.post(`${BASE}/recurring-rules`, data);
  return res.data;
};

export const previewRecurringDates = async (
  data: CreateRecurringRuleFormData
): Promise<{ dates: string[]; count: number }> => {
  const res = await api.post(`${BASE}/recurring-rules/preview`, data);
  return res.data;
};

export const getRecurringRules = async (dealId: string): Promise<IRecurringRule[]> => {
  const res = await api.get(`${BASE}/${dealId}/recurring-rules`);
  return res.data;
};

// ─── AI Itinerary ───

export const generateItineraryWithAI = async (
  data: GenerateItineraryAIRequest
): Promise<GenerateItineraryAIResponse> => {
  const res = await api.post('/ai/generate-itinerary', data);
  return res.data;
};

export const generateAddOnsWithAI = async (
  data: GenerateAddOnsAIRequest
): Promise<GenerateAddOnsAIResponse> => {
  const res = await api.post('/ai/generate-add-ons', data);
  return res.data;
};
