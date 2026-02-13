import React from "react";
import { User } from "../types";
/**
 * ============================================================================
 * COMPONENT SUMMARY / TÓM TẮT COMPONENT
 * ============================================================================
 * Purpose:
 * This component renders the Dashboard specifically designed for Agents (Branch Managers).
 * Unlike the Admin dashboard, this view is strictly scoped to the data of the
 * logged-in user's branch. It visualizes KPIs, revenue trends, and shipment statuses.
 * * * Mục đích:
 * Component này hiển thị Bảng điều khiển được thiết kế riêng cho Đại lý (Quản lý chi nhánh).
 * Khác với bảng điều khiển Admin, giao diện này được giới hạn nghiêm ngặt trong dữ liệu
 * của chi nhánh mà người dùng đã đăng nhập. Nó trực quan hóa các chỉ số KPI, xu hướng
 * doanh thu và trạng thái vận đơn.
 * * Key Features / Tính năng chính:
 * 1. Branch-scoped Data Fetching / Lấy dữ liệu theo phạm vi chi nhánh.
 * 2. Real-time updates via Event Listeners / Cập nhật thời gian thực qua Event Listeners.
 * 3. PDF Export functionality / Chức năng xuất báo cáo PDF.
 * 4. Interactive Charts (Recharts) / Biểu đồ tương tác (Recharts).
 */
interface Props {
    user: User;
}
declare const AgentDashboard: React.FC<Props>;
export default AgentDashboard;
