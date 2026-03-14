import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

// Auth API
export const authAPI = {
  login: (credentials) => api.post("/auth/login", credentials),
  register: (userData) => api.post("/auth/register", userData),
  getProfile: () => api.get("/auth/profile"),
  updateProfile: (data) => api.put("/auth/profile", data),
  changePassword: (data) => api.put("/auth/change-password", data),
};

// Users API
export const usersAPI = {
  getAll: (params) => api.get("/users", { params }),
  getById: (id) => api.get(`/users/${id}`),
  create: (data) => api.post("/users", data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
  getStats: () => api.get("/users/stats"),
};

// Rooms API
export const roomsAPI = {
  getAll: (params) => api.get("/rooms", { params }),
  getById: (id) => api.get(`/rooms/${id}`),
  getAvailable: () => api.get("/rooms/available"),
  getStats: () => api.get("/rooms/stats"),
  create: (data) => api.post("/rooms", data),
  update: (id, data) => api.put(`/rooms/${id}`, data),
  delete: (id) => api.delete(`/rooms/${id}`),
};

// Equipment API
export const equipmentAPI = {
  getAll: (params) => api.get("/equipment", { params }),
  getById: (id) => api.get(`/equipment/${id}`),
  getAvailable: () => api.get("/equipment/available"),
  getStats: () => api.get("/equipment/stats"),
  create: (data) => api.post("/equipment", data),
  update: (id, data) => api.put(`/equipment/${id}`, data),
  delete: (id) => api.delete(`/equipment/${id}`),
};

// Bookings API
export const bookingsAPI = {
  getAll: (params) => api.get("/bookings", { params }),
  getMyBookings: (params) => api.get("/bookings/my", { params }),
  getById: (id) => api.get(`/bookings/${id}`),
  create: (data) => api.post("/bookings", data),
  approve: (id, notes) =>
    api.put(`/bookings/${id}/approve`, { admin_notes: notes }),
  reject: (id, notes) =>
    api.put(`/bookings/${id}/reject`, { admin_notes: notes }),
  cancel: (id) => api.put(`/bookings/${id}/cancel`),
  getStats: () => api.get("/bookings/stats/all"),
};

// Maintenance API
export const maintenanceAPI = {
  getAll: (params) => api.get("/maintenance", { params }),
  getMyRequests: (params) => api.get("/maintenance/my", { params }),
  getById: (id) => api.get(`/maintenance/${id}`),
  create: (data) => api.post("/maintenance", data),
  update: (id, data) => api.put(`/maintenance/${id}`, data),
  updateStatus: (id, status, notes) =>
    api.put(`/maintenance/${id}`, { status, resolution_notes: notes }),
  delete: (id) => api.delete(`/maintenance/${id}`),
  getStats: () => api.get("/maintenance/stats/all"),
};

// Notifications API
export const notificationsAPI = {
  getAll: (params) => api.get("/notifications", { params }),
  getUnreadCount: () => api.get("/notifications/unread-count"),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put("/notifications/read-all"),
  delete: (id) => api.delete(`/notifications/${id}`),
  deleteAllRead: () => api.delete("/notifications/read/all"),
};

// Dashboard API
export const dashboardAPI = {
  getStats: () => api.get("/dashboard/stats"),
  getBookingTrends: () => api.get("/dashboard/booking-trends"),
  getResourceUtilization: () => api.get("/dashboard/resource-utilization"),
  getRecentActivities: () => api.get("/dashboard/recent-activities"),
  getUpcomingBookings: () => api.get("/dashboard/upcoming-bookings"),
};

export default api;
