import { createContext, useEffect, useState, useCallback } from "react";
import { api } from "../lib/api";
import { supabase } from "../lib/supabase";
import { useNavigate } from "react-router-dom";
import type { IUser, IGetMeResponse } from "../features/(auth)/types/auth.types";

//////////////////////////////////////////////////////
// AUTH STATE
//////////////////////////////////////////////////////

type AuthState = {
  user: IUser | null;
  isTraveller: boolean;
  isMerchant: boolean;
  isAdmin: boolean;
  hasPreferences: boolean;
  hasMerchantProfile: boolean;
};

type AuthContextType = AuthState & {
  loading: boolean;
  fetchUser: () => Promise<void>;
  logout: () => Promise<void>;
  resolveRedirect: (state: AuthState) => string;
};

const defaultState: AuthState = {
  user: null,
  isTraveller: false,
  isMerchant: false,
  isAdmin: false,
  hasPreferences: false,
  hasMerchantProfile: false,
};

const AuthContext = createContext<AuthContextType>({
  ...defaultState,
  loading: true,
  fetchUser: async () => {},
  logout: async () => {},
  resolveRedirect: () => "/",
});

//////////////////////////////////////////////////////
// REDIRECT RESOLVER — Centralized redirect logic
//////////////////////////////////////////////////////

const resolveRedirect = (state: AuthState): string => {
  const { isAdmin, isTraveller, isMerchant, hasPreferences, hasMerchantProfile } = state;

  // Admin always goes to admin page
  if (isAdmin) return "/admin";

  // Both roles
  if (isTraveller && isMerchant) {
    if (!hasPreferences) return "/onboarding/user";
    if (!hasMerchantProfile) return "/onboarding/merchant";
    return "/merchant-dashboard";
  }

  // Traveller only
  if (isTraveller) {
    if (!hasPreferences) return "/onboarding/user";
    return "/";
  }

  // Merchant only
  if (isMerchant) {
    if (!hasMerchantProfile) return "/onboarding/merchant";
    return "/merchant-dashboard";
  }

  return "/";
};

//////////////////////////////////////////////////////
// AUTH PROVIDER
//////////////////////////////////////////////////////

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [authState, setAuthState] = useState<AuthState>(defaultState);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  const fetchUser = useCallback(async () => {
    try {
      const res = await api.get<IGetMeResponse>("/auth/me");
      const data = res.data;

      setAuthState({
        user: data.user,
        isTraveller: data.isTraveller,
        isMerchant: data.isMerchant,
        isAdmin: data.isAdmin,
        hasPreferences: data.hasPreferences,
        hasMerchantProfile: data.hasMerchantProfile,
      });
    } catch {
      setAuthState(defaultState);
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout");
    } catch (e) {
      console.error(e);
    }
    setAuthState(defaultState);
    navigate("/login");
  }, [navigate]);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  // Listen for Supabase session changes (token refresh)
  useEffect(() => {
    const { data: listener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === "TOKEN_REFRESHED" || event === "SIGNED_IN") {
          const token = session?.access_token;
          if (token) {
            try {
              await api.post("/auth/refresh", { token });
              await fetchUser();
            } catch {
              // Optionally handle refresh error
            }
          }
        }

        if (event === "SIGNED_OUT") {
          await api.post("/auth/logout");
          setAuthState(defaultState);
        }
      }
    );

    return () => {
      listener?.subscription.unsubscribe();
    };
  }, [fetchUser]);

  return (
    <AuthContext.Provider
      value={{
        ...authState,
        loading,
        fetchUser,
        logout,
        resolveRedirect,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export { AuthContext };
