import axios from "axios";
import toast from "react-hot-toast";

const apiHost = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

const api = axios.create({
  baseURL: apiHost ? `${apiHost}/api/v1` : "/api/v1",
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

// Request interceptor – attach token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor – handle 401 refresh
let refreshing = false;
let queue = [];

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      if (refreshing) {
        return new Promise((resolve, reject) =>
          queue.push({ resolve, reject, config: original }),
        );
      }
      refreshing = true;
      try {
        const refreshToken = localStorage.getItem("refreshToken");
        if (!refreshToken) throw new Error("No refresh token");
        const { data } = await axios.post("/api/v1/auth/refresh", {
          refreshToken,
        });
        localStorage.setItem("accessToken", data.data.accessToken);
        localStorage.setItem("refreshToken", data.data.refreshToken);
        queue.forEach(({ resolve, config }) => {
          config.headers.Authorization = `Bearer ${data.data.accessToken}`;
          resolve(api(config));
        });
        queue = [];
        return api(original);
      } catch {
        queue.forEach(({ reject }) => reject(error));
        queue = [];
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        window.location.href = "/login";
      } finally {
        refreshing = false;
      }
    }
    return Promise.reject(error);
  },
);

export default api;

export const authAPI = {
  register: (d) => api.post("/auth/register", d),
  login: (d) => api.post("/auth/login", d),
  google: (idToken) => api.post("/auth/google", { idToken }),
  refresh: (refreshToken) => api.post("/auth/refresh", { refreshToken }),
  logout: (refreshToken) => api.post("/auth/logout", { refreshToken }),
  me: () => api.get("/auth/me"),
  forgotPassword: (email) => api.post("/auth/forgot-password", { email }),
  resetPassword: (d) => api.post("/auth/reset-password", d),
  verifyEmail: (token) => api.get(`/auth/verify-email?token=${token}`),
};

export const conferenceAPI = {
  getAll: (p) => api.get("/conferences", { params: p }),
  getById: (id) => api.get(`/conferences/${id}`),
  getBySlug: (slug) => api.get(`/conferences/slug/${slug}`),
  getMine: (p) => api.get("/conferences/mine", { params: p }),
  getMyStats: () => api.get("/conferences/mine/stats"),
  getPublicStats: () => api.get("/conferences/public-stats"),
  create: (d) => api.post("/conferences", d),
  update: (id, d) => api.put(`/conferences/${id}`, d),
  delete: (id) => api.delete(`/conferences/${id}`),
  publish: (id) => api.post(`/conferences/${id}/publish`),
  cancel: (id, reason) => api.post(`/conferences/${id}/cancel`, { reason }),
  getStats: (id) => api.get(`/conferences/${id}/stats`),
  uploadBanner: (id, file) => {
    const fd = new FormData();
    fd.append("banner", file);
    return api.post(`/conferences/${id}/banner`, fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
};

export const sessionAPI = {
  getByConference: (confId) => api.get(`/conferences/${confId}/sessions`),
  getById: (id) => api.get(`/sessions/${id}`),
  create: (confId, d) => api.post(`/conferences/${confId}/sessions`, d),
  update: (id, d) => api.put(`/sessions/${id}`, d),
  delete: (id) => api.delete(`/sessions/${id}`),
  addSpeaker: (id, speakerId) =>
    api.post(`/sessions/${id}/speakers`, { speakerId }),
  removeSpeaker: (id, speakerId) =>
    api.delete(`/sessions/${id}/speakers/${speakerId}`),
  getAccess: (id) => api.get(`/sessions/${id}/access`),
  getQA: (id, p) => api.get(`/sessions/${id}/qa`, { params: p }),
  submitQA: (id, d) => api.post(`/sessions/${id}/qa`, d),
  getPolls: (id) => api.get(`/sessions/${id}/polls`),
  createPoll: (id, d) => api.post(`/sessions/${id}/polls`, d),
};

export const registrationAPI = {
  register: (d) => api.post("/registrations", d),
  getMy: (p) => api.get("/registrations/my", { params: p }),
  getById: (id) => api.get(`/registrations/${id}`),
  checkInByCode: (ticket_code, conference_id) =>
    api.post("/registrations/check-in", { ticket_code, conference_id }),
  cancel: (id) => api.delete(`/registrations/${id}`),
  approve: (id) => api.post(`/registrations/${id}/approve`),
  getByConference: (confId, p) =>
    api.get(`/conferences/${confId}/registrations`, { params: p }),
  exportExcel: (confId) =>
    api.get(`/conferences/${confId}/registrations/export`, {
      responseType: "blob",
    }),
};

export const paymentAPI = {
  createStripe: (regId) => api.post(`/payments/registrations/${regId}/stripe`),
  createVNPay: (regId) => api.post(`/payments/registrations/${regId}/vnpay`),
  getPayment: (regId) => api.get(`/payments/registrations/${regId}`),
};

export const ticketAPI = {
  getAll: (confId) => api.get(`/conferences/${confId}/tickets`),
  create: (confId, d) => api.post(`/conferences/${confId}/tickets`, d),
  update: (confId, ticketId, d) =>
    api.put(`/conferences/${confId}/tickets/${ticketId}`, d),
  delete: (confId, ticketId) =>
    api.delete(`/conferences/${confId}/tickets/${ticketId}`),
};

export const couponAPI = {
  validate: (code, conference_id) =>
    api.get("/coupons/validate", { params: { code, conference_id } }),
  getAll: (confId) => api.get(`/conferences/${confId}/coupons`),
  create: (confId, d) => api.post(`/conferences/${confId}/coupons`, d),
  delete: (confId, couponId) =>
    api.delete(`/conferences/${confId}/coupons/${couponId}`),
};

export const userAPI = {
  getProfile: (id) => api.get(`/users/${id}`),
  updateProfile: (d) => api.put("/users/me/profile", d),
  changePassword: (d) => api.put("/users/me/password", d),
  uploadAvatar: (file) => {
    const fd = new FormData();
    fd.append("avatar", file);
    return api.post("/users/me/avatar", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  getMyCertificates: () => api.get("/users/me/certificates"),
  search: (q) => api.get("/users/search", { params: { q } }),
  getAll: (p) => api.get("/users", { params: p }),
  create: (d) => api.post("/users", d),
  update: (id, d) => api.put(`/users/${id}`, d),
  delete: (id) => api.delete(`/users/${id}`),
  updateStatus: (id, is_active) =>
    api.put(`/users/${id}/status`, { is_active }),
  updateRole: (id, role) => api.put(`/users/${id}/role`, { role }),
};

export const categoryAPI = {
  getAll: () => api.get("/categories"),
  create: (d) => api.post("/categories", d),
  update: (id, d) => api.put(`/categories/${id}`, d),
  delete: (id) => api.delete(`/categories/${id}`),
};

export const notificationAPI = {
  getAll: (p) => api.get("/notifications", { params: p }),
  getUnread: () => api.get("/notifications/unread-count"),
  sendConferenceAnnouncement: (conferenceId, d) =>
    api.post(`/notifications/conferences/${conferenceId}/send`, d),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put("/notifications/read-all"),
};

export const adminAPI = {
  getDashboard: () => api.get("/admin/dashboard"),
  getHealth: () => api.get("/admin/health"),
};

export const qaAPI = {
  upvote: (id) => api.post(`/qa/questions/${id}/upvote`),
  answer: (id, answer) => api.post(`/qa/questions/${id}/answer`, { answer }),
  vote: (pollId, optionId) =>
    api.post(`/qa/polls/${pollId}/vote`, { optionId }),
};

export const certificateAPI = {
  generate: (registrationId) =>
    api.post(`/certificates/registration/${registrationId}`),
  getById: (id) => api.get(`/certificates/${id}`),
};
