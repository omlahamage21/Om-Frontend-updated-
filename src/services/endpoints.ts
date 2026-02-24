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
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'master_admin' | 'gym_admin' | 'trainer' | 'member';
  gym_id?: number;
}

export const authService = {
  login: (data: LoginPayload) => api.post('/login', data),
  register: (data: RegisterPayload) => api.post('/register', data),
  getProfile: () => api.get('/profile'),
};

export const gymService = {
  create: (data: any) => api.post('/gym/create', data),
  getDashboard: () => api.get('/gym/dashboard'),
};

export const memberService = {
  add: (data: any) => api.post('/members/add', data),
  list: () => api.get('/members/list'),
  update: (id: number, data: any) => api.put(`/members/update/${id}`, data),
  delete: (id: number) => api.delete(`/members/delete/${id}`),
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
  generatePlan: (data: any) => api.post('/ai/generate-plan', data),
  getMemberPlan: (id: number) => api.get(`/ai/member-plan/${id}`),
};

export const inquiryService = {
  add: (data: any) => api.post('/inquiry/add', data),
  list: () => api.get('/inquiry/list'),
};
