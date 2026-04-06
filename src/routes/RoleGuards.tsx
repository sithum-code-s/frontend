import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

const LoadingScreen: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center bg-[#fdf6e9]">
    <div className="w-8 h-8 rounded-full border-3 border-[#2dd4af] border-t-transparent animate-spin" />
  </div>
);

// Blocks admins from all non-admin route groups.
export const NonAdminRouteGuard: React.FC = () => {
  const { loading, user, isAdmin } = useAuth();

  if (loading) return <LoadingScreen />;
  if (user && isAdmin) return <Navigate to="/admin" replace />;

  return <Outlet />;
};

// Admin-only route group.
export const AdminRouteGuard: React.FC = () => {
  const { loading, user, isAdmin, isTraveller, isMerchant, hasPreferences, hasMerchantProfile, resolveRedirect } = useAuth();

  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace />;
  if (!isAdmin) {
    return (
      <Navigate
        to={resolveRedirect({ user, isAdmin, isTraveller, isMerchant, hasPreferences, hasMerchantProfile })}
        replace
      />
    );
  }

  return <Outlet />;
};

// Merchant dashboard route group.
export const MerchantRouteGuard: React.FC = () => {
  const { loading, user, isAdmin, isTraveller, isMerchant, hasPreferences, hasMerchantProfile, resolveRedirect } = useAuth();

  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace />;
  if (isAdmin) return <Navigate to="/admin" replace />;
  if (!isMerchant) {
    return (
      <Navigate
        to={resolveRedirect({ user, isAdmin, isTraveller, isMerchant, hasPreferences, hasMerchantProfile })}
        replace
      />
    );
  }

  return <Outlet />;
};

// User-facing pages (traveller pages) are available to travellers and merchants.
// Merchant users can browse user pages, as requested.
export const UserRouteGuard: React.FC = () => {
  const { loading, user, isAdmin, isTraveller, isMerchant, hasPreferences, hasMerchantProfile, resolveRedirect } = useAuth();

  if (loading) return <LoadingScreen />;
  if (user && isAdmin) return <Navigate to="/admin" replace />;

  if (user) {
    const canAccessUserPages = isTraveller || isMerchant;
    if (!canAccessUserPages) {
      return (
        <Navigate
          to={resolveRedirect({ user, isAdmin, isTraveller, isMerchant, hasPreferences, hasMerchantProfile })}
          replace
        />
      );
    }
  }

  return <Outlet />;
};

// Register / onboarding pages should not be accessible by admins.
export const NonAdminAuthSetupGuard: React.FC = () => {
  const { loading, user, isAdmin } = useAuth();

  if (loading) return <LoadingScreen />;
  if (user && isAdmin) return <Navigate to="/admin" replace />;

  return <Outlet />;
};
