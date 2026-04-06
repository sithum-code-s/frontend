import { useCallback, useEffect, useState } from "react";
import {
  getAdminDashboard,
  getMerchants,
  verifyMerchant as verifyMerchantApi,
  unverifyMerchant as unverifyMerchantApi,
  getMerchantDetails,
  updateDealDisplayPrice,
  getUsers,
  suspendUser as suspendUserApi,
  activateUser as activateUserApi,
  getUserDetails,
  getDealRequests,
  markDealRequestContacted as markDealRequestContactedApi,
  markDealRequestClosed as markDealRequestClosedApi,
} from "../api/adminApi";
import type {
  AdminDashboardResponse,
  AdminMerchantListItem,
  MerchantDetailsResponse,
  AdminUserListItem,
  AdminUserDetailsResponse,
  AdminDealRequestItem,
  MerchantListQuery,
  UserListQuery,
  DealRequestListQuery,
} from "../types/admin.types";

const defaultPageSize = 10;

const parseError = (error: unknown, fallback: string) => {
  if (error instanceof Error) return error.message;
  return fallback;
};

export const useAdminDashboard = (initialQuery?: { startDate?: string; endDate?: string }) => {
  const [query, setQuery] = useState(initialQuery || {});
  const [data, setData] = useState<AdminDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getAdminDashboard(query);
      if (res.success) setData(res.data);
    } catch (err) {
      setError(parseError(err, "Failed to load dashboard"));
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  return { data, loading, error, query, setQuery, refetch: fetchDashboard };
};

export const useMerchants = (initialQuery?: MerchantListQuery) => {
  const [query, setQuery] = useState<MerchantListQuery>({ page: 1, limit: defaultPageSize, ...initialQuery });
  const [items, setItems] = useState<AdminMerchantListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMerchants = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getMerchants(query);
      if (res.success) {
        setItems(res.data);
        setTotal(res.total);
      }
    } catch (err) {
      setError(parseError(err, "Failed to load merchants"));
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    fetchMerchants();
  }, [fetchMerchants]);

  const verifyMerchant = async (id: string) => {
    await verifyMerchantApi(id);
    await fetchMerchants();
  };

  const unverifyMerchant = async (id: string) => {
    await unverifyMerchantApi(id);
    await fetchMerchants();
  };

  return { items, total, loading, error, query, setQuery, refetch: fetchMerchants, verifyMerchant, unverifyMerchant };
};

export const useMerchantDetails = (id: string | undefined, initialQuery?: { startDate?: string; endDate?: string }) => {
  const [query, setQuery] = useState(initialQuery || {});
  const [data, setData] = useState<MerchantDetailsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMerchantDetails = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      const res = await getMerchantDetails(id, query);
      if (res.success) setData(res.data);
    } catch (err) {
      setError(parseError(err, "Failed to load merchant details"));
    } finally {
      setLoading(false);
    }
  }, [id, query]);

  useEffect(() => {
    fetchMerchantDetails();
  }, [fetchMerchantDetails]);

  const setDisplayPrice = async (dealId: string, displayedPrice: number) => {
    await updateDealDisplayPrice(dealId, { displayedPrice });
    await fetchMerchantDetails();
  };

  return { data, loading, error, query, setQuery, refetch: fetchMerchantDetails, setDisplayPrice };
};

export const useUsers = (initialQuery?: UserListQuery) => {
  const [query, setQuery] = useState<UserListQuery>({ page: 1, limit: defaultPageSize, ...initialQuery });
  const [items, setItems] = useState<AdminUserListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getUsers(query);
      if (res.success) {
        setItems(res.data);
        setTotal(res.total);
      }
    } catch (err) {
      setError(parseError(err, "Failed to load users"));
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const suspendUser = async (id: string) => {
    await suspendUserApi(id);
    await fetchUsers();
  };

  const activateUser = async (id: string) => {
    await activateUserApi(id);
    await fetchUsers();
  };

  return { items, total, loading, error, query, setQuery, refetch: fetchUsers, suspendUser, activateUser };
};

export const useUserDetails = (id: string | undefined) => {
  const [data, setData] = useState<AdminUserDetailsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUserDetails = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      const res = await getUserDetails(id);
      if (res.success) setData(res.data);
    } catch (err) {
      setError(parseError(err, "Failed to load user details"));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchUserDetails();
  }, [fetchUserDetails]);

  return { data, loading, error, refetch: fetchUserDetails };
};

export const useDealRequests = (initialQuery?: DealRequestListQuery) => {
  const [query, setQuery] = useState<DealRequestListQuery>({ page: 1, limit: defaultPageSize, ...initialQuery });
  const [items, setItems] = useState<AdminDealRequestItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDealRequests = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getDealRequests(query);
      if (res.success) {
        setItems(res.data);
        setTotal(res.total);
      }
    } catch (err) {
      setError(parseError(err, "Failed to load deal requests"));
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    fetchDealRequests();
  }, [fetchDealRequests]);

  const markContacted = async (id: string) => {
    await markDealRequestContactedApi(id);
    await fetchDealRequests();
  };

  const markClosed = async (id: string) => {
    await markDealRequestClosedApi(id);
    await fetchDealRequests();
  };

  return { items, total, loading, error, query, setQuery, refetch: fetchDealRequests, markContacted, markClosed };
};
