import { api } from "../../../lib/api";
import type {
  AdminDashboardResponse,
  AdminMerchantListItem,
  MerchantDetailsResponse,
  AdminUserListItem,
  AdminUserDetailsResponse,
  AdminDealRequestItem,
  PaginatedResponse,
  MerchantListQuery,
  UserListQuery,
  DealRequestListQuery,
  UpdateDisplayPriceInput,
} from "../types/admin.types";

const BASE = "/admin";

export const getAdminDashboard = async (params?: { startDate?: string; endDate?: string }): Promise<{ success: boolean; data: AdminDashboardResponse }> => {
  const res = await api.get(`${BASE}/dashboard`, { params });
  return res.data;
};

export const getMerchants = async (
  params?: MerchantListQuery
): Promise<{ success: boolean } & PaginatedResponse<AdminMerchantListItem>> => {
  const res = await api.get(`${BASE}/merchants`, { params });
  return res.data;
};

export const verifyMerchant = async (id: string) => {
  const res = await api.patch(`${BASE}/merchants/${id}/verify`);
  return res.data;
};

export const unverifyMerchant = async (id: string) => {
  const res = await api.patch(`${BASE}/merchants/${id}/unverify`);
  return res.data;
};

export const getMerchantDetails = async (
  id: string,
  params?: { startDate?: string; endDate?: string }
): Promise<{ success: boolean; data: MerchantDetailsResponse }> => {
  const res = await api.get(`${BASE}/merchants/${id}/details`, { params });
  return res.data;
};

export const updateDealDisplayPrice = async (dealId: string, payload: UpdateDisplayPriceInput) => {
  const res = await api.patch(`${BASE}/deals/${dealId}/display-price`, payload);
  return res.data;
};

export const getUsers = async (
  params?: UserListQuery
): Promise<{ success: boolean } & PaginatedResponse<AdminUserListItem>> => {
  const res = await api.get(`${BASE}/users`, { params });
  return res.data;
};

export const getUserDetails = async (
  id: string
): Promise<{ success: boolean; data: AdminUserDetailsResponse }> => {
  const res = await api.get(`${BASE}/users/${id}/details`);
  return res.data;
};

export const suspendUser = async (id: string) => {
  const res = await api.patch(`${BASE}/users/${id}/suspend`);
  return res.data;
};

export const activateUser = async (id: string) => {
  const res = await api.patch(`${BASE}/users/${id}/activate`);
  return res.data;
};

export const getDealRequests = async (
  params?: DealRequestListQuery
): Promise<{ success: boolean } & PaginatedResponse<AdminDealRequestItem>> => {
  const res = await api.get(`${BASE}/deal-requests`, { params });
  return res.data;
};

export const markDealRequestContacted = async (id: string) => {
  const res = await api.patch(`${BASE}/deal-requests/${id}/contacted`);
  return res.data;
};

export const markDealRequestClosed = async (id: string) => {
  const res = await api.patch(`${BASE}/deal-requests/${id}/closed`);
  return res.data;
};

export const deleteCommunityPost = async (id: string) => {
  const res = await api.delete(`${BASE}/community/posts/${id}`);
  return res.data;
};

export const deleteCommunityComment = async (id: string) => {
  const res = await api.delete(`${BASE}/community/comments/${id}`);
  return res.data;
};
