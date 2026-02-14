import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect, useRef } from "react";
import { ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar, Legend, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area, } from "recharts";
import { Calendar, Map, TrendingUp, CheckCircle2, Truck, Building2, FileText, Box, PieChart as PieIcon, Activity, DollarSign, Bike, Zap, Loader2, } from "lucide-react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { UserRole } from "../types";
import { ReportService } from "../services/api";
/**
 * ============================================================================
 * COMPONENT SUMMARY / TÓM TẮT COMPONENT
 * ============================================================================
 * Purpose:
 * This component renders the main Analytics/Reports Dashboard. It visualizes key
 * performance indicators (KPIs) such as delivery success rates, revenue, product
 * category trends, and fleet composition.
 *
 * Mục đích:
 * Component này hiển thị Bảng điều khiển Phân tích/Báo cáo chính. Nó trực quan hóa
 * các chỉ số hiệu suất chính (KPI) như tỷ lệ giao hàng thành công, doanh thu,
 * xu hướng danh mục sản phẩm và cơ cấu đội xe.
 *
 * Key Features / Tính năng chính:
 * 1. Data Visualization: Uses 'recharts' to render Line, Bar, Area, and Pie charts.
 * Trực quan hóa dữ liệu: Sử dụng 'recharts' để vẽ các biểu đồ Đường, Cột, Vùng và Tròn.
 * 2. Filtering: Allows filtering data by date range.
 * Lọc: Cho phép lọc dữ liệu theo khoảng thời gian.
 * 3. PDF Export: Capabilities to export the dashboard as a formatted PDF report.
 * Xuất PDF: Khả năng xuất bảng điều khiển dưới dạng báo cáo PDF được định dạng.
 * 4. Real-time Updates: Listens for socket/window events to refresh data.
 * Cập nhật thời gian thực: Lắng nghe các sự kiện socket/window để làm mới dữ liệu.
 */
// --- SHARED STYLING CONSTANTS / HẰNG SỐ KIỂU DÁNG DÙNG CHUNG ---
// Consistent styling for chart axes, grids, and tooltips across the dashboard.
// Kiểu dáng nhất quán cho các trục biểu đồ, lưới và chú giải công cụ trên toàn bộ bảng điều khiển.
const CHART_AXIS_STYLE = {
    fill: "#94a3b8",
    fontSize: 11,
    fontWeight: 600,
};
const CHART_GRID_STYLE = {
    stroke: "#f1f5f9",
    strokeDasharray: "3 3",
    vertical: false, // Only horizontal grid lines / Chỉ hiển thị đường lưới ngang
};
const CHART_TOOLTIP_STYLE = {
    borderRadius: "16px",
    border: "none",
    boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
    fontSize: "12px",
    fontWeight: "600",
};
const BRAND_COLORS = {
    primary: "#f97316", // Orange
    secondary: "#6366f1", // Indigo
    success: "#10b981", // Emerald
    danger: "#ef4444", // Rose
    neutral: "#64748b", // Slate
    amber: "#f59e0b", // Amber
};
// Colors for categorical data (e.g., product types)
// Màu sắc cho dữ liệu phân loại (ví dụ: loại sản phẩm)
const CATEGORY_COLORS = [
    "#f97316",
    "#6366f1",
    "#10b981",
    "#ef4444",
    "#8b5cf6",
    "#ec4899",
    "#06b6d4",
    "#f59e0b",
    "#3b82f6",
];
const ReportsPage = ({ user }) => {
    // --- STATE MANAGEMENT / QUẢN LÝ TRẠNG THÁI ---
    // Default date range: Last 30 days
    // Khoảng thời gian mặc định: 30 ngày gần nhất
    const [dateRange, setDateRange] = useState({
        start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
            .toISOString()
            .split("T")[0],
        end: new Date().toISOString().split("T")[0],
    });
    const [reportData, setReportData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isExporting, setIsExporting] = useState(false);
    // Reference to the dashboard container for PDF generation
    // Tham chiếu đến container bảng điều khiển để tạo PDF
    const reportRef = useRef(null);
    // --- ROLE & PERMISSION LOGIC / LOGIC VAI TRÒ & QUYỀN ---
    const userRole = user?.role;
    const isAdmin = userRole === UserRole.ADMIN;
    const isAgent = userRole === UserRole.AGENT;
    const isCustomer = userRole === UserRole.CUSTOMER;
    const isBranchFocused = isAgent || isCustomer;
    // Handle different casing/naming of branch ID in user object
    // Xử lý các cách viết hoa/tên gọi khác nhau của ID chi nhánh trong đối tượng người dùng
    const userBranchId = user?.branch_id ?? user?.branchId ?? null;
    /**
     * Effect: Data Fetching & Validation
     * Purpose: Validates user permissions and fetches data when date range changes.
     * Mục đích: Xác thực quyền người dùng và lấy dữ liệu khi khoảng thời gian thay đổi.
     */
    useEffect(() => {
        if (!userRole)
            return;
        // Guard clause: Agents must belong to a branch to see reports.
        // Mệnh đề bảo vệ: Agent phải thuộc về một chi nhánh để xem báo cáo.
        if (isAgent && !userBranchId) {
            setReportData(null);
            setIsLoading(false);
            setError("Agent must be assigned to a branch");
            return;
        }
        fetchReportData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [dateRange.start, dateRange.end, userRole, userBranchId]);
    /**
     * Effect: Real-time Updates
     * Purpose: Listen for "shipment:updated" event to refresh the report.
     * Logic: Uses debounce (setTimeout) to prevent flooding the API if multiple updates occur rapidly.
     * Mục đích: Lắng nghe sự kiện "shipment:updated" để làm mới báo cáo.
     * Logic: Sử dụng debounce (setTimeout) để ngăn chặn việc spam API nếu nhiều cập nhật xảy ra nhanh chóng.
     */
    useEffect(() => {
        let timeoutId;
        const scheduleRefetch = () => {
            if (timeoutId)
                window.clearTimeout(timeoutId);
            timeoutId = window.setTimeout(() => {
                fetchReportData();
            }, 500); // Wait 500ms before fetching / Đợi 500ms trước khi lấy dữ liệu
        };
        const handleShipmentUpdated = () => {
            scheduleRefetch();
        };
        if (typeof window !== "undefined") {
            window.addEventListener("shipment:updated", handleShipmentUpdated);
        }
        // Cleanup listeners
        return () => {
            if (timeoutId)
                window.clearTimeout(timeoutId);
            if (typeof window !== "undefined") {
                window.removeEventListener("shipment:updated", handleShipmentUpdated);
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [dateRange.start, dateRange.end, userRole, userBranchId]);
    /**
     * Function: fetchReportData
     * Purpose: Calls the backend API to retrieve aggregated report statistics.
     * Mục đích: Gọi API backend để lấy các thống kê báo cáo đã được tổng hợp.
     */
    const fetchReportData = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await ReportService.getReport({
                date_start: dateRange.start,
                date_end: dateRange.end,
            });
            if (response.data.success) {
                setReportData(response.data.data);
            }
            else {
                setError("Failed to load report data");
            }
        }
        catch (err) {
            console.error("Error fetching report data:", err);
            setError(err.response?.data?.message || "Failed to load report data");
        }
        finally {
            setIsLoading(false);
        }
    };
    // --- EXPORT SUPPORT FUNCTIONS / CÁC HÀM HỖ TRỢ XUẤT ---
    // Helper utility to pause execution
    // Tiện ích hỗ trợ để tạm dừng thực thi
    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    /**
     * Function: handleExportPDF
     * Purpose: Generates a high-quality PDF report of the current dashboard.
     * Complexity: High. It involves cloning the DOM to create a printer-friendly layout
     * without affecting the visible UI, then capturing it as an image.
     *
     * Mục đích: Tạo báo cáo PDF chất lượng cao của bảng điều khiển hiện tại.
     * Độ phức tạp: Cao. Nó liên quan đến việc sao chép (clone) DOM để tạo bố cục thân thiện với máy in
     * mà không ảnh hưởng đến giao diện người dùng hiển thị, sau đó chụp lại dưới dạng hình ảnh.
     */
    const handleExportPDF = async () => {
        if (!reportRef.current)
            return;
        setIsExporting(true);
        try {
            // 1. Create a copy (Clone) of the report element
            // 1. Tạo bản sao (Clone) của phần tử báo cáo
            const originalElement = reportRef.current;
            const clonedElement = originalElement.cloneNode(true);
            // 2. Configure Clone Styling
            // Why: We set a fixed large width (1600px) to ensure charts render at high resolution.
            // We position it off-screen so the user doesn't see the flickering clone.
            // Tại sao: Chúng ta đặt chiều rộng cố định lớn (1600px) để đảm bảo biểu đồ hiển thị ở độ phân giải cao.
            // Chúng ta đặt nó ra ngoài màn hình để người dùng không thấy bản sao bị nhấp nháy.
            const CLONE_WIDTH = 1600;
            clonedElement.style.width = `${CLONE_WIDTH}px`;
            clonedElement.style.padding = "40px";
            clonedElement.style.background = "#ffffff";
            clonedElement.style.position = "absolute";
            clonedElement.style.top = "-10000px";
            clonedElement.style.left = "0px";
            clonedElement.style.zIndex = "-1000";
            document.body.appendChild(clonedElement);
            // 3. Layout Transformer (Responsiveness to Print Layout)
            // Why: Convert Grid layouts (side-by-side) to Column layouts (vertical) for A4 paper flow.
            // Tại sao: Chuyển đổi bố cục Grid (song song) thành bố cục Column (dọc) để phù hợp với luồng giấy A4.
            const gridContainers = clonedElement.querySelectorAll(".lg\\:grid-cols-2");
            gridContainers.forEach((grid) => {
                grid.classList.remove("grid", "grid-cols-1", "lg:grid-cols-2");
                grid.style.display = "flex";
                grid.style.flexDirection = "column";
                grid.style.gap = "60px";
                grid.style.width = "100%";
            });
            // Expand large charts to full width
            // Mở rộng các biểu đồ lớn ra toàn bộ chiều rộng
            const largeCharts = clonedElement.querySelectorAll(".lg\\:col-span-2");
            largeCharts.forEach((el) => {
                el.style.width = "100%";
                el.style.maxWidth = "none";
            });
            // Hide interactive elements like filters
            // Ẩn các phần tử tương tác như bộ lọc
            const filters = clonedElement.querySelectorAll(".report-filters-section");
            filters.forEach((el) => (el.style.display = "none"));
            // --- FIX: PIE CHART TEXT MISALIGNMENT ---
            // Problem: html2canvas sometimes miscalculates flexbox centering within SVG/absolute containers during cloning.
            // Solution: Manually enforce absolute centering styles on the cloned nodes.
            // Vấn đề: html2canvas đôi khi tính toán sai việc căn giữa flexbox trong các container SVG/absolute khi sao chép.
            // Giải pháp: Thủ công áp dụng các kiểu căn giữa tuyệt đối trên các node đã sao chép.
            const pieLabels = clonedElement.querySelectorAll(".pie-chart-label");
            pieLabels.forEach((el) => {
                const element = el;
                element.style.position = "absolute";
                element.style.top = "0";
                element.style.left = "0";
                element.style.width = "100%"; // Cover parent / Phủ kín cha
                element.style.height = "100%";
                element.style.display = "flex";
                element.style.flexDirection = "column";
                element.style.justifyContent = "center";
                element.style.alignItems = "center";
            });
            // 4. Wait for Recharts to redraw/resize
            // Why: Recharts are responsive. When we injected the clone with 1600px width,
            // they need a moment to recalculate their dimensions before we take the screenshot.
            // Tại sao: Recharts có tính phản hồi. Khi chúng ta chèn bản sao với chiều rộng 1600px,
            // chúng cần một chút thời gian để tính toán lại kích thước trước khi chụp màn hình.
            await wait(1500);
            // 5. Identify items to print (charts/sections)
            // Xác định các mục cần in (biểu đồ/các phần)
            const itemsToPrint = Array.from(clonedElement.querySelectorAll(".pdf-item"));
            // 6. Initialize PDF document
            // Khởi tạo tài liệu PDF
            const pdf = new jsPDF("p", "mm", "a4");
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            const margin = 10;
            const contentWidth = pdfWidth - margin * 2;
            let currentY = margin;
            // Add Header Text
            // Thêm văn bản tiêu đề
            pdf.setFontSize(14);
            pdf.setTextColor(100);
            pdf.text(`Analytics Report: ${dateRange.start} - ${dateRange.end}`, margin, currentY);
            currentY += 15;
            // 7. Loop through items and add to PDF
            // Lặp qua các mục và thêm vào PDF
            for (const item of itemsToPrint) {
                const element = item;
                // Capture element as canvas
                // Chụp phần tử dưới dạng canvas
                const canvas = await html2canvas(element, {
                    scale: 2, // 2x scale for retina-like quality / Tỉ lệ 2x cho chất lượng cao
                    useCORS: true,
                    backgroundColor: "#ffffff",
                    width: CLONE_WIDTH,
                    windowWidth: CLONE_WIDTH,
                });
                const imgData = canvas.toDataURL("image/png");
                // Calculate height maintaining aspect ratio
                // Tính toán chiều cao giữ nguyên tỷ lệ khung hình
                const imgHeight = (canvas.height * contentWidth) / canvas.width;
                // Check for Page Break logic
                // Kiểm tra logic ngắt trang
                if (currentY + imgHeight > pdfHeight - margin) {
                    pdf.addPage();
                    currentY = margin;
                }
                pdf.addImage(imgData, "PNG", margin, currentY, contentWidth, imgHeight);
                currentY += imgHeight + 10;
            }
            // 8. Save file and Cleanup
            // Lưu file và dọn dẹp
            pdf.save(`Report_${dateRange.start}_to_${dateRange.end}.pdf`);
            document.body.removeChild(clonedElement);
        }
        catch (err) {
            console.error("Error exporting PDF:", err);
            alert("Failed to export PDF.");
        }
        finally {
            setIsExporting(false);
        }
    };
    // --- DATA MOCKUP / TRANSFORMATION / CHUYỂN ĐỔI DỮ LIỆU ---
    // Mapping API response fields to the specific structures required by Recharts components.
    // Ánh xạ các trường phản hồi API sang cấu trúc cụ thể được yêu cầu bởi các component Recharts.
    const overallSuccessData = Array.isArray(reportData?.charts?.donut)
        ? reportData.charts.donut
        : [
            { name: "Delivered", value: 0, color: BRAND_COLORS.success },
            { name: "Cancelled", value: 0, color: BRAND_COLORS.danger },
        ];
    const dailySuccessTrend = Array.isArray(reportData?.charts?.daily_trend)
        ? reportData.charts.daily_trend
        : [];
    const productCategoryTrends = Array.isArray(reportData?.charts?.product_category_trends)
        ? reportData.charts.product_category_trends
        : [];
    const serviceTypeTrends = Array.isArray(reportData?.charts?.service_type_trends)
        ? reportData.charts.service_type_trends
        : [];
    // City charts are mostly for Admins.
    // Các biểu đồ thành phố chủ yếu dành cho Admin.
    const citySuccessMetrics = Array.isArray(reportData?.charts?.city_success_metrics)
        ? reportData.charts.city_success_metrics
        : [];
    const cityRevenueData = Array.isArray(reportData?.charts?.city_revenue)
        ? reportData.charts.city_revenue
        : [];
    const citySummaryData = cityRevenueData.map((item) => ({
        name: item?.name ?? "",
        orders: 0,
        value: Number(item?.value ?? 0),
    }));
    const cityMostTransported = Array.isArray(reportData?.charts?.product_category_by_region)
        ? reportData.charts.product_category_by_region
        : [];
    // Transformation for Fleet Data
    // Logic: Aggregate counts by vehicle type and enforce a specific sorting order.
    // Logic: Tổng hợp số lượng theo loại xe và áp dụng thứ tự sắp xếp cụ thể.
    const totalFleetData = (() => {
        const raw = Array.isArray(reportData?.charts?.fleet_data)
            ? reportData.charts.fleet_data
            : [];
        const byType = {};
        for (const row of raw) {
            const type = String(row?.type ?? "").trim();
            if (!type)
                continue;
            const count = Number(row?.count ?? 0);
            const safeCount = Number.isFinite(count) ? count : 0;
            byType[type] = (byType[type] ?? 0) + safeCount;
        }
        // Preferred sort order
        const preferredOrder = [
            "Motorbike",
            "2.0t Truck",
            "3.5t Truck",
            "5.0t Truck",
        ];
        const ordered = [];
        // Add known types in order
        for (const type of preferredOrder) {
            if (Object.prototype.hasOwnProperty.call(byType, type)) {
                ordered.push({ type, count: byType[type] ?? 0 });
                delete byType[type];
            }
        }
        // Add remaining types
        for (const type of Object.keys(byType)) {
            ordered.push({ type, count: byType[type] });
        }
        return ordered;
    })();
    return (_jsxs("div", { className: "space-y-12 animate-in fade-in duration-500 pb-20", children: [_jsx("div", { className: "flex flex-col md:flex-row md:items-center justify-end gap-6", children: _jsx("button", { onClick: handleExportPDF, disabled: isExporting || isLoading, className: "bg-white border border-slate-200 text-slate-700 px-6 py-3 rounded-2xl text-sm font-bold flex items-center shadow-sm hover:bg-slate-50 transition-all whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed", children: isExporting ? (_jsxs(_Fragment, { children: [_jsx(Loader2, { size: 18, className: "mr-2 animate-spin" }), "Processing..."] })) : (_jsxs(_Fragment, { children: [_jsx(FileText, { size: 18, className: "mr-2" }), "Export PDF"] })) }) }), _jsxs("div", { ref: reportRef, id: "report-printable-area", className: "bg-white", children: [_jsx("section", { className: "report-filters-section bg-white rounded-[32px] border border-slate-200 shadow-sm p-8 flex flex-col md:flex-row items-end gap-6 mb-12", children: _jsxs("div", { className: "flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4 w-full", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-bold text-slate-700 ml-1", children: "Period Start" }), _jsxs("div", { className: "relative", children: [_jsx(Calendar, { size: 16, className: "absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" }), _jsx("input", { type: "date", value: dateRange.start, onChange: (e) => {
                                                        setDateRange({ ...dateRange, start: e.target.value });
                                                    }, className: "w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:bg-white focus:ring-4 focus:ring-orange-500/10 transition-all font-semibold text-slate-900" })] })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-bold text-slate-700 ml-1", children: "Period End" }), _jsxs("div", { className: "relative", children: [_jsx(Calendar, { size: 16, className: "absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" }), _jsx("input", { type: "date", value: dateRange.end, onChange: (e) => {
                                                        setDateRange({ ...dateRange, end: e.target.value });
                                                    }, className: "w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:bg-white focus:ring-4 focus:ring-orange-500/10 transition-all font-semibold text-slate-900" })] })] })] }) }), error && !isLoading && (_jsx("div", { className: "bg-white rounded-[32px] border border-slate-200 shadow-sm p-20 flex flex-col items-center justify-center gap-4", children: _jsx("button", { onClick: fetchReportData, className: "px-6 py-3 bg-[#f97316] text-white rounded-xl font-bold text-sm hover:bg-[#ea580c] transition-all", children: "Retry" }) })), !isLoading && !error && reportData && (_jsxs("div", { className: "space-y-12", children: [_jsxs("div", { className: "space-y-6 break-inside-avoid", children: [_jsxs("div", { className: "flex items-center gap-3 px-2", children: [_jsx("div", { className: "p-2.5 bg-slate-900 text-white rounded-xl shadow-lg", children: _jsx(TrendingUp, { size: 20 }) }), _jsxs("div", { children: [_jsx("h2", { className: "text-2xl font-black text-slate-900 tracking-tight", children: "Time-series Performance" }), _jsx("p", { className: "text-[10px] font-bold text-slate-400 uppercase tracking-widest", children: "Global delivery health tracking" })] })] }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-2 gap-8", children: [_jsxs("div", { className: "pdf-item bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm space-y-6 break-inside-avoid", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h3", { className: "text-lg font-black text-slate-900", children: "Completion Integrity" }), _jsx("p", { className: "text-xs font-medium text-slate-400", children: "Successfully delivered vs cancelled ratio." })] }), _jsx("div", { className: "p-3 bg-orange-50 text-orange-600 rounded-2xl", children: _jsx(PieIcon, { size: 20 }) })] }), _jsxs("div", { className: "h-[280px] w-full relative", children: [_jsx(ResponsiveContainer, { width: "100%", height: "100%", children: _jsxs(PieChart, { children: [_jsx(Pie, { data: overallSuccessData, cx: "50%", cy: "50%", innerRadius: 70, outerRadius: 100, paddingAngle: 8, dataKey: "value", children: overallSuccessData.map((entry, index) => (_jsx(Cell, { fill: entry.color, stroke: "none" }, `cell-${index}`))) }), _jsx(Tooltip, { contentStyle: CHART_TOOLTIP_STYLE }), _jsx(Legend, { verticalAlign: "bottom", align: "center", iconType: "circle", wrapperStyle: { paddingTop: "20px" } })] }) }), _jsxs("div", { className: "pie-chart-label absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-12", children: [_jsxs("span", { className: "text-3xl font-black text-slate-900", children: [overallSuccessData.length > 0 &&
                                                                                overallSuccessData[0].value +
                                                                                    overallSuccessData[1].value >
                                                                                    0
                                                                                ? ((overallSuccessData[0].value /
                                                                                    (overallSuccessData[0].value +
                                                                                        overallSuccessData[1].value)) *
                                                                                    100).toFixed(1)
                                                                                : "0.0", "%"] }), _jsx("span", { className: "text-[10px] font-bold text-slate-400 uppercase tracking-widest", children: "Healthy" })] })] })] }), _jsxs("div", { className: "pdf-item bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm space-y-6 break-inside-avoid", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h3", { className: "text-lg font-black text-slate-900", children: "Daily Delivery Trend" }), _jsx("p", { className: "text-xs font-medium text-slate-400", children: "Volume fluctuation across the audit period." })] }), _jsx("div", { className: "p-3 bg-emerald-50 text-emerald-600 rounded-2xl", children: _jsx(Activity, { size: 20 }) })] }), _jsx("div", { className: "h-[280px] w-full", children: _jsx(ResponsiveContainer, { width: "100%", height: "100%", children: _jsxs(LineChart, { data: dailySuccessTrend, children: [_jsx(CartesianGrid, { ...CHART_GRID_STYLE }), _jsx(XAxis, { dataKey: "date", ...CHART_AXIS_STYLE, axisLine: false, tickLine: false }), _jsx(YAxis, { ...CHART_AXIS_STYLE, axisLine: false, tickLine: false }), _jsx(Tooltip, { contentStyle: CHART_TOOLTIP_STYLE }), _jsx(Legend, { verticalAlign: "top", align: "right", iconType: "circle" }), _jsx(Line, { name: "Success", type: "monotone", dataKey: "success", stroke: BRAND_COLORS.success, strokeWidth: 3, dot: { r: 4 }, activeDot: { r: 6 } }), _jsx(Line, { name: "Failed", type: "monotone", dataKey: "failed", stroke: BRAND_COLORS.danger, strokeWidth: 3, dot: { r: 4 }, activeDot: { r: 6 } })] }) }) })] }), _jsxs("div", { className: "pdf-item bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm space-y-6 break-inside-avoid", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h3", { className: "text-lg font-black text-slate-900", children: "Global Category Flows" }), _jsx("p", { className: "text-xs font-medium text-slate-400", children: "Operational focus across core product lines." })] }), _jsx("div", { className: "p-3 bg-indigo-50 text-indigo-600 rounded-2xl", children: _jsx(Box, { size: 20 }) })] }), _jsx("div", { className: "h-[300px]", children: _jsx(ResponsiveContainer, { width: "100%", height: "100%", children: _jsxs(LineChart, { data: productCategoryTrends, children: [_jsx(CartesianGrid, { ...CHART_GRID_STYLE }), _jsx(XAxis, { dataKey: "date", ...CHART_AXIS_STYLE, axisLine: false, tickLine: false }), _jsx(YAxis, { ...CHART_AXIS_STYLE, axisLine: false, tickLine: false }), _jsx(Tooltip, { contentStyle: CHART_TOOLTIP_STYLE }), _jsx(Legend, { verticalAlign: "top", height: 100, wrapperStyle: { fontSize: "9px", fontWeight: "bold" } }), _jsx(Line, { name: "Fashion", type: "monotone", dataKey: "fashion", stroke: CATEGORY_COLORS[0], strokeWidth: 2, dot: { r: 3 } }), _jsx(Line, { name: "Food", type: "monotone", dataKey: "food", stroke: CATEGORY_COLORS[1], strokeWidth: 2, dot: { r: 3 } }), _jsx(Line, { name: "Stationery", type: "monotone", dataKey: "stationery", stroke: CATEGORY_COLORS[2], strokeWidth: 2, dot: { r: 3 } }), _jsx(Line, { name: "Electronics", type: "monotone", dataKey: "electronics", stroke: CATEGORY_COLORS[3], strokeWidth: 2, dot: { r: 3 } }), _jsx(Line, { name: "Fragile", type: "monotone", dataKey: "fragile", stroke: CATEGORY_COLORS[4], strokeWidth: 2, dot: { r: 3 } }), _jsx(Line, { name: "Furniture", type: "monotone", dataKey: "furniture", stroke: CATEGORY_COLORS[5], strokeWidth: 2, dot: { r: 3 } }), _jsx(Line, { name: "Construction", type: "monotone", dataKey: "construction", stroke: CATEGORY_COLORS[6], strokeWidth: 2, dot: { r: 3 } }), _jsx(Line, { name: "Vehicles", type: "monotone", dataKey: "vehicles", stroke: CATEGORY_COLORS[7], strokeWidth: 2, dot: { r: 3 } }), _jsx(Line, { name: "Moving", type: "monotone", dataKey: "moving", stroke: CATEGORY_COLORS[8], strokeWidth: 2, dot: { r: 3 } })] }) }) })] }), _jsxs("div", { className: "pdf-item bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm space-y-6 break-inside-avoid", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h3", { className: "text-lg font-black text-slate-900", children: "Service Mix Allocation" }), _jsx("p", { className: "text-xs font-medium text-slate-400", children: "Express vs Standard volume saturation." })] }), _jsx("div", { className: "p-3 bg-amber-50 text-amber-600 rounded-2xl", children: _jsx(Zap, { size: 20 }) })] }), _jsx("div", { className: "h-[300px]", children: _jsx(ResponsiveContainer, { width: "100%", height: "100%", children: _jsxs(AreaChart, { data: serviceTypeTrends, children: [_jsxs("defs", { children: [_jsxs("linearGradient", { id: "colorStd", x1: "0", y1: "0", x2: "0", y2: "1", children: [_jsx("stop", { offset: "5%", stopColor: BRAND_COLORS.neutral, stopOpacity: 0.1 }), _jsx("stop", { offset: "95%", stopColor: BRAND_COLORS.neutral, stopOpacity: 0 })] }), _jsxs("linearGradient", { id: "colorExp", x1: "0", y1: "0", x2: "0", y2: "1", children: [_jsx("stop", { offset: "5%", stopColor: BRAND_COLORS.primary, stopOpacity: 0.1 }), _jsx("stop", { offset: "95%", stopColor: BRAND_COLORS.primary, stopOpacity: 0 })] })] }), _jsx(CartesianGrid, { ...CHART_GRID_STYLE }), _jsx(XAxis, { dataKey: "date", ...CHART_AXIS_STYLE, axisLine: false, tickLine: false }), _jsx(YAxis, { ...CHART_AXIS_STYLE, axisLine: false, tickLine: false }), _jsx(Tooltip, { contentStyle: CHART_TOOLTIP_STYLE }), _jsx(Legend, { verticalAlign: "top", iconType: "circle" }), _jsx(Area, { type: "monotone", dataKey: "standard", stroke: BRAND_COLORS.neutral, fillOpacity: 1, fill: "url(#colorStd)", strokeWidth: 3, name: "Standard" }), _jsx(Area, { type: "monotone", dataKey: "express", stroke: BRAND_COLORS.primary, fillOpacity: 1, fill: "url(#colorExp)", strokeWidth: 3, name: "Express" })] }) }) })] })] })] }), _jsx("div", { className: "h-px bg-slate-100 mx-4" }), _jsxs("div", { className: "space-y-6 break-inside-avoid", children: [_jsxs("div", { className: "flex items-center gap-3 px-2", children: [_jsx("div", { className: "p-2.5 bg-slate-900 text-white rounded-xl shadow-lg", children: _jsx(Map, { size: 20 }) }), _jsxs("div", { children: [_jsx("h2", { className: "text-2xl font-black text-slate-900 tracking-tight", children: "Regional Comparative Audit" }), _jsx("p", { className: "text-[10px] font-bold text-slate-400 uppercase tracking-widest", children: "Performance breakdown for major hubs" })] })] }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-2 gap-8", children: [isAdmin && (_jsxs(_Fragment, { children: [_jsxs("div", { className: "pdf-item bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm space-y-8 break-inside-avoid", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h3", { className: "text-xl font-black text-slate-900", children: "Operational Integrity by City" }), _jsx("p", { className: "text-sm font-medium text-slate-400", children: "Success vs Cancelled deliveries - Stacked View." })] }), _jsx("div", { className: "p-3 bg-emerald-50 rounded-2xl text-emerald-600", children: _jsx(CheckCircle2, { size: 24 }) })] }), _jsx("div", { className: "h-[300px]", children: _jsx(ResponsiveContainer, { width: "100%", height: "100%", children: _jsxs(BarChart, { data: citySuccessMetrics, children: [_jsx(CartesianGrid, { ...CHART_GRID_STYLE }), _jsx(XAxis, { dataKey: "city", ...CHART_AXIS_STYLE, axisLine: false, tickLine: false }), _jsx(YAxis, { ...CHART_AXIS_STYLE, axisLine: false, tickLine: false }), _jsx(Tooltip, { cursor: { fill: "#f8fafc" }, contentStyle: CHART_TOOLTIP_STYLE }), _jsx(Legend, { iconType: "circle" }), _jsx(Bar, { dataKey: "success", fill: BRAND_COLORS.success, stackId: "city", name: "Successful", barSize: 50, radius: [0, 0, 0, 0] }), _jsx(Bar, { dataKey: "cancelled", fill: BRAND_COLORS.danger, stackId: "city", radius: [10, 10, 0, 0], name: "Cancelled", barSize: 50 })] }) }) })] }), _jsxs("div", { className: "pdf-item bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm space-y-8 break-inside-avoid", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h3", { className: "text-xl font-black text-slate-900", children: "Hub Market Value" }), _jsx("p", { className: "text-sm font-medium text-slate-400", children: "Total revenue value Comparison across cities ($)." })] }), _jsx("div", { className: "p-3 bg-amber-50 text-amber-600 rounded-2xl", children: _jsx(DollarSign, { size: 24 }) })] }), _jsx("div", { className: "h-[300px]", children: citySummaryData.length > 0 ? (_jsx(ResponsiveContainer, { width: "100%", height: "100%", children: _jsxs(BarChart, { data: citySummaryData, children: [_jsx(CartesianGrid, { ...CHART_GRID_STYLE }), _jsx(XAxis, { dataKey: "name", ...CHART_AXIS_STYLE, axisLine: false, tickLine: false }), _jsx(YAxis, { ...CHART_AXIS_STYLE, axisLine: false, tickLine: false }), _jsx(Tooltip, { cursor: { fill: "#f8fafc" }, contentStyle: CHART_TOOLTIP_STYLE, formatter: (value) => `$${value.toLocaleString()}` }), _jsx(Bar, { dataKey: "value", fill: BRAND_COLORS.amber, radius: [10, 10, 0, 0], name: "Total Value ($)", barSize: 60 })] }) })) : (_jsx("div", { className: "h-full flex items-center justify-center text-slate-400", children: "No data available" })) })] })] })), _jsxs("div", { className: `pdf-item bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm space-y-8 ${isAdmin ? "lg:col-span-2" : "lg:col-span-2"} break-inside-avoid`, children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h3", { className: "text-xl font-black text-slate-900", children: "Regional Product Categories Flow" }), _jsx("p", { className: "text-sm font-medium text-slate-400", children: "Comprehensive breakdown of product categories across major hubs." })] }), _jsx("div", { className: "p-3 bg-indigo-50 rounded-2xl text-indigo-600", children: _jsx(Box, { size: 24 }) })] }), _jsx("div", { className: "h-[450px]", children: cityMostTransported.length > 0 ? (_jsx(ResponsiveContainer, { width: "100%", height: "100%", children: _jsxs(BarChart, { data: cityMostTransported, barGap: 4, children: [_jsx(CartesianGrid, { ...CHART_GRID_STYLE }), _jsx(XAxis, { dataKey: "name", ...CHART_AXIS_STYLE, axisLine: false, tickLine: false }), _jsx(YAxis, { ...CHART_AXIS_STYLE, axisLine: false, tickLine: false }), _jsx(Tooltip, { cursor: { fill: "#f8fafc" }, contentStyle: CHART_TOOLTIP_STYLE }), _jsx(Legend, { wrapperStyle: {
                                                                            paddingTop: "20px",
                                                                            fontSize: "11px",
                                                                            fontWeight: "bold",
                                                                        } }), _jsx(Bar, { dataKey: "fashion", fill: CATEGORY_COLORS[0], radius: [4, 4, 0, 0], name: "Fashion" }), _jsx(Bar, { dataKey: "food", fill: CATEGORY_COLORS[1], radius: [4, 4, 0, 0], name: "Food" }), _jsx(Bar, { dataKey: "stationery", fill: CATEGORY_COLORS[2], radius: [4, 4, 0, 0], name: "Office" }), _jsx(Bar, { dataKey: "electronics", fill: CATEGORY_COLORS[3], radius: [4, 4, 0, 0], name: "Electronics" }), _jsx(Bar, { dataKey: "fragile", fill: CATEGORY_COLORS[4], radius: [4, 4, 0, 0], name: "Fragile" }), _jsx(Bar, { dataKey: "furniture", fill: CATEGORY_COLORS[5], radius: [4, 4, 0, 0], name: "Furniture" }), _jsx(Bar, { dataKey: "construction", fill: CATEGORY_COLORS[6], radius: [4, 4, 0, 0], name: "Construction" }), _jsx(Bar, { dataKey: "vehicles", fill: CATEGORY_COLORS[7], radius: [4, 4, 0, 0], name: "Vehicles" }), _jsx(Bar, { dataKey: "moving", fill: CATEGORY_COLORS[8], radius: [4, 4, 0, 0], name: "Personal" })] }) })) : (_jsx("div", { className: "h-full flex items-center justify-center text-slate-400", children: "No data available" })) })] })] })] }), _jsx("div", { className: "h-px bg-slate-100 mx-4" }), _jsxs("div", { className: "space-y-6 break-inside-avoid", children: [_jsxs("div", { className: "flex items-center gap-3 px-2", children: [_jsx("div", { className: "p-2.5 bg-slate-900 text-white rounded-xl shadow-lg", children: _jsx(Building2, { size: 20 }) }), _jsxs("div", { children: [_jsx("h2", { className: "text-2xl font-black text-slate-900 tracking-tight", children: "Branch Efficiency Hub" }), _jsx("p", { className: "text-[10px] font-bold text-slate-400 uppercase tracking-widest", children: "Network-wide node performance audit" })] })] }), _jsxs("div", { className: "pdf-item bg-white p-10 rounded-[48px] border border-slate-200 shadow-sm space-y-10 break-inside-avoid", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h3", { className: "text-2xl font-black text-slate-900", children: "Global Fleet Integrity & Composition" }), _jsx("p", { className: "text-sm font-medium text-slate-400", children: "Asset distribution audit for all locations." })] }), _jsx("div", { className: "p-4 bg-emerald-50 rounded-2xl text-emerald-600", children: _jsx(Truck, { size: 28 }) })] }), _jsx("div", { className: "h-[350px]", children: totalFleetData && totalFleetData.length > 0 ? (_jsx(ResponsiveContainer, { width: "100%", height: "100%", children: _jsxs(BarChart, { data: totalFleetData, margin: { top: 20, right: 30, left: 20, bottom: 5 }, children: [_jsx(CartesianGrid, { ...CHART_GRID_STYLE }), _jsx(XAxis, { dataKey: "type", ...CHART_AXIS_STYLE, axisLine: false, tickLine: false, angle: -45, textAnchor: "end", height: 80 }), _jsx(YAxis, { ...CHART_AXIS_STYLE, axisLine: false, tickLine: false }), _jsx(Tooltip, { cursor: { fill: "#f8fafc" }, contentStyle: CHART_TOOLTIP_STYLE, formatter: (value) => [
                                                                    `${value} units`,
                                                                    "Count",
                                                                ] }), _jsx(Bar, { dataKey: "count", radius: [12, 12, 0, 0], name: "Vehicle Units", barSize: 80, children: totalFleetData.map((entry, index) => {
                                                                    const colors = [
                                                                        BRAND_COLORS.secondary,
                                                                        BRAND_COLORS.primary,
                                                                        BRAND_COLORS.amber,
                                                                        BRAND_COLORS.success,
                                                                    ];
                                                                    return (_jsx(Cell, { fill: colors[index % colors.length] }, `cell-${index}`));
                                                                }) })] }) })) : (_jsx("div", { className: "h-full flex items-center justify-center text-slate-400", children: "No fleet data available" })) }), _jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto", children: totalFleetData && totalFleetData.length > 0 ? (totalFleetData.map((v, i) => (_jsxs("div", { className: "bg-slate-50 p-6 rounded-[32px] border border-slate-100 flex flex-col items-center gap-3 hover:bg-white hover:shadow-xl hover:border-orange-200 transition-all group", children: [_jsx("div", { className: `p-4 rounded-2xl bg-white shadow-sm transition-transform group-hover:scale-110 ${v.type === "Motorbike" ? "text-indigo-500" : "text-[#f97316]"}`, children: v.type === "Motorbike" ? (_jsx(Bike, { size: 28 })) : (_jsx(Truck, { size: 28 })) }), _jsx("span", { className: "text-xs font-black text-slate-400 uppercase tracking-widest text-center", children: v.type }), _jsx("span", { className: "text-3xl font-black text-slate-900", children: v.count || 0 })] }, i)))) : (_jsx("div", { className: "col-span-full text-center text-slate-400 py-8", children: "No fleet data available" })) })] })] })] }, `${dateRange.start}-${dateRange.end}`))] })] }));
};
export default ReportsPage;
