import {
  BrowserRouter as Router,
  Navigate,
  Routes,
  Route,
  Outlet,
  useLocation,
} from "react-router-dom";
import { useLayoutEffect } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../layout/Sidebar";
import { AuthenticatedLayoutProvider } from "../layout/AuthenticatedLayoutContext";

import Home from "../pages/Home";
import Login from "../pages/Login";
import SignUp from "../pages/SignUp";
import About from "../pages/About";
import Contact from "../pages/Contact";
import Services from "../pages/Services";
import GuestPostJob from "../pages/GuestPostJob";
import AdminTransactions from "../pages/Admin/AdminTransactions";
import AdminDashboard from "../pages/Admin/AdminDashboard";
import AdminNotification from "../pages/Admin/Notification";
import AdminSettings from "../pages/Admin/Settings";
import ClientDashboard from "../pages/Client/ClientDashboard";
import ClientNotification from "../pages/Client/Notification";
import ClientMessages from "../pages/Client/Messages";
import ClientTransactions from "../pages/Client/Transactions";
import Profile from "../pages/Profile";
import FindServices from "../pages/ServiceDiscovery/FindServices";
import ProviderDashboard from "../pages/ServiceProvider/ProviderDashboard";
import ProviderNotification from "../pages/ServiceProvider/Notification";
import Availability from "../pages/ServiceProvider/Availability";
import MyBookings from "../pages/Client/bookings/MyBookings";
import CreateBooking from "../pages/Client/bookings/CreateBooking";
import MyJobs from "../pages/ServiceProvider/Jobs/MyJobs";
import NewJobRequestDetails from "../pages/ServiceProvider/Jobs/NewJobRequestDetails";
import AcceptedJobDetails from "../pages/ServiceProvider/Jobs/AcceptedJobDetails";
import InProgressJobDetails from "../pages/ServiceProvider/Jobs/InProgressJobDetails";
import CompletedJobDetails from "../pages/ServiceProvider/Jobs/CompletedJobDetails";
import PaidJobDetails from "../pages/ServiceProvider/Jobs/PaidJobDetails";
import ClientProfile from "../pages/Client/Profile";
import RoleSelection from "../pages/RoleSelection"; // new file we made
import SignUpForm from "../components/SignUpForm"; // existing file
import ReportAndAnalytics from "../pages/Admin/ReportsAndAnalytics";
import BookingsAndPayments from "../pages/Admin/BookingsAndPayments";
import BookingsAndPaymentsDetails from "../pages/Admin/BookingsAndPaymentDetails";
import Users from "../pages/Admin/Users";
import AdminUserDetails from "../pages/Admin/AdminUserDetails";
import Reviews from "../pages/ServiceProvider/Reviews";
import CancelledJobDetails from "../pages/ServiceProvider/Jobs/CancelledJobDetails";
import UpcomingBookingDetails from "../pages/Client/bookings/UpComingBookingDetails";
import CancelledBookingDetails from "../pages/Client/bookings/CancelledBookingDetails";
import CompletedBookingDetails from "../pages/Client/bookings/CompletedBookingDetails";
import InProgressBookingDetails from "../pages/Client/bookings/InProgressBookingDetails";
import RescheduleProposedDetails from "../pages/Client/bookings/RescheduleProposedDetails";
import RescheduleRequestedDetails from "../pages/Client/bookings/RescheduleRequestedDetails";
import RescheduleProposedJobDetails from "../pages/ServiceProvider/Jobs/RescheduleProposedJobDetails";
import RescheduleRequestedJobDetails from "../pages/ServiceProvider/Jobs/RescheduleRequestedJobDetails";
import PaidBookingDetails from "../pages/Client/bookings/PaidBookingDetails";
import ProviderProfilePage from "../pages/ServiceDiscovery/ProviderProfile";
import ServiceProvidersManagement from "../pages/Admin/ServiceProvidersManagement";
import Subscription from "../components/provider/Subscription";
import ClientSubscription from "../pages/Client/Subscription";
import VerifyEmail from "../pages/VerifyEmail";
import EmailVerificationSent from "../pages/EmailVerificationSent";
import ProviderEarnings from "../pages/ServiceProvider/Earnings";
import AIAssistant from "../pages/ServiceProvider/AIAssistant";
import AdminReportsDisputes from "../pages/Admin/AdminReportsDisputes";
import AdminSubscriptions from "../pages/Admin/Subscriptions";
import NotFound from "../pages/NotFound";
import NotAuthorized from "../pages/NotAuthorized";
import Categories from "../pages/Admin/Categories";
import { getSidebarRole, getStoredUserRole } from "../utils/sidebarRole";
import { syncThemeWithRoute } from "../utils/theme";
import ServiceProviders from "../pages/Admin/ServiceProviders";
import ForgotPassword from "../pages/ForgotPassword";
import ResetPassword from "../pages/ResetPassword";
import CreateQuoteRequest from "../pages/Client/quotes/CreateQuoteRequest";
import MyQuoteRequests from "../pages/Client/quotes/MyQuoteRequests";
import QuoteRequestDetail from "../pages/Client/quotes/QuoteRequestDetail";
import ProviderQuotes from "../pages/ServiceProvider/quotes/ProviderQuotes";
import SubmitQuote from "../pages/ServiceProvider/quotes/SubmitQuote";

function RouteThemeSync() {
  const location = useLocation();

  useLayoutEffect(() => {
    syncThemeWithRoute(location.pathname);
  }, [location.pathname]);

  return null;
}

function AuthenticatedLayout() {
  const location = useLocation();
  const token = localStorage.getItem("access_token");
  const userRole = getStoredUserRole();
  const role = getSidebarRole(location.pathname);

  if (!token || !userRole) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return (
    <AuthenticatedLayoutProvider value>
      <Sidebar role={role} shared />
      <Navbar shared />
      <main className="min-h-screen min-w-0 overflow-x-hidden pt-24">
        <div className="-mt-20">
          <Outlet />
        </div>
      </main>
    </AuthenticatedLayoutProvider>
  );
}

function RoleGuard({ allowedRoles, children }) {
  const location = useLocation();
  const token = localStorage.getItem("access_token");
  const userRole = getStoredUserRole();

  if (!token || !userRole) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (!allowedRoles.includes(userRole)) {
    return <NotAuthorized />;
  }

  return children;
}

const protectedRoute = (role, element) => (
  <RoleGuard allowedRoles={[role]}>{element}</RoleGuard>
);

export default function AppRouter() {
  return (
    <Router>
      <RouteThemeSync />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/signup" element={<RoleSelection />} />
        <Route path="/signup/details" element={<SignUp />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/services" element={<Services />} />
        <Route path="/guest-post-job" element={<GuestPostJob />} />
        <Route
          path="/email-verification-sent"
          element={<EmailVerificationSent />}
        />
        <Route
          path="/providers/:providerId"
          element={protectedRoute("client", <ProviderProfilePage />)}
        />

        {/* Protected/Dashboard Routes */}
        <Route element={<AuthenticatedLayout />}>
          <Route
            path="/admin/categories"
            element={protectedRoute("admin", <Categories />)}
          />

          <Route
            path="/admin"
            element={protectedRoute("admin", <AdminDashboard />)}
          />
          <Route
            path="/admin/settings"
            element={protectedRoute("admin", <AdminSettings />)}
          />
          <Route
            path="/admin/notifications"
            element={protectedRoute("admin", <AdminNotification />)}
          />
          <Route
            path="/admin/bookings-payments"
            element={protectedRoute("admin", <BookingsAndPayments />)}
          />
          <Route
            path="/admin/transactions"
            element={protectedRoute("admin", <AdminTransactions />)}
          />
          <Route
            path="/admin/bookings-payments/:bookingId"
            element={protectedRoute("admin", <BookingsAndPaymentsDetails />)}
          />
          <Route
            path="/admin/payouts/:payoutId"
            element={protectedRoute("admin", <Navigate to="/admin/transactions" replace />)}
          />
          <Route
            path="/admin/users"
            element={protectedRoute("admin", <Users />)}
          />
          <Route
            path="/admin/users/:userId"
            element={protectedRoute("admin", <AdminUserDetails />)}
          />
          <Route
            path="/admin/service-providers"
            element={protectedRoute("admin", <ServiceProvidersManagement />)}
          />
          <Route
            path="/admin/analytics"
            element={protectedRoute("admin", <ReportAndAnalytics />)}
          />
          <Route
            path="/admin/subscriptions"
            element={protectedRoute("admin", <AdminSubscriptions />)}
          />
          <Route
            path="/admin/reports-disputes"
            element={protectedRoute("admin", <AdminReportsDisputes />)}
          />
          {/* Client Routes */}

          <Route
            path="/client"
            element={protectedRoute("client", <ClientDashboard />)}
          />
          <Route
            path="/client/subscription"
            element={protectedRoute("client", <ClientSubscription />)}
          />
          <Route
            path="/client/find-services"
            element={protectedRoute("client", <FindServices />)}
          />
          <Route
            path="/client/messages"
            element={protectedRoute("client", <ClientMessages />)}
          />
          <Route
            path="/client/transactions"
            element={protectedRoute("client", <ClientTransactions />)}
          />
          <Route
            path="/client/notifications"
            element={protectedRoute("client", <ClientNotification />)}
          />
          <Route
            path="/client/profile"
            element={protectedRoute("client", <ClientProfile />)}
          />
          <Route
            path="/client/my-bookings"
            element={protectedRoute("client", <MyBookings />)}
          />
          <Route
            path="/client/bookings/create/:providerId"
            element={protectedRoute("client", <CreateBooking />)}
          />
          <Route
            path="/client/my-bookings/in-progress/:bookingId"
            element={protectedRoute("client", <InProgressBookingDetails />)}
          />
          <Route
            path="/client/my-bookings/completed/:bookingId"
            element={protectedRoute("client", <CompletedBookingDetails />)}
          />
          <Route
            path="/client/my-bookings/cancelled/:bookingId"
            element={protectedRoute("client", <CancelledBookingDetails />)}
          />
          <Route
            path="/client/my-bookings/upcoming/:bookingId"
            element={protectedRoute("client", <UpcomingBookingDetails />)}
          />
          <Route
            path="/client/my-bookings/reschedule-requested/:bookingId"
            element={protectedRoute("client", <RescheduleRequestedDetails />)}
          />
          <Route
            path="/client/my-bookings/reschedule-proposed/:bookingId"
            element={protectedRoute("client", <RescheduleProposedDetails />)}
          />
          <Route
            path="/client/my-bookings/paid/:bookingId"
            element={protectedRoute("client", <PaidBookingDetails />)}
          />
          <Route
            path="/client/quotes/new"
            element={protectedRoute("client", <CreateQuoteRequest />)}
          />
          <Route
            path="/client/quotes"
            element={protectedRoute("client", <MyQuoteRequests />)}
          />
          <Route
            path="/client/quotes/:requestId"
            element={protectedRoute("client", <QuoteRequestDetail />)}
          />

          <Route
            path="/provider"
            element={protectedRoute("provider", <ProviderDashboard />)}
          />
          <Route
            path="/provider/messages"
            element={protectedRoute("provider", <ClientMessages />)}
          />
          <Route
            path="/provider/earnings"
            element={protectedRoute("provider", <ProviderEarnings />)}
          />
          <Route
            path="/provider/profile"
            element={protectedRoute("provider", <Profile />)}
          />
          <Route
            path="/provider/availability"
            element={protectedRoute("provider", <Availability />)}
          />
          <Route
            path="/provider/notifications"
            element={protectedRoute("provider", <ProviderNotification />)}
          />
          <Route
            path="/provider/my-reviews"
            element={protectedRoute("provider", <Reviews />)}
          />
          <Route
            path="/provider/subscription"
            element={protectedRoute("provider", <Subscription />)}
          />
          <Route
            path="/provider/ai-assistant"
            element={protectedRoute("provider", <AIAssistant />)}
          />

          <Route
            path="/provider/subscription"
            element={protectedRoute("provider", <Subscription />)}
          />

          <Route
            path="/profile"
            element={
              <RoleGuard allowedRoles={["admin", "client", "provider"]}>
                <Profile />
              </RoleGuard>
            }
          />

          <Route
            path="/provider/my-jobs"
            element={protectedRoute("provider", <MyJobs />)}
          />
          <Route
            path="/provider/my-jobs/new/:id"
            element={protectedRoute("provider", <NewJobRequestDetails />)}
          />
          <Route
            path="/provider/my-jobs/accepted/:id"
            element={protectedRoute("provider", <AcceptedJobDetails />)}
          />
          <Route
            path="/provider/my-jobs/in-progress/:id"
            element={protectedRoute("provider", <InProgressJobDetails />)}
          />
          <Route
            path="/provider/my-jobs/completed/:id"
            element={protectedRoute("provider", <CompletedJobDetails />)}
          />
          <Route
            path="/provider/my-jobs/paid/:id"
            element={protectedRoute("provider", <PaidJobDetails />)}
          />
          <Route
            path="/provider/my-jobs/cancelled/:id"
            element={protectedRoute("provider", <CancelledJobDetails />)}
          />
          <Route
            path="/provider/my-jobs/reschedule-requested/:id"
            element={protectedRoute(
              "provider",
              <RescheduleRequestedJobDetails />,
            )}
          />
          <Route
            path="/provider/my-jobs/reschedule-proposed/:id"
            element={protectedRoute(
              "provider",
              <RescheduleProposedJobDetails />,
            )}
          />

          <Route
            path="/provider/quotes"
            element={protectedRoute("provider", <ProviderQuotes />)}
          />
          <Route
            path="/provider/quotes/:requestId"
            element={protectedRoute("provider", <SubmitQuote />)}
          />
        </Route>

        {/* Catch all - redirect to home */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}
