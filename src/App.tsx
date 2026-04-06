import { Routes, Route } from 'react-router-dom';

// ─── Layouts ───
import RootLayout from './layouts/RootLayout';
import UserLayout from './layouts/UserLayout';
import BareLayout from './layouts/BareLayout';

// ─── Context ───
import { LockedDealProvider } from './context/locked-deal.context';

// ─── User Pages (with Navbar + Footer) ───
import HomePage from './pages/User/Home/HomePage';
import ExplorePage from './pages/User/Explore/ExplorePage';
import MyDealsPage from './pages/User/MyDeals/MyDeals';
import BookingsPage from './pages/User/Bookings/BookingsPage';
import DealDetailPage from './pages/User/DealDetails/DealDetailPage';
import ProfilePage from './pages/User/Profile';
import DealRequestsPage from './pages/User/DealRequests';
import TermsPage from './pages/User/Terms/TermsPage';

// ─── Auth Pages (no Navbar/Footer) ───
import LoginPage from './pages/User/Login/LoginPage';
import RegisterPage from './pages/User/Register/RegisterPage';
import MerchantRegisterPage from './pages/Merchant/Register';
import AuthCallback from './pages/AuthCallback';

// ─── Onboarding Pages (no Navbar/Footer) ───
import UserOnboardingPage from './pages/User/Onboarding/UserOnboardingPage';
import MerchantOnboardingPage from './pages/Merchant/Onboarding';

// ─── Bare Pages (no Navbar/Footer) ───
import DealLockedSuccessPage from './pages/User/DealLockedSuccess/DealLockedSuccessPage';
import ConfirmBookingPage from './pages/User/ConfirmBooking/ConfirmBookingPage';
import BookingAddOnsPage from './pages/User/BookingAddOns/BookingAddOnsPage';

// ─── Merchant Pages (no Navbar/Footer — has its own sidebar) ───
import MerchantDashboardWrapper from './pages/Merchant/MerchantDashboardWrapper';
import AdminLayout from './features/admin/components/AdminLayout';
import AdminDashboardPage from './features/admin/pages/AdminDashboardPage';
import AdminMerchantsPage from './features/admin/pages/AdminMerchantsPage';
import AdminMerchantDetailsPage from './features/admin/pages/AdminMerchantDetailsPage';
import AdminUsersPage from './features/admin/pages/AdminUsersPage';
import AdminUserDetailsPage from './features/admin/pages/AdminUserDetailsPage';
import AdminDealRequestsPage from './features/admin/pages/AdminDealRequestsPage';
import AdminModerationPage from './features/admin/pages/AdminModerationPage';

import './App.css';
import { CommunityFeedPage } from './pages/User/Community';
import {
  AdminRouteGuard,
  MerchantRouteGuard,
  NonAdminAuthSetupGuard,
  NonAdminRouteGuard,
  UserRouteGuard,
} from './routes/RoleGuards';

function App() {
  return (
    <LockedDealProvider>
      <Routes>
        <Route element={<RootLayout />}>

          <Route element={<NonAdminRouteGuard />}>
            {/* ─── User Layout: Pages WITH Navbar + Footer ─── */}
            <Route element={<UserRouteGuard />}>
              <Route element={<UserLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/explore" element={<ExplorePage />} />
                <Route path="/community" element={<CommunityFeedPage />} />
                <Route path="/deal-requests" element={<DealRequestsPage />} />
                <Route path="/my-deals" element={<MyDealsPage />} />
                <Route path="/bookings" element={<BookingsPage />} />
                <Route path="/deals/:id" element={<DealDetailPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/terms" element={<TermsPage />} />
              </Route>
            </Route>

            {/* ─── Auth Pages: Login & Registration ─── */}
            <Route element={<BareLayout />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/auth/callback" element={<AuthCallback />} />
            </Route>

            {/* ─── Register + Onboarding (non-admin only) ─── */}
            <Route element={<NonAdminAuthSetupGuard />}>
              <Route element={<BareLayout />}>
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/register/merchant" element={<MerchantRegisterPage />} />
                <Route path="/onboarding/user" element={<UserOnboardingPage />} />
                <Route path="/onboarding/merchant" element={<MerchantOnboardingPage />} />
              </Route>
            </Route>

            {/* ─── Bare Pages: Booking flows ─── */}
            <Route element={<BareLayout />}>
              <Route path="/deal-locked-success" element={<DealLockedSuccessPage />} />
              <Route path="/booking-add-ons" element={<BookingAddOnsPage />} />
              <Route path="/confirm-booking" element={<ConfirmBookingPage />} />
            </Route>

            {/* ─── Merchant Layout: Dashboard with sidebar ─── */}
            <Route element={<MerchantRouteGuard />}>
              <Route element={<BareLayout />}>
                <Route path="/merchant-dashboard" element={<MerchantDashboardWrapper />} />
                <Route path="/merchant-dashboard/:page" element={<MerchantDashboardWrapper />} />
                <Route path="/merchant-dashboard/deals/create" element={<MerchantDashboardWrapper />} />
                <Route path="/merchant-dashboard/deals/:id/manage/:tab?" element={<MerchantDashboardWrapper />} />
                <Route path="/merchant-dashboard/deals/:id/edit" element={<MerchantDashboardWrapper />} />
              </Route>
            </Route>
          </Route>

          {/* ─── Admin Layout: System owner panel ─── */}
          <Route element={<AdminRouteGuard />}>
            <Route element={<AdminLayout />}>
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/admin/merchants" element={<AdminMerchantsPage />} />
              <Route path="/admin/merchants/:id" element={<AdminMerchantDetailsPage />} />
              <Route path="/admin/users" element={<AdminUsersPage />} />
              <Route path="/admin/users/:id" element={<AdminUserDetailsPage />} />
              <Route path="/admin/deal-requests" element={<AdminDealRequestsPage />} />
              <Route path="/admin/moderation" element={<AdminModerationPage />} />
            </Route>
          </Route>

        </Route>
      </Routes>
    </LockedDealProvider>
  );
}

export default App;
