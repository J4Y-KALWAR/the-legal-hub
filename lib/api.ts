import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    return Promise.reject(err);
  }
);

export const authApi = {
  register:       (data: any) => api.post('/auth/register', data),
  login:          (data: any) => api.post('/auth/login', data),
  sendOtp:        (phone: string) => api.post('/auth/send-otp', { phone }),
  verifyOtp:      (data: any) => api.post('/auth/verify-otp', data),
  me:             () => api.get('/auth/me'),
  changePassword: (data: any) => api.put('/auth/change-password', data),
};

export const lawyerApi = {
  search:         (params?: any) => api.get('/lawyers', { params }),
  getById:        (id: string) => api.get(`/lawyers/${id}`),
  availability:   (id: string, date: string) => api.get(`/lawyers/${id}/availability`, { params: { date } }),
  updateProfile:  (data: any) => api.put('/lawyers/profile', data),
  updateSchedule: (schedule: any) => api.put('/lawyers/schedule', { schedule }),
  blockDate:      (data: any) => api.post('/lawyers/block-date', data),
  unblockDate:    (index: number) => api.delete(`/lawyers/block-date/${index}`),
  earnings:       () => api.get('/lawyers/earnings/summary'),
  analyticsMini:  () => api.get('/lawyers/analytics/mini-widget'),
  getCalendar:    () => api.get('/lawyers/calendar/my'),
};

export const bookingApi = {
  create:          (data: any) => api.post('/bookings', data),
  list:            (params?: any) => api.get('/bookings', { params }),
  getById:         (id: string) => api.get(`/bookings/${id}`),
  accept:          (id: string) => api.put(`/bookings/${id}/accept`),
  decline:         (id: string, reason: string) => api.put(`/bookings/${id}/decline`, { reason }),
  complete:        (id: string) => api.put(`/bookings/${id}/complete`),
  cancel:          (id: string, reason?: string) => api.put(`/bookings/${id}/cancel`, { reason }),
  conflictCheck:   (id: string, opposingParties: string[]) => api.post(`/bookings/${id}/conflict-check`, { opposingParties }),
  addNote:         (id: string, content: string) => api.post(`/bookings/${id}/notes`, { content }),
  submitReview:    (id: string, data: any) => api.post(`/bookings/${id}/review`, data),
  updateMilestone: (id: string, stage: string, note?: string) => api.put(`/bookings/${id}/milestone`, { stage, note }),
  logTime:         (id: string, data: any) => api.post(`/bookings/${id}/time-log`, data),
  getTimeLogs:     (id: string) => api.get(`/bookings/${id}/time-logs`),
};

export const paymentApi = {
  esewaInitiate: (bookingId: string) => api.post('/payments/esewa/initiate', { bookingId }),
  esewaVerify:   (data: string, bookingId?: string) => api.post('/payments/esewa/verify', { data, bookingId }),
  requestPayout: (data: any) => api.post('/payments/payout', data),
};

export const adminApi = {
  dashboard:          () => api.get('/admin/dashboard'),
  reports:            (params?: any) => api.get('/admin/reports', { params }),
  kycQueue:           (status?: string) => api.get('/admin/kyc', { params: { status } }),
  approveKyc:         (id: string) => api.put(`/admin/kyc/${id}/approve`),
  rejectKyc:          (id: string, notes: string) => api.put(`/admin/kyc/${id}/reject`, { notes }),
  requestKycInfo:     (id: string, notes: string) => api.put(`/admin/kyc/${id}/request-info`, { notes }),
  escrow:             (params?: any) => api.get('/admin/escrow', { params }),
  refundEscrow:       (id: string, reason: string) => api.post(`/admin/escrow/${id}/refund`, { reason }),
  disputes:           (status?: string) => api.get('/admin/disputes', { params: { status } }),
  resolveDispute:     (id: string, data: any) => api.put(`/admin/disputes/${id}/resolve`, data),
  payouts:            (status?: string) => api.get('/admin/payouts', { params: { status } }),
  processPayout:      (id: string) => api.put(`/admin/payouts/${id}/process`),
  users:              (params?: any) => api.get('/admin/users', { params }),
  auditLogs:          (params?: any) => api.get('/admin/audit-logs', { params }),
  commissionSettings: () => api.get('/admin/commission-settings'),
  updateCommission:   (percentage: number) => api.put('/admin/commission-settings', { percentage }),
  announcements:      () => api.get('/admin/announcements'),
  createAnnouncement: (data: any) => api.post('/admin/announcements', data),
  deleteAnnouncement: (id: string) => api.delete(`/admin/announcements/${id}`),
};

export const emergencyApi = {
  broadcast:  (data: any) => api.post('/emergency/broadcast', data),
  myRequests: () => api.get('/emergency/my'),
  feed:       (params?: any) => api.get('/emergency/feed', { params }),
  respond:    (id: string) => api.put(`/emergency/${id}/respond`),
  resolve:    (id: string, notes?: string) => api.put(`/emergency/${id}/resolve`, { resolutionNotes: notes }),
};

export const announcementApi = {
  getActive: (role?: string) => api.get('/announcements/active', { params: { role } }),
};

export const fileApi = {
  upload: (bookingId: string, file: File, description?: string) => {
    const form = new FormData();
    form.append('file', file);
    form.append('bookingId', bookingId);
    if (description) form.append('description', description);
    return api.post('/files/upload', form, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
  list: (bookingId: string) => api.get(`/files/${bookingId}`),
  delete: (fileId: string) => api.delete(`/files/${fileId}`),
  myKyc: () => api.get('/files/kyc/my'),
  uploadKyc: (files: { barId?: File; nationalId?: File; license?: File }) => {
    const form = new FormData();
    if (files.barId) form.append('barIdDoc', files.barId);
    if (files.nationalId) form.append('nationalId', files.nationalId);
    if (files.license) form.append('licenseDoc', files.license);
    return api.post('/files/kyc', form, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
};

export const messageApi = {
  list: (bookingId: string) => api.get(`/messages/${bookingId}`),
  send: (bookingId: string, content: string, type = 'text') => api.post(`/messages/${bookingId}`, { content, type }),
};

export default api;
