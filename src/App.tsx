import { useState, useCallback } from 'react';
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import PageLoader from "@/components/PageLoader";

import Home from "./pages/Home";
import About from "./pages/About";
import Pricing from "./pages/Pricing";
import Contact from "./pages/Contact";
import Blog from "./pages/Blog";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import NotFound from "./pages/NotFound";

import DashboardOverview from "./pages/dashboard/Overview";
import Members from "./pages/dashboard/Members";
import Memberships from "./pages/dashboard/Memberships";
import Payments from "./pages/dashboard/Payments";
import Inquiries from "./pages/dashboard/Inquiries";
import AIPlans from "./pages/dashboard/AIPlans";
import Gyms from "./pages/dashboard/Gyms";
import SettingsPage from "./pages/dashboard/Settings";
import Trainers from "./pages/dashboard/Trainers";
import Subscriptions from "./pages/dashboard/Subscriptions";
import WorkoutPlans from "./pages/dashboard/WorkoutPlans";
import MealPlans from "./pages/dashboard/MealPlans";
import MealScanner from "./pages/dashboard/MealScanner";
import FitnessTracker from "./pages/dashboard/FitnessTracker";
import HealthCare from "./pages/dashboard/HealthCare";
import MyTrainer from "./pages/dashboard/MyTrainer";

const queryClient = new QueryClient();

const App = () => {
  const [loading, setLoading] = useState(true);
  const handleLoaded = useCallback(() => setLoading(false), []);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner position="top-right" richColors closeButton />
          {loading && <PageLoader onComplete={handleLoaded} />}
          <BrowserRouter>
            <Routes>
              {/* Public pages */}
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/pricing" element={<Pricing />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/privacy" element={<PrivacyPolicy />} />
              <Route path="/terms" element={<TermsOfService />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />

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
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default App;
