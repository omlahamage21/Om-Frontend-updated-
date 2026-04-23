import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import ScrollToTop from "@/components/ScrollToTop";
import SupportFloatingButton from "@/components/SupportFloatingButton";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import ProtectedRoute from "@/components/ProtectedRoute";
import { AuthProvider } from "@/contexts/AuthContext";
import { Toaster } from "@/components/ui/toaster";
import PageLoader from "@/components/PageLoader";
import { LoaderProvider } from "@/contexts/LoaderContext";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { useState, useCallback } from 'react';

import FitnessTracker from "./pages/dashboard/FitnessTracker";
import Subscriptions from "./pages/dashboard/Subscriptions";
import DashboardOverview from "./pages/dashboard/Overview";
import WorkoutPlans from "./pages/dashboard/WorkoutPlans";
import Memberships from "./pages/dashboard/Memberships";
import MealScanner from "./pages/dashboard/MealScanner";
import SettingsPage from "./pages/dashboard/Settings";
import HealthCare from "./pages/dashboard/HealthCare";
import TermsOfService from "./pages/TermsOfService";
import MyTrainer from "./pages/dashboard/MyTrainer";
import MealPlans from "./pages/dashboard/MealPlans";
import Inquiries from "./pages/dashboard/Inquiries";
import ForgotPassword from "./pages/ForgotPassword";
import Trainers from "./pages/dashboard/Trainers";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import Payments from "./pages/dashboard/Payments";
import Members from "./pages/dashboard/Members";
import AIPlans from "./pages/dashboard/AIPlans";
import Gyms from "./pages/dashboard/Gyms";
import PlatformUsers from "./pages/dashboard/PlatformUsers";
import Reports from "./pages/dashboard/Reports";
import Register from "./pages/Register";
import NotFound from "./pages/NotFound";
import Pricing from "./pages/Pricing";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import About from "./pages/About";
import Home from "./pages/Home";
import Blog from "./pages/Blog";
import MultiLocationGym from "./pages/MultiLocationGym";
import Enterprise from "./pages/Enterprise";
import Security from "./pages/Security";
import VerifyEmail from "./pages/VerifyEmail";
import ResetPassword from "./pages/ResetPassword";
import Onboarding from "./pages/Onboarding";
import AuthCallback from "./pages/AuthCallback";
import SupportTickets from "./pages/dashboard/SupportTickets";
import Profile from "./pages/dashboard/Profile";
import PlansManage from "./pages/dashboard/PlansManage";
import AuditLog from "./pages/dashboard/AuditLog";
import Notifications from "./pages/dashboard/Notifications";
import Testimonials from "./pages/dashboard/Testimonials";
import ServiceDetail from "./pages/ServiceDetail";
import WebsiteManagement from "./pages/dashboard/WebsiteManagement";


const queryClient = new QueryClient();

const App = () => {
  const [loading, setLoading] = useState(true);
  const handleLoaded = useCallback(() => setLoading(false), []);

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner position="top-right" richColors closeButton />
            {loading && <PageLoader onComplete={handleLoaded} />}
            <LoaderProvider loaderComplete={!loading}>
            <BrowserRouter>
            <ScrollToTop />
            <SupportFloatingButton />
            <Routes>
              {/* Public pages */}
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/pricing" element={<Pricing />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/service/:id" element={<ServiceDetail />} />
              <Route path="/multi-location" element={<MultiLocationGym />} />
              <Route path="/enterprise" element={<Enterprise />} />
              <Route path="/security" element={<Security />} />
              <Route path="/privacy" element={<PrivacyPolicy />} />
              <Route path="/terms" element={<TermsOfService />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/verify-email" element={<VerifyEmail />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/onboarding" element={<ProtectedRoute requireOnboardingCompleted={false}><Onboarding /></ProtectedRoute>} />
              <Route path="/auth/callback" element={<AuthCallback />} />

              {/* Protected dashboard */}
              <Route path="/dashboard" element={<ProtectedRoute><DashboardOverview /></ProtectedRoute>} />
              <Route path="/dashboard/members" element={<ProtectedRoute allowedRoles={['master_admin', 'gym_admin', 'trainer']}><Members /></ProtectedRoute>} />
              <Route path="/dashboard/trainers" element={<ProtectedRoute allowedRoles={['gym_admin']}><Trainers /></ProtectedRoute>} />
              <Route path="/dashboard/memberships" element={<ProtectedRoute allowedRoles={['gym_admin']}><Memberships /></ProtectedRoute>} />
              <Route path="/dashboard/payments" element={<ProtectedRoute allowedRoles={['gym_admin']}><Payments /></ProtectedRoute>} />
              <Route path="/dashboard/inquiries" element={<ProtectedRoute allowedRoles={['gym_admin']}><Inquiries /></ProtectedRoute>} />
              <Route path="/dashboard/ai-plans" element={<ProtectedRoute allowedRoles={['gym_admin', 'trainer', 'member']}><AIPlans /></ProtectedRoute>} />
              <Route path="/dashboard/gyms" element={<ProtectedRoute allowedRoles={['master_admin']}><Gyms /></ProtectedRoute>} />
              <Route path="/dashboard/subscriptions" element={<ProtectedRoute allowedRoles={['master_admin']}><Subscriptions /></ProtectedRoute>} />
              <Route path="/dashboard/users" element={<ProtectedRoute allowedRoles={['master_admin']}><PlatformUsers /></ProtectedRoute>} />
              <Route path="/dashboard/reports" element={<ProtectedRoute allowedRoles={['master_admin']}><Reports /></ProtectedRoute>} />
              <Route path="/dashboard/plans" element={<ProtectedRoute allowedRoles={['master_admin']}><PlansManage /></ProtectedRoute>} />
              <Route path="/dashboard/support-tickets" element={<ProtectedRoute allowedRoles={['master_admin']}><SupportTickets /></ProtectedRoute>} />
              <Route path="/dashboard/audit-log" element={<ProtectedRoute allowedRoles={['master_admin']}><AuditLog /></ProtectedRoute>} />
              <Route path="/dashboard/notifications" element={<ProtectedRoute allowedRoles={['master_admin']}><Notifications /></ProtectedRoute>} />
              <Route path="/dashboard/testimonials" element={<ProtectedRoute allowedRoles={['master_admin']}><Testimonials /></ProtectedRoute>} />
              <Route path="/dashboard/website" element={<ProtectedRoute allowedRoles={['master_admin']}><WebsiteManagement /></ProtectedRoute>} />
              <Route path="/dashboard/website/:section" element={<ProtectedRoute allowedRoles={['master_admin']}><WebsiteManagement /></ProtectedRoute>} />
              <Route path="/dashboard/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
              <Route path="/dashboard/settings" element={<ProtectedRoute allowedRoles={['master_admin', 'gym_admin']}><SettingsPage /></ProtectedRoute>} />

              {/* Member-specific */}
              <Route path="/dashboard/workouts" element={<ProtectedRoute allowedRoles={['member']}><WorkoutPlans /></ProtectedRoute>} />
              <Route path="/dashboard/meals" element={<ProtectedRoute allowedRoles={['member']}><MealPlans /></ProtectedRoute>} />
              <Route path="/dashboard/fitness" element={<ProtectedRoute allowedRoles={['member']}><FitnessTracker /></ProtectedRoute>} />
              <Route path="/dashboard/health" element={<ProtectedRoute allowedRoles={['member']}><HealthCare /></ProtectedRoute>} />
              <Route path="/dashboard/meal-scanner" element={<ProtectedRoute allowedRoles={['member']}><MealScanner /></ProtectedRoute>} />
              <Route path="/dashboard/my-trainer" element={<ProtectedRoute allowedRoles={['member']}><MyTrainer /></ProtectedRoute>} />

              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
          </LoaderProvider>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
    </ErrorBoundary>
  );
};

export default App;
