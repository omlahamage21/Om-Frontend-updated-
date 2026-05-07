import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Suspense, useState, useCallback, type ReactNode } from "react";
import ScrollToTop from "@/components/ScrollToTop";
import SupportFloatingButton from "@/components/SupportFloatingButton";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import ProtectedRoute from "@/components/ProtectedRoute";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { NotificationsProvider } from "@/contexts/NotificationsContext";
import { Toaster } from "@/components/ui/toaster";
import PageLoader from "@/components/PageLoader";
import RouteFallback from "@/components/RouteFallback";
import { LoaderProvider } from "@/contexts/LoaderContext";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import * as Pages from "@/lazyPages";

/** Remount inbox when account changes so notification state never mixes between users. */
function NotificationsBridge({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const uid = user?.id != null ? String(user.id) : null;
  return (
    <NotificationsProvider key={uid ?? "signed-out"} userId={uid}>
      {children}
    </NotificationsProvider>
  );
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 45_000,
      gcTime: 10 * 60_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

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
            <NotificationsBridge>
              <BrowserRouter>
              <ScrollToTop />
              <SupportFloatingButton />
              <Suspense fallback={<RouteFallback />}>
              <Routes>
              {/* Public pages */}
              <Route path="/" element={<Pages.Home />} />
              <Route path="/about" element={<Pages.About />} />
              <Route path="/pricing" element={<Pages.Pricing />} />
              <Route path="/contact" element={<Pages.Contact />} />
              <Route path="/inquiry" element={<Pages.Inquiry />} />
              <Route path="/blog" element={<Pages.Blog />} />
              <Route path="/service/:id" element={<Pages.ServiceDetail />} />
              <Route path="/multi-location" element={<Pages.MultiLocationGym />} />
              <Route path="/enterprise" element={<Pages.Enterprise />} />
              <Route path="/security" element={<Pages.Security />} />
              <Route path="/privacy" element={<Pages.PrivacyPolicy />} />
              <Route path="/terms" element={<Pages.TermsOfService />} />
              <Route path="/login" element={<Pages.Login />} />
              <Route path="/register" element={<Pages.Register />} />
              <Route path="/forgot-password" element={<Pages.ForgotPassword />} />
              <Route path="/verify-email" element={<Pages.VerifyEmail />} />
              <Route path="/reset-password" element={<Pages.ResetPassword />} />
              <Route path="/onboarding" element={<ProtectedRoute requireOnboardingCompleted={false}><Pages.Onboarding /></ProtectedRoute>} />
              <Route path="/auth/callback" element={<Pages.AuthCallback />} />

              {/* Protected dashboard */}
              <Route path="/dashboard" element={<ProtectedRoute><Pages.DashboardOverview /></ProtectedRoute>} />
              <Route path="/dashboard/members" element={<ProtectedRoute allowedRoles={['master_admin', 'gym_admin', 'trainer']}><Pages.Members /></ProtectedRoute>} />
              <Route path="/dashboard/trainers" element={<ProtectedRoute allowedRoles={['master_admin', 'gym_admin']}><Pages.Trainers /></ProtectedRoute>} />
              <Route path="/dashboard/memberships" element={<ProtectedRoute allowedRoles={['master_admin', 'gym_admin']}><Pages.Memberships /></ProtectedRoute>} />
              <Route path="/dashboard/payments" element={<ProtectedRoute allowedRoles={['master_admin', 'gym_admin']}><Pages.Payments /></ProtectedRoute>} />
              <Route path="/dashboard/invoices" element={<ProtectedRoute allowedRoles={['master_admin']}><Pages.Invoices /></ProtectedRoute>} />
              <Route path="/dashboard/refunds" element={<ProtectedRoute allowedRoles={['master_admin']}><Pages.Refunds /></ProtectedRoute>} />
              <Route path="/dashboard/payouts" element={<ProtectedRoute allowedRoles={['master_admin']}><Pages.Payouts /></ProtectedRoute>} />
              <Route path="/dashboard/tax-gst" element={<ProtectedRoute allowedRoles={['master_admin']}><Pages.TaxGst /></ProtectedRoute>} />
              <Route path="/dashboard/coupons" element={<ProtectedRoute allowedRoles={['master_admin']}><Pages.Coupons /></ProtectedRoute>} />
              <Route path="/dashboard/revenue-reports" element={<ProtectedRoute allowedRoles={['master_admin']}><Pages.RevenueReports /></ProtectedRoute>} />
              <Route path="/dashboard/inquiries" element={<ProtectedRoute allowedRoles={['master_admin', 'gym_admin']}><Pages.Inquiries /></ProtectedRoute>} />
              <Route path="/dashboard/approvals" element={<ProtectedRoute allowedRoles={['gym_admin']}><Pages.Approvals /></ProtectedRoute>} />
              <Route path="/dashboard/ai-plans" element={<ProtectedRoute allowedRoles={['gym_admin', 'trainer', 'member']}><Pages.AIPlans /></ProtectedRoute>} />
              <Route path="/dashboard/plans/week" element={<ProtectedRoute allowedRoles={['gym_admin', 'trainer']}><Pages.WeekPlans /></ProtectedRoute>} />
              <Route path="/dashboard/plans/week-meals" element={<ProtectedRoute allowedRoles={['gym_admin', 'trainer', 'member']}><Pages.WeekMeals /></ProtectedRoute>} />
              <Route path="/dashboard/plans/ai-meals" element={<ProtectedRoute allowedRoles={['gym_admin', 'trainer', 'member']}><Pages.AiMeals /></ProtectedRoute>} />
              <Route path="/dashboard/gyms" element={<ProtectedRoute allowedRoles={['master_admin']}><Pages.Gyms /></ProtectedRoute>} />
              <Route path="/dashboard/verification-requests" element={<ProtectedRoute allowedRoles={['master_admin']}><Pages.VerificationRequests /></ProtectedRoute>} />
              <Route path="/dashboard/subscriptions/gyms" element={<ProtectedRoute allowedRoles={['master_admin']}><Pages.Subscriptions /></ProtectedRoute>} />
              <Route path="/dashboard/subscriptions/plans" element={<ProtectedRoute allowedRoles={['master_admin']}><Pages.PlansManage /></ProtectedRoute>} />
              <Route path="/dashboard/subscriptions" element={<ProtectedRoute allowedRoles={['master_admin']}><Pages.SubscriptionOverview /></ProtectedRoute>} />
              <Route path="/dashboard/billing" element={<ProtectedRoute allowedRoles={['gym_admin']}><Pages.Billing /></ProtectedRoute>} />
              <Route path="/dashboard/billing/current-plan" element={<ProtectedRoute allowedRoles={['gym_admin']}><Pages.BillingCurrentPlan /></ProtectedRoute>} />
              <Route path="/dashboard/billing/upgrade" element={<ProtectedRoute allowedRoles={['gym_admin']}><Pages.BillingUpgradeRenew /></ProtectedRoute>} />
              <Route path="/dashboard/billing/checkout" element={<ProtectedRoute allowedRoles={['gym_admin']}><Pages.SubscriptionCheckout /></ProtectedRoute>} />
              <Route path="/dashboard/users" element={<ProtectedRoute allowedRoles={['master_admin']}><Pages.PlatformUsers /></ProtectedRoute>} />
              <Route path="/dashboard/reports" element={<ProtectedRoute allowedRoles={['master_admin']}><Pages.Reports /></ProtectedRoute>} />
              <Route path="/dashboard/plans" element={<ProtectedRoute allowedRoles={['master_admin']}><Pages.PlansManage /></ProtectedRoute>} />
              <Route path="/dashboard/support-tickets" element={<ProtectedRoute allowedRoles={['master_admin','gym_admin']}><Pages.SupportTickets /></ProtectedRoute>} />
              <Route path="/dashboard/support" element={<ProtectedRoute allowedRoles={['trainer','member']}><Pages.MySupport /></ProtectedRoute>} />
              <Route path="/dashboard/announcements" element={<ProtectedRoute allowedRoles={['gym_admin']}><Pages.GymAnnouncements /></ProtectedRoute>} />
              <Route path="/dashboard/audit-log" element={<ProtectedRoute allowedRoles={['master_admin']}><Pages.AuditLog /></ProtectedRoute>} />
              <Route path="/dashboard/status-incidents" element={<ProtectedRoute allowedRoles={['master_admin']}><Pages.StatusIncidents /></ProtectedRoute>} />
              <Route path="/dashboard/tasks-workflows" element={<ProtectedRoute allowedRoles={['master_admin']}><Pages.TasksWorkflows /></ProtectedRoute>} />
              <Route path="/dashboard/platform-announcements" element={<ProtectedRoute allowedRoles={['master_admin']}><Pages.Announcements /></ProtectedRoute>} />
              <Route path="/dashboard/email-templates" element={<ProtectedRoute allowedRoles={['master_admin']}><Pages.EmailTemplates /></ProtectedRoute>} />
              <Route path="/dashboard/sms-whatsapp" element={<ProtectedRoute allowedRoles={['master_admin']}><Pages.SmsWhatsApp /></ProtectedRoute>} />
              <Route
                path="/dashboard/notifications"
                element={
                  <ProtectedRoute allowedRoles={['master_admin', 'gym_admin', 'trainer', 'member']}>
                    <Pages.Notifications />
                  </ProtectedRoute>
                }
              />
              <Route path="/dashboard/testimonials" element={<ProtectedRoute allowedRoles={['master_admin']}><Pages.Testimonials /></ProtectedRoute>} />
              <Route path="/dashboard/website" element={<ProtectedRoute allowedRoles={['master_admin']}><Navigate to="/dashboard/website/overview" replace /></ProtectedRoute>} />
              <Route path="/dashboard/website/overview" element={<ProtectedRoute allowedRoles={['master_admin']}><Pages.WebsiteOverview /></ProtectedRoute>} />
              <Route path="/dashboard/website/pages" element={<ProtectedRoute allowedRoles={['master_admin']}><Pages.WebsitePagesLayouts /></ProtectedRoute>} />
              <Route path="/dashboard/website/navigation" element={<ProtectedRoute allowedRoles={['master_admin']}><Pages.NavigationMenus /></ProtectedRoute>} />
              <Route path="/dashboard/website/content" element={<ProtectedRoute allowedRoles={['master_admin']}><Pages.WebsiteContent /></ProtectedRoute>} />
              <Route path="/dashboard/website/media" element={<ProtectedRoute allowedRoles={['master_admin']}><Pages.MediaLibrary /></ProtectedRoute>} />
              <Route path="/dashboard/website/seo" element={<ProtectedRoute allowedRoles={['master_admin']}><Pages.SeoMetadata /></ProtectedRoute>} />
              <Route path="/dashboard/website/blog" element={<ProtectedRoute allowedRoles={['master_admin']}><Pages.BlogNews /></ProtectedRoute>} />
              <Route path="/dashboard/website/promotions" element={<ProtectedRoute allowedRoles={['master_admin']}><Pages.PromotionsBanners /></ProtectedRoute>} />
              <Route path="/dashboard/website/forms" element={<ProtectedRoute allowedRoles={['master_admin']}><Pages.FormsLeadCapture /></ProtectedRoute>} />
              <Route path="/dashboard/website/branding" element={<ProtectedRoute allowedRoles={['master_admin']}><Pages.BrandAssets /></ProtectedRoute>} />
              <Route path="/dashboard/website/integrations" element={<ProtectedRoute allowedRoles={['master_admin']}><Pages.Integrations /></ProtectedRoute>} />
              <Route path="/dashboard/website/analytics" element={<ProtectedRoute allowedRoles={['master_admin']}><Pages.TrackingAnalytics /></ProtectedRoute>} />
              <Route path="/dashboard/website/:section" element={<ProtectedRoute allowedRoles={['master_admin']}><Pages.WebsiteManagement /></ProtectedRoute>} />
              <Route path="/dashboard/profile" element={<ProtectedRoute><Pages.Profile /></ProtectedRoute>} />
              <Route path="/dashboard/gym-profile" element={<ProtectedRoute allowedRoles={['gym_admin']}><Pages.GymProfilePage /></ProtectedRoute>} />
              <Route path="/dashboard/preferences" element={<ProtectedRoute><Pages.Preferences /></ProtectedRoute>} />
              <Route path="/dashboard/settings" element={<ProtectedRoute allowedRoles={['master_admin', 'gym_admin']}><Pages.SettingsPage /></ProtectedRoute>} />

              {/* Member-specific */}
              <Route path="/dashboard/workouts" element={<ProtectedRoute allowedRoles={['member']}><Pages.WorkoutPlans /></ProtectedRoute>} />
              <Route path="/dashboard/meals" element={<ProtectedRoute allowedRoles={['member']}><Pages.MealPlans /></ProtectedRoute>} />
              <Route path="/dashboard/fitness" element={<ProtectedRoute allowedRoles={['member']}><Pages.FitnessTracker /></ProtectedRoute>} />
              <Route path="/dashboard/health" element={<ProtectedRoute allowedRoles={['member']}><Pages.HealthCare /></ProtectedRoute>} />
              <Route path="/dashboard/meal-scanner" element={<ProtectedRoute allowedRoles={['member']}><Pages.MealScanner /></ProtectedRoute>} />
              <Route path="/dashboard/my-trainer" element={<ProtectedRoute allowedRoles={['member']}><Pages.MyTrainer /></ProtectedRoute>} />

              <Route path="*" element={<Pages.NotFound />} />
              </Routes>
              </Suspense>
            </BrowserRouter>
            </NotificationsBridge>
          </LoaderProvider>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
    </ErrorBoundary>
  );
};

export default App;
