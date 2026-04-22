import api from './api';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role?: string;
  gym_name?: string;
  gym_location?: string;
  gym_id?: string;
}

export interface User {
  id: number | string;
  name: string;
  email: string;
  role: 'master_admin' | 'gym_admin' | 'trainer' | 'member';
  gym_id?: number | string;
  gym_name?: string | null;
  onboarding_completed?: boolean;
  phone?: string | null;
  title?: string | null;
  bio?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  timezone?: string | null;
  language?: string | null;
  profile_image_url?: string | null;
  preferences?: {
    theme?: 'light' | 'dark' | 'system';
    notifications_enabled?: boolean;
    email_digest?: boolean;
    product_updates?: boolean;
    security_alerts?: boolean;
    timezone?: string | null;
    language?: string | null;
    platform_name?: string | null;
    support_email?: string | null;
    support_phone?: string | null;
    company_address?: string | null;
  };
}

export const authService = {
  login: (data: LoginPayload) => api.post('/login', data),
  checkEmail: (email: string) => api.get<{ available: boolean }>('/check-email', { params: { email: email.trim().toLowerCase() } }),
  register: (data: RegisterPayload) => api.post('/register', data),
  getProfile: () => api.get<User>('/profile'),
  completeOnboarding: (data: { role: string; gym_name?: string; gym_location?: string }) =>
    api.patch<{ user: User }>('/auth/onboarding', data),
};

export const profileService = {
  updateProfile: (data: {
    name: string;
    phone?: string | null;
    title?: string | null;
    bio?: string | null;
    address?: string | null;
    city?: string | null;
    state?: string | null;
    country?: string | null;
    timezone?: string | null;
    language?: string | null;
  }) => api.patch<User>('/profile', data),
  updatePreferences: (data: {
    theme?: 'light' | 'dark' | 'system';
    notifications_enabled?: boolean;
    email_digest?: boolean;
    product_updates?: boolean;
    security_alerts?: boolean;
    timezone?: string | null;
    language?: string | null;
  }) => api.patch<User>('/profile/preferences', data),
  uploadAvatar: (data: { data_url: string }) => api.post<{ profile_image_url: string }>('/profile/avatar', data),
  changePassword: (data: { current_password: string; new_password: string }) =>
    api.post<{ detail: string }>('/profile/change-password', data),
};

export const authExtraService = {
  verifyEmail: (data: { email: string; code: string }) => api.post('/verify-email', data),
  resendVerification: (data: { email: string }) => api.post<{ detail: string; retry_after_seconds?: number }>('/resend-verification', data),
  forgotPassword: (data: { email: string }) => api.post('/forgot-password', data),
  resetPassword: (data: { email: string; code: string; new_password: string }) =>
    api.post('/reset-password', data),
};

export interface Gym {
  id: string;
  name: string;
  address?: string | null;
  plan?: string;
  status?: string;
  subscription_expiry?: string | null;
  is_verified?: boolean;
  verified_at?: string | null;
  created_at?: string;
  member_count?: number;
}

export const gymService = {
  create: (data: { name: string; address?: string; plan?: string; status?: string; subscription_expiry?: string }) =>
    api.post<Gym>('/gym/create', data),
  list: () => api.get<Gym[]>('/gym/list'),
  listPublic: () => api.get<{ id: string; name: string }[]>('/gym/list-public'),
  update: (id: string, data: Partial<{ name: string; address: string; plan: string; status: string; subscription_expiry: string; is_verified: boolean }>) =>
    api.put<Gym>(`/gym/${id}`, data),
  delete: (id: string) => api.delete(`/gym/${id}`),
  getDashboard: () => api.get<{ total_members: number; total_gyms: number; total_payments: number; active_memberships: number }>('/gym/dashboard'),
};

export interface PlatformUser {
  id: string;
  name: string;
  email: string;
  role: string;
  gym_id?: string | null;
  gym_name?: string | null;
  is_active?: boolean;
  onboarding_completed?: boolean;
  created_at?: string;
  updated_at?: string;
}

export const userService = {
  list: (params?: { role?: string; gym_id?: string }) =>
    api.get<PlatformUser[]>('/users/list', { params }),
  update: (id: string, data: Partial<{ role: string; gym_id: string | null; is_active: boolean }>) =>
    api.put<PlatformUser>(`/users/${id}`, data),
  delete: (id: string) => api.delete(`/users/${id}`),
};

export const memberService = {
  add: (data: { name: string; email?: string; phone?: string }) => api.post('/members/add', data),
  list: () => api.get('/members/list'),
  update: (id: number | string, data: Partial<{ name: string; email: string; phone: string; status: string }>) => api.put(`/members/update/${id}`, data),
  delete: (id: number | string) => api.delete(`/members/delete/${id}`),
};

export const membershipService = {
  create: (data: any) => api.post('/membership/create', data),
  list: () => api.get('/membership/list'),
};

export const paymentService = {
  add: (data: any) => api.post('/payment/add', data),
  history: () => api.get('/payment/history'),
};

export const aiService = {
  generatePlan: (data: { member_id: string; goal?: string; preferences?: string }) => api.post('/ai/generate-plan', data),
  getMemberPlan: (id: number | string) => api.get(`/ai/member-plan/${id}`),
};

export const inquiryService = {
  add: (data: any) => api.post('/inquiry/add', data),
  list: () => api.get('/inquiry/list'),
};

export interface PricingPlan {
  id: string;
  name: string;
  price_display: string;
  period_label: string;
  annual_display: string | null;
  annual_display_alt?: string | null;
  description: string;
  features: string[];
  cta_label?: string | null;
  is_featured?: boolean;
  sort_order?: number;
  /** Amount in paise (₹1 = 100 paise) for Razorpay. Omit for "Talk to sales" plans. */
  amount_paise?: number | null;
}

export const pricingService = {
  getPublic: () => api.get<PricingPlan[]>('/plans/public'),
  list: () => api.get<PricingPlan[]>('/plans'),
  create: (data: Omit<PricingPlan, 'id'> & { name: string; price_display: string; description: string; features: string[] }) =>
    api.post<PricingPlan>('/plans', data),
  update: (id: string, data: Partial<Omit<PricingPlan, 'id'>>) => api.put<PricingPlan>(`/plans/${id}`, data),
  delete: (id: string) => api.delete(`/plans/${id}`),
};

export interface RazorpayOrderResponse {
  order_id: string;
  amount: number;
  currency: string;
  key_id: string;
}

export const razorpayService = {
  createOrder: (data: { plan_id?: string; amount_paise?: number; currency?: string }) =>
    api.post<RazorpayOrderResponse>('/razorpay/create-order', data),
  verify: (data: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string; plan_id?: string }) =>
    api.post<{ detail: string; order_id: string; payment_id: string; amount: number; plan_id: string | null }>('/razorpay/verify', data),
};

export interface Testimonial {
  id: string;
  name: string;
  role?: string | null;
  text: string;
  rating?: number;
  image?: string | null;
  sort_order?: number;
  created_at?: string;
  updated_at?: string;
}

export const testimonialService = {
  getPublic: () => api.get<Testimonial[]>('/testimonials/public'),
  list: () => api.get<Testimonial[]>('/testimonials'),
  create: (data: { name: string; role?: string; text: string; rating?: number; image?: string; sort_order?: number }) =>
    api.post<Testimonial>('/testimonials', data),
  update: (id: string, data: Partial<{ name: string; role: string; text: string; rating: number; image: string; sort_order: number }>) =>
    api.put<Testimonial>(`/testimonials/${id}`, data),
  delete: (id: string) => api.delete(`/testimonials/${id}`),
};

export interface Ticket {
  id: string;
  subject: string;
  category: string;
  message: string;
  email: string;
  name?: string | null;
  phone?: string | null;
  user_id?: string | null;
  status: string;
  admin_notes?: string | null;
  solved_at?: string | null;
  created_at: string;
  updated_at: string;
}

export const ticketService = {
  create: (data: {
    subject: string;
    category?: string;
    message: string;
    email: string;
    name?: string;
    phone?: string;
    company?: string;
    gym_name?: string;
    priority?: 'low' | 'medium' | 'high' | 'urgent';
    preferred_contact?: 'email' | 'phone' | 'whatsapp';
    page_url?: string;
  }) =>
    api.post<Ticket>('/tickets', data),
  contact: (data: { name: string; email: string; phone?: string; company?: string; subject: string; category?: string; message: string }) =>
    api.post<{ detail: string }>('/tickets/contact', data),
  list: () => api.get<Ticket[]>('/tickets'),
  get: (id: string) => api.get<Ticket>(`/tickets/${id}`),
  update: (id: string, data: { status?: string; admin_notes?: string }) =>
    api.patch<Ticket>(`/tickets/${id}`, data),
};

export interface HomeOverviewStats {
  gyms_onboarded: number;
  active_members: number;
  ai_plans_generated: number;
  uptime_seconds: number;
  uptime_display: string;
}

export interface HomeCoverage {
  cities_count: number;
  cities: string[];
}

export interface HomeVerifiedGym {
  id: string;
  name: string;
  address?: string | null;
  city?: string | null;
  member_count: number;
  is_verified: boolean;
  verified_at?: string | null;
}

export interface HomeOverviewResponse {
  stats: HomeOverviewStats;
  coverage: HomeCoverage;
  verified_gyms: HomeVerifiedGym[];
}

export const homeService = {
  getPublicOverview: () => api.get<HomeOverviewResponse>('/gym/public-overview'),
};
