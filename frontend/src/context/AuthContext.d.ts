import React from "react";
import { User } from "../types";
interface AuthContextType {
    user: User | null;
    login: (token: string, userData: User) => void;
    logout: () => void;
    loading: boolean;
}
/**
 * AuthProvider: Thành phần bọc toàn bộ ứng dụng để quản lý state đăng nhập
 */
export declare const AuthProvider: React.FC<{
    children: React.ReactNode;
}>;
/**
 * Custom Hook: Giúp truy cập nhanh vào Auth state
 */
export declare function useAuth(): AuthContextType;
export {};
