import axios from "axios";
// API Laravel chạy ở cổng 8000
const API_BASE_URL = "http://127.0.0.1:8000/api";
const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        "Content-Type": "application/json",
    },
});
// Interceptor để tự động gắn Token vào Header (skip for public routes)
api.interceptors.request.use((config) => {
    // Skip token for public routes (provinces, districts, wards)
    const publicRoutes = ["/provinces", "/districts", "/wards"];
    const isPublicRoute = publicRoutes.some((route) => config.url?.includes(route));
    if (!isPublicRoute) {
        const token = localStorage.getItem("cx_token");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    }
    return config;
});
api.interceptors.response.use((response) => response, (error) => {
    // Normalize network-ish errors so UI doesn't misleadingly show "Auth error".
    if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        // If token is invalid/expired, clear it so app can prompt login again.
        if (status === 401) {
            localStorage.removeItem("cx_token");
        }
        // A real network error has no response at all.
        if (!error.response) {
            error.message =
                "Unable to connect to the API server. Please check that the backend is running (php artisan serve) and verify the API URL.";
        }
    }
    return Promise.reject(error);
});
export const CourierService = {
    getAll: (params) => api.get("/courier", { params }),
    getById: (id) => api.get(`/courier/${id}`),
    create: async (data) => {
        const res = await api.post("/courier", data, {
            headers: {
                "Content-Type": "application/json",
            },
        });
        if (typeof window !== "undefined") {
            window.dispatchEvent(new Event("shipment:updated"));
        }
        return res;
    },
    update: async (id, data) => {
        const res = await api.put(`/courier/${id}`, data);
        if (typeof window !== "undefined") {
            window.dispatchEvent(new Event("shipment:updated"));
        }
        return res;
    },
    delete: async (id) => {
        const res = await api.delete(`/courier/${id}`);
        if (typeof window !== "undefined") {
            window.dispatchEvent(new Event("shipment:updated"));
        }
        return res;
    },
    track: (trackingId) => api.get(`/courier/track/${trackingId}`),
    confirmOrder: async (orderId) => {
        const res = await api.post(`/courier/${orderId}/confirm`);
        if (typeof window !== "undefined") {
            window.dispatchEvent(new Event("shipment:updated"));
        }
        return res;
    },
    getSuitableVehicles: (orderId) => api.get(`/courier/${orderId}/suitable-vehicles`),
    assignVehicle: async (orderId, vehicleId) => {
        const res = await api.post(`/courier/${orderId}/assign-vehicle`, {
            vehicle_id: vehicleId,
        });
        if (typeof window !== "undefined") {
            window.dispatchEvent(new Event("shipment:updated"));
        }
        return res;
    },
    findSuitableBranch: (orderId) => api.post(`/courier/${orderId}/find-branch`),
};
export const ShipmentService = {
    getAll: (params) => api.get("/shipments", { params }),
    getById: (id) => api.get(`/shipments/${id}`),
    updateStatus: async (id, data) => {
        const res = await api.patch(`/shipments/${id}`, data);
        // Notify dashboards/other listeners that shipment data changed.
        if (typeof window !== "undefined") {
            window.dispatchEvent(new Event("shipment:updated"));
        }
        return res;
    },
};
export const AuthService = {
    register: (data) => api.post("/auth/register", data),
    login: (email, password) => api.post("/auth/login", { email, password }),
    logout: () => api.post("/auth/logout"),
    me: () => api.get("/auth/me"),
    forgotPassword: (email) => api.post("/auth/forgot-password", { email }),
    resetPassword: (data) => api.post("/auth/reset-password", data),
    checkEmail: (email) => api.post("/auth/email/check", { email }),
    requestEmailOtp: (email) => api.post("/auth/email-otp/request", { email }),
    verifyEmailOtp: (email, code) => api.post("/auth/email-otp/verify", { email, code }),
};
export const UserService = {
    getAll: (params) => api.get("/user", { params }),
    getById: (id) => api.get(`/user/${id}`),
    delete: (id) => api.delete(`/user/${id}`),
};
export const BranchService = {
    getAll: (params) => api.get("/branches", { params }),
    getById: (id) => api.get(`/branches/${id}`),
    update: (id, data) => api.put(`/branches/${id}`, data),
};
export const BillingService = {
    getAll: (params) => api.get("/billing", { params }),
    getById: (id) => api.get(`/billing/${id}`),
};
export const CustomerService = {
    getAll: (params) => api.get("/customers", { params }),
    getById: (id) => api.get(`/customers/${id}`),
    update: (id, data) => api.put(`/customers/${id}`, data),
};
export const DashboardService = {
    getStats: (params) => api.get("/dashboard/stats", { params }),
};
export const NotificationService = {
    getAll: (params) => api.get("/notifications", { params }),
    getUnreadCount: () => api.get("/notifications/unread-count"),
    markAsRead: (id) => api.post(`/notifications/${id}/read`),
    markAllAsRead: () => api.post("/notifications/read-all"),
};
export const ProvinceService = {
    getAll: (params) => api.get("/provinces", { params }),
    getGrouped: () => api.get("/provinces/grouped"),
    getByCode: (code) => api.get(`/provinces/${code}`),
};
export const DistrictService = {
    getAll: (params) => api.get("/districts", { params }),
    getByCode: (code) => api.get(`/districts/${code}`),
};
export const WardService = {
    getAll: (params) => api.get("/wards", { params }),
    getByCode: (code) => api.get(`/wards/${code}`),
};
export const ReportService = {
    getReport: (params) => api.get("/reports", { params }),
    exportReport: (data) => api.post("/reports/export", data),
    downloadReport: (reportId) => api.get(`/reports/${reportId}/download`, { responseType: "blob" }),
};
export const VehicleService = {
    getAll: (params) => api.get("/vehicles", { params }),
    getById: (id) => api.get(`/vehicles/${id}`),
};
export default api;
