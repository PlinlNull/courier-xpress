declare const api: import("axios").AxiosInstance;
export declare const CourierService: {
    getAll: (params?: any) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    getById: (id: string) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    create: (data: any) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    update: (id: string, data: any) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    delete: (id: string) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    track: (trackingId: string) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    confirmOrder: (orderId: string) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    getSuitableVehicles: (orderId: string) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    assignVehicle: (orderId: string, vehicleId: number) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    findSuitableBranch: (orderId: string) => Promise<import("axios").AxiosResponse<any, any, {}>>;
};
export declare const ShipmentService: {
    getAll: (params?: any) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    getById: (id: string) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    updateStatus: (id: string, data: {
        status: string;
        payload?: any;
    }) => Promise<import("axios").AxiosResponse<any, any, {}>>;
};
export declare const AuthService: {
    register: (data: any) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    login: (email: string, password: string) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    logout: () => Promise<import("axios").AxiosResponse<any, any, {}>>;
    me: () => Promise<import("axios").AxiosResponse<any, any, {}>>;
    forgotPassword: (email: string) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    resetPassword: (data: {
        email: string;
        token: string;
        password: string;
        password_confirmation: string;
    }) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    checkEmail: (email: string) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    requestEmailOtp: (email: string) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    verifyEmailOtp: (email: string, code: string) => Promise<import("axios").AxiosResponse<any, any, {}>>;
};
export declare const UserService: {
    getAll: (params?: any) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    getById: (id: string) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    delete: (id: string) => Promise<import("axios").AxiosResponse<any, any, {}>>;
};
export declare const BranchService: {
    getAll: (params?: any) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    getById: (id: string) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    update: (id: string, data: any) => Promise<import("axios").AxiosResponse<any, any, {}>>;
};
export declare const BillingService: {
    getAll: (params?: any) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    getById: (id: string) => Promise<import("axios").AxiosResponse<any, any, {}>>;
};
export declare const CustomerService: {
    getAll: (params?: any) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    getById: (id: string) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    update: (id: string, data: any) => Promise<import("axios").AxiosResponse<any, any, {}>>;
};
export declare const DashboardService: {
    getStats: (params?: {
        date_start?: string;
        date_end?: string;
    }) => Promise<import("axios").AxiosResponse<any, any, {}>>;
};
export declare const NotificationService: {
    getAll: (params?: any) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    getUnreadCount: () => Promise<import("axios").AxiosResponse<any, any, {}>>;
    markAsRead: (id: string) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    markAllAsRead: () => Promise<import("axios").AxiosResponse<any, any, {}>>;
};
export declare const ProvinceService: {
    getAll: (params?: any) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    getGrouped: () => Promise<import("axios").AxiosResponse<any, any, {}>>;
    getByCode: (code: string) => Promise<import("axios").AxiosResponse<any, any, {}>>;
};
export declare const DistrictService: {
    getAll: (params?: any) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    getByCode: (code: string) => Promise<import("axios").AxiosResponse<any, any, {}>>;
};
export declare const WardService: {
    getAll: (params?: any) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    getByCode: (code: string) => Promise<import("axios").AxiosResponse<any, any, {}>>;
};
export declare const ReportService: {
    getReport: (params: {
        date_start: string;
        date_end: string;
    }) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    exportReport: (data: {
        date_start: string;
        date_end: string;
        format?: string;
    }) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    downloadReport: (reportId: string) => Promise<import("axios").AxiosResponse<any, any, {}>>;
};
export declare const VehicleService: {
    getAll: (params?: any) => Promise<import("axios").AxiosResponse<any, any, {}>>;
    getById: (id: string | number) => Promise<import("axios").AxiosResponse<any, any, {}>>;
};
export default api;
