import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { Search, Filter, Eye, Copy, ClipboardCheck, X, ChevronLeft, ChevronRight, RotateCcw, Phone, ChevronDown, CheckCircle2, XCircle, Hash, User, Globe, ShoppingBag, Package, MailCheck, PhoneCall, MapPinned, Loader2, MapPin, UserCircle, Ban, Unlock, AlertTriangle, UserSquare, CircleDollarSign, } from "lucide-react";
import { CustomerService, ShipmentService } from "../services/api";
const CustomerManagement = () => {
    // --- UI & DATA MANAGEMENT STATE / TRẠNG THÁI UI & QUẢN LÝ DỮ LIỆU ---
    const [currentPage, setCurrentPage] = useState(1);
    const [copiedId, setCopiedId] = useState(null);
    const [showFilters, setShowFilters] = useState(true);
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    // --- NEW: State for Action Confirmation Modal ---
    // Stores the pending action to be confirmed by the user before execution.
    // Lưu trữ hành động đang chờ người dùng xác nhận trước khi thực hiện.
    const [confirmAction, setConfirmAction] = useState(null);
    // --- NEW: State for Shipment Details Modal ---
    const [selectedShipment, setSelectedShipment] = useState(null);
    // Tracks which specific shipment ID is loading to show a spinner inline.
    // Theo dõi ID vận đơn cụ thể nào đang tải để hiển thị vòng quay (spinner) tại dòng đó.
    const [loadingShipmentId, setLoadingShipmentId] = useState(null);
    // Filter State / Trạng thái bộ lọc
    const [filters, setFilters] = useState({
        name: "",
        phone: "",
        customerId: "",
        city: "",
        email: "",
        status: "",
    });
    // Data State (Master Data vs Display Data)
    // 'allCustomers' holds the raw data from API, 'customers' holds the filtered result.
    // 'allCustomers' chứa dữ liệu thô từ API, 'customers' chứa kết quả đã lọc.
    const [allCustomers, setAllCustomers] = useState([]); // Original Data
    const [customers, setCustomers] = useState([]); // Display Data
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    // Loading state for Status button / Trạng thái tải cho nút Trạng thái
    const [statusLoadingId, setStatusLoadingId] = useState(null);
    // --- EFFECTS / CÁC EFFECT ---
    // 1. Fetch data on component mount
    // 1. Lấy dữ liệu khi component được gắn vào (mount)
    useEffect(() => {
        fetchCustomers();
    }, []);
    // 2. Handle Filter Logic (Client-side)
    // 2. Xử lý Logic Lọc (Phía Client)
    /**
     * Explanation:
     * Instead of calling the API on every keystroke, we filter the `allCustomers` array locally.
     * This provides instant feedback to the user and reduces server load.
     * * Giải thích:
     * Thay vì gọi API mỗi khi gõ phím, chúng ta lọc mảng `allCustomers` ngay tại cục bộ.
     * Điều này cung cấp phản hồi tức thì cho người dùng và giảm tải cho máy chủ.
     */
    useEffect(() => {
        if (allCustomers.length === 0)
            return;
        // Normalize input data for case-insensitive comparison
        // Chuẩn hóa dữ liệu đầu vào để so sánh không phân biệt hoa thường
        const lowerName = filters.name.toLowerCase().trim();
        const lowerEmail = filters.email.toLowerCase().trim();
        const lowerId = filters.customerId.toLowerCase().trim();
        const lowerCity = filters.city.toLowerCase().trim();
        const cleanFilterPhone = filters.phone.replace(/\D/g, ""); // Keep only numbers / Chỉ giữ lại số
        const filtered = allCustomers.filter((c) => {
            // Safe null/undefined check before calling methods like toLowerCase()
            // Kiểm tra an toàn null/undefined trước khi gọi các phương thức như toLowerCase()
            const matchName = c.name
                ? c.name.toLowerCase().includes(lowerName)
                : false;
            const matchEmail = c.email
                ? c.email.toLowerCase().includes(lowerEmail)
                : false;
            const matchId = c.id ? c.id.toLowerCase().includes(lowerId) : false;
            const matchCity = filters.city
                ? c.city
                    ? c.city.toLowerCase().includes(lowerCity)
                    : false
                : true;
            // Phone comparison logic: compare stripped digits
            // Logic so sánh số điện thoại: so sánh các chữ số đã được tách lọc
            const matchPhone = (() => {
                if (!cleanFilterPhone)
                    return true;
                const cleanCustomerPhone = (c.phone || "")
                    .toString()
                    .replace(/\D/g, "");
                return cleanCustomerPhone.includes(cleanFilterPhone);
            })();
            const matchStatus = filters.status ? c.status === filters.status : true;
            return (matchName &&
                matchEmail &&
                matchId &&
                matchPhone &&
                matchCity &&
                matchStatus);
        });
        setCustomers(filtered);
        setCurrentPage(1); // Reset to page 1 when filter changes / Đặt lại về trang 1 khi bộ lọc thay đổi
    }, [filters, allCustomers]);
    // --- FUNCTIONS / CÁC HÀM CHỨC NĂNG ---
    /**
     * Fetches all customers from the API and transforms the data for the UI.
     * Lấy tất cả khách hàng từ API và chuyển đổi dữ liệu cho giao diện người dùng.
     * * Process:
     * 1. Request large dataset (per_page: 1000) for client-side sorting.
     * 2. Calculate Total Orders based on success + failed deliveries.
     * 3. Normalize status strings.
     */
    const fetchCustomers = async () => {
        setIsLoading(true);
        setError(null);
        try {
            // Get ALL data to handle client-side filtering
            const response = await CustomerService.getAll({
                per_page: 1000,
            });
            if (response.data.success) {
                const transformedData = (response.data.data || []).map((customer) => {
                    const success = customer.successDeliveries || 0;
                    const failed = customer.failedDeliveries || 0;
                    return {
                        id: customer.id,
                        name: customer.name,
                        email: customer.email,
                        phone: customer.phone || "N/A",
                        address: customer.address || "N/A",
                        city: customer.city || "N/A",
                        // Recalculate Total Orders to ensure accuracy
                        // Tính toán lại Tổng đơn hàng để đảm bảo độ chính xác
                        totalOrders: success + failed,
                        successDeliveries: success,
                        failedDeliveries: failed,
                        status: customer.status === "Active" ? "Active" : "Blocked",
                    };
                });
                setAllCustomers(transformedData);
                setCustomers(transformedData);
            }
            else {
                setError("Failed to load customers");
            }
        }
        catch (err) {
            console.error("Error fetching customers:", err);
            setError(err.response?.data?.message || "Failed to load customers");
        }
        finally {
            setIsLoading(false);
        }
    };
    /**
     * Fetches detailed profile information for a specific customer.
     * Lấy thông tin hồ sơ chi tiết cho một khách hàng cụ thể.
     * * @param {string} customerId - The ID of the customer to view.
     */
    const handleViewDetails = async (customerId) => {
        try {
            const response = await CustomerService.getById(customerId);
            if (response.data.success) {
                const data = response.data.data;
                const success = data.successDeliveries || 0;
                const failed = data.failedDeliveries || 0;
                setSelectedCustomer({
                    ...data,
                    successDeliveries: success,
                    failedDeliveries: failed,
                    totalOrders: success + failed, // Recalculate Total / Tính lại Tổng
                    shipments: data.shipments || [],
                });
            }
        }
        catch (err) {
            console.error("Error fetching customer details:", err);
            alert(err.response?.data?.message || "Failed to load customer details");
        }
    };
    /**
     * Fetches and displays details for a specific shipment from the customer's history.
     * Lấy và hiển thị chi tiết cho một vận đơn cụ thể từ lịch sử của khách hàng.
     * * @param {string} shipmentId - The ID of the shipment.
     */
    const handleViewShipmentDetails = async (shipmentId) => {
        if (!selectedCustomer)
            return;
        setLoadingShipmentId(shipmentId);
        try {
            // Assuming ShipmentService is added to services/api.ts to call GET /api/shipments/{id}
            // Giả định ShipmentService đã được thêm vào services/api.ts để gọi GET /api/shipments/{id}
            const response = await ShipmentService.getById(shipmentId);
            if (response.data.success) {
                const shipmentData = response.data.data;
                // REQUIREMENT: The sender in shipment details must be the customer currently being viewed.
                // YÊU CẦU: Người gửi trong chi tiết vận đơn phải là khách hàng đang được xem.
                // Override sender info with selected customer info to ensure consistency on the interface.
                // Ghi đè thông tin người gửi bằng thông tin khách hàng đã chọn để đảm bảo tính nhất quán trên giao diện.
                shipmentData.sender = {
                    name: selectedCustomer.name,
                    phone: selectedCustomer.phone,
                    address: selectedCustomer.address,
                };
                setSelectedShipment(shipmentData);
            }
            else {
                const errorMsg = "Failed to load shipment details.";
                alert(errorMsg);
            }
        }
        catch (err) {
            console.error("Error fetching shipment details:", err);
            const errorMsg = err.response?.data?.message || "Failed to load shipment details.";
            alert(errorMsg);
        }
        finally {
            setLoadingShipmentId(null);
        }
    };
    // --- NEW: FUNCTION TO OPEN CONFIRMATION MODAL ---
    /**
     * Prepares the confirmation modal for blocking/activating a user.
     * Chuẩn bị modal xác nhận cho việc chặn/kích hoạt người dùng.
     */
    const handleToggleStatus = (customer) => {
        const newStatus = customer.status === "Active" ? "Blocked" : "Active";
        setConfirmAction({ customer, newStatus });
    };
    // --- NEW: FUNCTION TO EXECUTE API CALL (ATTACHED TO CONFIRM BUTTON) ---
    /**
     * Executes the status change after user confirmation.
     * Thực hiện thay đổi trạng thái sau khi người dùng xác nhận.
     */
    const executeStatusChange = async () => {
        if (!confirmAction)
            return;
        const { customer, newStatus } = confirmAction;
        // Close confirm modal for smoother UX (or keep it to show loading if desired)
        // Đóng modal xác nhận để trải nghiệm mượt mà hơn (hoặc giữ lại để hiển thị đang tải nếu muốn)
        setConfirmAction(null);
        setStatusLoadingId(customer.id);
        try {
            const response = await CustomerService.update(customer.id, {
                status: newStatus,
            });
            if (response.data.success) {
                // Update local state immediately
                // Cập nhật trạng thái cục bộ ngay lập tức
                setAllCustomers((prev) => prev.map((c) => c.id === customer.id ? { ...c, status: newStatus } : c));
            }
            else {
                alert("Failed to update status");
            }
        }
        catch (err) {
            console.error("Error updating status:", err);
            alert(err.response?.data?.message || "Failed to update status");
        }
        finally {
            setStatusLoadingId(null);
        }
    };
    // Utility to copy customer ID to clipboard
    // Tiện ích để sao chép ID khách hàng vào clipboard
    const handleCopy = (id) => {
        navigator.clipboard.writeText(id);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    };
    // Resets all filters to default empty values
    // Đặt lại tất cả các bộ lọc về giá trị rỗng mặc định
    const resetFilters = (e) => {
        e?.stopPropagation();
        setFilters({
            name: "",
            phone: "",
            customerId: "",
            email: "",
            city: "",
            status: "",
        });
    };
    // Pagination Logic / Logic Phân trang
    const itemsPerPage = 10;
    const totalPages = Math.ceil(customers.length / itemsPerPage);
    const paginatedData = customers.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
    return (_jsxs("div", { className: "space-y-6 animate-in fade-in duration-500", children: [_jsxs("section", { className: "bg-white rounded-[24px] border border-slate-200 shadow-sm overflow-hidden transition-all", children: [_jsxs("div", { className: "p-4 px-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between", children: [_jsxs("div", { className: "flex items-center gap-2 cursor-pointer group", onClick: () => setShowFilters(!showFilters), children: [_jsx(Filter, { size: 16, className: "text-slate-400 group-hover:text-slate-600 transition-colors" }), _jsx("span", { className: "font-bold text-slate-700 text-sm uppercase tracking-wider", children: "Filters" }), _jsx(ChevronDown, { size: 18, className: `text-slate-400 transition-transform duration-300 ${showFilters ? "rotate-180" : ""}` })] }), showFilters && (_jsxs("button", { type: "button", onClick: resetFilters, className: "flex items-center gap-2 text-slate-400 hover:text-[#f97316] text-xs font-bold transition-all px-3 py-1.5 hover:bg-orange-50 rounded-lg group", title: "Reset Filters", children: [_jsx(RotateCcw, { size: 14, className: "group-active:rotate-180 transition-transform" }), "Reset All"] }))] }), showFilters && (_jsxs("div", { className: "p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 animate-in slide-in-from-top-2 duration-200", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-bold text-slate-700 ml-1", children: "Customer ID" }), _jsxs("div", { className: "relative", children: [_jsx(Search, { size: 16, className: "absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" }), _jsx("input", { type: "text", placeholder: "KH-1234...", value: filters.customerId, onChange: (e) => {
                                                    const value = e.target.value;
                                                    const cleanValue = value.replace(/[^a-zA-Z0-9-]/g, "");
                                                    setFilters({ ...filters, customerId: cleanValue });
                                                }, className: "w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500/40 transition-all font-semibold text-slate-900" })] })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-bold text-slate-700 ml-1", children: "Name" }), _jsxs("div", { className: "relative", children: [_jsx(User, { size: 16, className: "absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" }), _jsx("input", { type: "text", placeholder: "Search Name...", value: filters.name, onChange: (e) => {
                                                    const value = e.target.value;
                                                    // Sanitize input to remove special characters
                                                    // Làm sạch đầu vào để loại bỏ các ký tự đặc biệt
                                                    const cleanValue = value.replace(/[0-9!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~]/g, "");
                                                    setFilters({ ...filters, name: cleanValue });
                                                }, className: "w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500/40 transition-all font-semibold text-slate-900" })] })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-bold text-slate-700 ml-1", children: "Email" }), _jsxs("div", { className: "relative", children: [_jsx(MailCheck, { size: 16, className: "absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" }), _jsx("input", { type: "text", placeholder: "example@gmail.com...", value: filters.email, onChange: (e) => setFilters({ ...filters, email: e.target.value }), className: "w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500/40 transition-all font-semibold text-slate-900" })] })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-bold text-slate-700 ml-1", children: "Phone Number" }), _jsxs("div", { className: "relative", children: [_jsx(Phone, { size: 16, className: "absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" }), _jsx("input", { type: "text", placeholder: "Search Phone...", value: filters.phone, onChange: (e) => {
                                                    const value = e.target.value;
                                                    // Allow only numeric input
                                                    // Chỉ cho phép nhập số
                                                    if (value === "" || /^[0-9]+$/.test(value)) {
                                                        setFilters({ ...filters, phone: value });
                                                    }
                                                }, className: "w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500/40 transition-all font-semibold text-slate-900" })] })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-bold text-slate-700 ml-1", children: "City" }), _jsxs("div", { className: "relative", children: [_jsx(MapPin, { size: 16, className: "absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" }), _jsx("input", { type: "text", placeholder: "Search City...", value: filters.city, onChange: (e) => {
                                                    const value = e.target.value;
                                                    const cleanValue = value.replace(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~]/g, "");
                                                    setFilters({ ...filters, city: cleanValue });
                                                }, className: "w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500/40 transition-all font-semibold text-slate-900" })] })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-bold text-slate-700 ml-1", children: "Status" }), _jsxs("div", { className: "relative", children: [_jsxs("select", { value: filters.status, onChange: (e) => setFilters({ ...filters, status: e.target.value }), title: "Status", className: "w-full pl-4 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500/40 transition-all font-semibold text-slate-900 appearance-none", children: [_jsx("option", { value: "", children: "All Status" }), _jsx("option", { value: "Active", children: "Active" }), _jsx("option", { value: "Blocked", children: "Blocked" })] }), _jsx(ChevronDown, { size: 16, className: "absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" })] })] })] }))] }), _jsxs("section", { className: "bg-white rounded-[32px] border border-slate-200 shadow-sm overflow-hidden flex flex-col", children: [_jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "w-full text-left border-collapse min-w-[1600px]", children: [_jsx("thead", { children: _jsxs("tr", { className: "bg-slate-50/80 border-b border-slate-100", children: [_jsx("th", { className: "px-4 py-4 text-xs font-bold text-slate-500 tracking-tight", children: _jsxs("div", { className: "flex items-center gap-1.5", children: [_jsx(Hash, { size: 14 }), " ID"] }) }), _jsx("th", { className: "px-4 py-4 text-xs font-bold text-slate-500 tracking-tight", children: _jsxs("div", { className: "flex items-center gap-1.5", children: [_jsx(User, { size: 14 }), " Full Name"] }) }), _jsx("th", { className: "px-4 py-4 text-xs font-bold text-slate-500 tracking-tight", children: _jsxs("div", { className: "flex items-center gap-1.5", children: [_jsx(MailCheck, { size: 14 }), " Email Address"] }) }), _jsx("th", { className: "px-4 py-4 text-xs font-bold text-slate-500 tracking-tight", children: _jsxs("div", { className: "flex items-center gap-1.5", children: [_jsx(PhoneCall, { size: 14 }), " Phone"] }) }), _jsx("th", { className: "px-4 py-4 text-xs font-bold text-slate-500 tracking-tight", children: _jsxs("div", { className: "flex items-center gap-1.5", children: [_jsx(Globe, { size: 14 }), " City"] }) }), _jsx("th", { className: "px-4 py-4 text-xs font-bold text-slate-500 tracking-tight", children: _jsxs("div", { className: "flex items-center gap-1.5", children: [_jsx(MapPinned, { size: 14 }), " Street Address"] }) }), _jsx("th", { className: "px-4 py-4 text-xs font-bold text-slate-500 tracking-tight text-center", children: _jsxs("div", { className: "flex items-center justify-center gap-1.5", children: [_jsx(ShoppingBag, { size: 14 }), " Orders"] }) }), _jsx("th", { className: "px-4 py-4 text-xs font-bold text-slate-500 tracking-tight text-center", children: _jsxs("div", { className: "flex items-center justify-center gap-1.5", children: [_jsx(CheckCircle2, { size: 14 }), " Success"] }) }), _jsx("th", { className: "px-4 py-4 text-xs font-bold text-slate-500 tracking-tight text-center", children: _jsxs("div", { className: "flex items-center justify-center gap-1.5", children: [_jsx(XCircle, { size: 14 }), " Failed"] }) }), _jsx("th", { className: "px-4 py-4 text-xs font-bold text-slate-500 tracking-tight", children: "Status" }), _jsx("th", { className: "pr-6 py-4 text-xs font-bold text-slate-500 tracking-tight text-right", children: "Actions" })] }) }), _jsx("tbody", { className: "divide-y divide-slate-100", children: isLoading ? (_jsx("tr", { children: _jsx("td", { colSpan: 11, className: "px-6 py-20 text-center", children: _jsxs("div", { className: "flex flex-col items-center justify-center gap-4", children: [_jsx(Loader2, { size: 32, className: "animate-spin text-[#f97316]" }), _jsx("p", { className: "text-sm font-semibold text-slate-500", children: "Loading customers..." })] }) }) })) : error ? (_jsx("tr", { children: _jsx("td", { colSpan: 11, className: "px-6 py-20 text-center", children: _jsxs("div", { className: "flex flex-col items-center justify-center gap-4", children: [_jsx(XCircle, { size: 32, className: "text-rose-500" }), _jsx("p", { className: "text-sm font-semibold text-slate-700", children: error }), _jsx("button", { type: "button", onClick: () => fetchCustomers(), className: "px-4 py-2 bg-[#f97316] text-white rounded-lg font-bold text-sm hover:bg-[#ea580c] transition-all", children: "Retry" })] }) }) })) : paginatedData.length === 0 ? (_jsx("tr", { children: _jsx("td", { colSpan: 11, className: "px-6 py-20 text-center", children: _jsx("p", { className: "text-sm font-semibold text-slate-500", children: "No customers found" }) }) })) : (
                                    // Mapping Data to Rows / Ánh xạ dữ liệu vào các hàng
                                    paginatedData.map((c) => (_jsxs("tr", { className: "hover:bg-slate-50/50 transition-colors group", children: [_jsx("td", { className: "px-4 py-5", children: _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "text-sm font-black text-slate-900 leading-none", children: c.id }), _jsx("button", { type: "button", onClick: () => handleCopy(c.id), className: "p-1.5 text-slate-300 hover:text-orange-600 transition-all hover:bg-orange-50 rounded-lg opacity-0 group-hover:opacity-100", title: "Copy customer ID", children: copiedId === c.id ? (_jsx(ClipboardCheck, { size: 14, className: "text-emerald-500" })) : (_jsx(Copy, { size: 14 })) })] }) }), _jsx("td", { className: "px-4 py-5", children: _jsx("p", { className: "text-sm font-bold text-slate-900 leading-none whitespace-nowrap", children: c.name }) }), _jsx("td", { className: "px-4 py-5", children: _jsx("p", { className: "text-sm font-medium text-slate-600 truncate max-w-[180px]", children: c.email }) }), _jsx("td", { className: "px-4 py-5", children: _jsx("p", { className: "text-sm font-semibold text-slate-900 whitespace-nowrap", children: c.phone }) }), _jsx("td", { className: "px-4 py-5", children: _jsx("span", { className: "text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200/50", children: c.city }) }), _jsx("td", { className: "px-4 py-5 max-w-[240px]", children: _jsx("p", { className: "text-xs text-slate-500 font-medium truncate", title: c.address, children: c.address }) }), _jsx("td", { className: "px-4 py-5 text-center", children: _jsx("p", { className: "text-sm font-black text-slate-900", children: c.totalOrders }) }), _jsx("td", { className: "px-4 py-5 text-center", children: _jsx("div", { className: "inline-flex items-center gap-1 text-emerald-600 font-black text-xs bg-emerald-50 px-2.5 py-1.5 rounded-xl border border-emerald-100", children: c.successDeliveries }) }), _jsx("td", { className: "px-4 py-5 text-center", children: _jsx("div", { className: "inline-flex items-center gap-1 text-rose-500 font-black text-xs bg-rose-50 px-2.5 py-1.5 rounded-xl border border-rose-100", children: c.failedDeliveries }) }), _jsx("td", { className: "px-4 py-5", children: _jsx("span", { className: `inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold border ${c.status === "Active"
                                                        ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                                                        : "bg-rose-50 text-rose-600 border-rose-100"}`, children: c.status }) }), _jsx("td", { className: "pr-6 py-5 text-right", children: _jsxs("div", { className: "flex justify-end gap-1.5", children: [_jsx("button", { type: "button", onClick: () => handleToggleStatus(c), disabled: statusLoadingId === c.id, className: `p-2 transition-all rounded-xl border shadow-sm ${c.status === "Active"
                                                                ? "text-rose-500 hover:bg-rose-50 hover:border-rose-200 border-transparent"
                                                                : "text-emerald-500 hover:bg-emerald-50 hover:border-emerald-200 border-transparent"} disabled:opacity-50`, title: c.status === "Active"
                                                                ? "Block Account"
                                                                : "Activate Account", children: statusLoadingId === c.id ? (_jsx(Loader2, { size: 18, className: "animate-spin" })) : c.status === "Active" ? (_jsx(Ban, { size: 18 })) : (_jsx(Unlock, { size: 18 })) }), _jsx("button", { type: "button", onClick: () => handleViewDetails(c.id), className: "p-2 text-slate-400 hover:text-orange-600 transition-all hover:bg-orange-50 rounded-xl border border-transparent hover:border-orange-100 shadow-sm", title: "View Detail", children: _jsx(Eye, { size: 18 }) })] }) })] }, c.id)))) })] }) }), _jsxs("div", { className: "px-6 py-5 bg-slate-50/50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 mt-auto", children: [_jsxs("p", { className: "text-xs font-bold text-slate-500", children: ["Showing", " ", _jsxs("span", { className: "text-slate-900 font-black", children: [Math.min(customers.length, (currentPage - 1) * itemsPerPage + 1), "-", Math.min(customers.length, currentPage * itemsPerPage)] }), " ", "of", " ", _jsx("span", { className: "text-slate-900 font-black", children: customers.length }), " ", "customers"] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("button", { type: "button", disabled: currentPage === 1, onClick: () => setCurrentPage((prev) => Math.max(1, prev - 1)), className: "p-2.5 border border-slate-200 rounded-xl hover:bg-white disabled:opacity-30 transition-all shadow-sm bg-white text-slate-600", title: "Previous page", children: _jsx(ChevronLeft, { size: 16 }) }), _jsx("div", { className: "flex items-center gap-1.5", children: Array.from({ length: totalPages }).map((_, i) => (_jsx("button", { type: "button", onClick: () => setCurrentPage(i + 1), className: `w-9 h-9 rounded-xl text-xs font-black transition-all border ${currentPage === i + 1
                                                ? "bg-slate-900 text-white shadow-lg border-slate-900"
                                                : "bg-white text-slate-400 border-slate-200 hover:text-slate-900 hover:border-slate-400"}`, children: i + 1 }, i))) }), _jsx("button", { type: "button", disabled: currentPage === totalPages || totalPages === 0, onClick: () => setCurrentPage((prev) => Math.min(totalPages, prev + 1)), className: "p-2.5 border border-slate-200 rounded-xl hover:bg-white disabled:opacity-30 transition-all shadow-sm bg-white text-slate-600", title: "Next page", children: _jsx(ChevronRight, { size: 16 }) })] })] })] }), selectedCustomer && (_jsxs("div", { className: "fixed inset-0 z-[100] flex items-center justify-center p-4", children: [_jsx("div", { className: "absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300", onClick: () => setSelectedCustomer(null) }), _jsxs("div", { className: "relative bg-white rounded-[40px] w-full max-w-2xl shadow-2xl overflow-hidden animate-in zoom-in duration-300 max-h-[90vh] flex flex-col", children: [_jsxs("div", { className: "p-8 pb-4 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-10", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "w-12 h-12 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center border border-orange-100", children: _jsx(UserCircle, { size: 24 }) }), _jsxs("div", { children: [_jsx("h3", { className: "text-xl font-black text-slate-900 tracking-tight", children: "Customer Details" }), _jsx("p", { className: "text-[10px] font-black text-orange-600 tracking-widest uppercase", children: selectedCustomer.id })] })] }), _jsx("button", { type: "button", onClick: () => setSelectedCustomer(null), className: "p-3 text-slate-400 hover:bg-slate-50 rounded-2xl transition-all", title: "Close", children: _jsx(X, { size: 24 }) })] }), _jsxs("div", { className: "p-8 overflow-y-auto space-y-6 scrollbar-hide", children: [_jsxs("div", { className: "grid grid-cols-2 gap-6", children: [_jsxs("div", { className: "space-y-1.5", children: [_jsx("label", { className: "text-xs font-bold text-slate-500 ml-1", children: "Full Name" }), _jsx("div", { className: "bg-slate-50 px-5 py-3.5 rounded-2xl border border-slate-100", children: _jsx("p", { className: "text-sm font-black text-slate-700", children: selectedCustomer.name }) })] }), _jsxs("div", { className: "space-y-1.5", children: [_jsx("label", { className: "text-xs font-bold text-slate-500 ml-1", children: "Email" }), _jsx("div", { className: "bg-slate-50 px-5 py-3.5 rounded-2xl border border-slate-100", children: _jsx("p", { className: "text-sm font-black text-slate-700", children: selectedCustomer.email }) })] }), _jsxs("div", { className: "space-y-1.5", children: [_jsx("label", { className: "text-xs font-bold text-slate-500 ml-1", children: "Phone" }), _jsx("div", { className: "bg-slate-50 px-5 py-3.5 rounded-2xl border border-slate-100", children: _jsx("p", { className: "text-sm font-black text-slate-700", children: selectedCustomer.phone }) })] }), _jsxs("div", { className: "space-y-1.5", children: [_jsx("label", { className: "text-xs font-bold text-slate-500 ml-1", children: "City" }), _jsx("div", { className: "bg-slate-50 px-5 py-3.5 rounded-2xl border border-slate-100", children: _jsx("p", { className: "text-sm font-black text-slate-700", children: selectedCustomer.city }) })] })] }), _jsxs("div", { className: "space-y-1.5", children: [_jsx("label", { className: "text-xs font-bold text-slate-500 ml-1", children: "Address" }), _jsx("div", { className: "bg-slate-50 px-5 py-3.5 rounded-2xl border border-slate-100", children: _jsx("p", { className: "text-sm font-black text-slate-700", children: selectedCustomer.address }) })] }), _jsxs("div", { className: "grid grid-cols-3 gap-4 pt-4 border-t border-slate-100", children: [_jsxs("div", { className: "text-center", children: [_jsx("p", { className: "text-xs font-bold text-slate-500 mb-1", children: "Total Orders" }), _jsx("p", { className: "text-2xl font-black text-slate-900", children: selectedCustomer.totalOrders })] }), _jsxs("div", { className: "text-center", children: [_jsx("p", { className: "text-xs font-bold text-slate-500 mb-1", children: "Success" }), _jsx("p", { className: "text-2xl font-black text-emerald-600", children: selectedCustomer.successDeliveries })] }), _jsxs("div", { className: "text-center", children: [_jsx("p", { className: "text-xs font-bold text-slate-500 mb-1", children: "Failed" }), _jsx("p", { className: "text-2xl font-black text-rose-600", children: selectedCustomer.failedDeliveries })] })] }), _jsxs("div", { className: "space-y-2 pt-4 border-t border-slate-100", children: [_jsxs("label", { className: "text-xs font-bold text-slate-500 ml-1 flex items-center gap-2", children: [_jsx(Package, { size: 16 }), " Shipment History"] }), _jsx("div", { className: "bg-slate-50 rounded-2xl border border-slate-100 overflow-hidden", children: selectedCustomer.shipments &&
                                                    selectedCustomer.shipments.length > 0 ? (_jsx("div", { className: "divide-y divide-slate-100", children: selectedCustomer.shipments.map((shipment) => (_jsxs("div", { className: "p-4 flex items-center justify-between hover:bg-white transition-colors cursor-pointer group/shipment", onClick: () => handleViewShipmentDetails(shipment.id), children: [_jsxs("div", { className: "flex-1", children: [_jsx("p", { className: "text-sm font-black text-slate-900", children: shipment.trackingId }), _jsx("p", { className: "text-xs text-slate-500 mt-1", children: new Date(shipment.createdDate).toLocaleDateString() })] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: `px-3 py-1 rounded-full text-[10px] font-bold ${shipment.status === "DELIVERED" ||
                                                                            shipment.status === "DELIVERED_SUCCESS"
                                                                            ? "bg-emerald-50 text-emerald-600"
                                                                            : shipment.status === "CANCELLED" ||
                                                                                shipment.status === "DELIVERY_FAILED"
                                                                                ? "bg-rose-50 text-rose-600"
                                                                                : "bg-orange-50 text-orange-600"}`, children: shipment.status }), loadingShipmentId === shipment.id ? (_jsx(Loader2, { size: 16, className: "animate-spin text-orange-500" })) : (_jsx(ChevronRight, { size: 16, className: "text-slate-300 group-hover/shipment:text-slate-500" }))] })] }, shipment.id))) })) : (_jsx("div", { className: "p-8 text-center text-slate-400 text-sm", children: "No shipment history available" })) })] })] }), _jsx("div", { className: "p-8 bg-slate-50 border-t border-slate-100 flex items-center justify-center sticky bottom-0 z-10", children: _jsx("button", { type: "button", onClick: () => setSelectedCustomer(null), className: "w-full max-w-xs py-3.5 bg-slate-900 text-white border border-slate-800 rounded-2xl font-black shadow-lg hover:bg-black transition-all active:scale-95", children: "Close" }) })] })] })), selectedShipment && (_jsxs("div", { className: "fixed inset-0 z-[110] flex items-center justify-center p-4", children: [_jsx("div", { className: "absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300", onClick: () => setSelectedShipment(null) }), _jsxs("div", { className: "relative bg-white rounded-[40px] w-full max-w-3xl shadow-2xl overflow-hidden animate-in zoom-in duration-300 max-h-[90vh] flex flex-col", children: [_jsxs("div", { className: "p-8 pb-4 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-10", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "w-12 h-12 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center border border-orange-100", children: _jsx(Package, { size: 24 }) }), _jsxs("div", { children: [_jsx("h3", { className: "text-xl font-black text-slate-900 tracking-tight", children: "Shipment Details" }), _jsx("p", { className: "text-[10px] font-black text-orange-600 tracking-widest uppercase", children: selectedShipment.trackingId })] })] }), _jsx("button", { type: "button", onClick: () => setSelectedShipment(null), className: "p-3 text-slate-400 hover:bg-slate-50 rounded-2xl transition-all", title: "Close", children: _jsx(X, { size: 24 }) })] }), _jsxs("div", { className: "p-8 overflow-y-auto space-y-8 scrollbar-hide", children: [_jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-6", children: [_jsxs("div", { className: "space-y-3 p-5 bg-slate-50/80 rounded-2xl border border-slate-100", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx(UserSquare, { size: 18, className: "text-slate-400" }), _jsx("h4", { className: "font-bold text-slate-600 text-sm", children: "Sender" })] }), _jsxs("div", { className: "space-y-1 pl-7", children: [_jsx("p", { className: "font-bold text-slate-800", children: selectedShipment.sender.name }), _jsx("p", { className: "text-sm text-slate-500", children: selectedShipment.sender.phone }), _jsx("p", { className: "text-xs text-slate-500", children: selectedShipment.sender.address })] })] }), _jsxs("div", { className: "space-y-3 p-5 bg-slate-50/80 rounded-2xl border border-slate-100", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx(UserSquare, { size: 18, className: "text-slate-400" }), _jsx("h4", { className: "font-bold text-slate-600 text-sm", children: "Receiver" })] }), _jsxs("div", { className: "space-y-1 pl-7", children: [_jsx("p", { className: "font-bold text-slate-800", children: selectedShipment.receiver.name }), _jsx("p", { className: "text-sm text-slate-500", children: selectedShipment.receiver.phone }), _jsx("p", { className: "text-xs text-slate-500", children: selectedShipment.receiver.address })] })] })] }), _jsx("div", { className: "space-y-4", children: _jsxs("div", { className: "grid grid-cols-2 lg:grid-cols-4 gap-4", children: [_jsxs("div", { className: "bg-slate-50 p-4 rounded-2xl", children: [_jsx("label", { className: "text-xs font-bold text-slate-400", children: "Status" }), _jsx("p", { className: `text-sm font-black ${selectedShipment.status === "DELIVERED_SUCCESS"
                                                                ? "text-emerald-600"
                                                                : selectedShipment.status === "DELIVERY_FAILED"
                                                                    ? "text-rose-600"
                                                                    : "text-slate-800"}`, children: selectedShipment.status })] }), _jsxs("div", { className: "bg-slate-50 p-4 rounded-2xl", children: [_jsx("label", { className: "text-xs font-bold text-slate-400", children: "Service Type" }), _jsx("p", { className: "text-sm font-black text-slate-800", children: selectedShipment.serviceType })] }), _jsxs("div", { className: "bg-slate-50 p-4 rounded-2xl", children: [_jsx("label", { className: "text-xs font-bold text-slate-400", children: "Booking Date" }), _jsx("p", { className: "text-sm font-black text-slate-800", children: new Date(selectedShipment.bookingDate).toLocaleString() })] }), _jsxs("div", { className: "bg-slate-50 p-4 rounded-2xl", children: [_jsx("label", { className: "text-xs font-bold text-slate-400", children: "ETA" }), _jsx("p", { className: "text-sm font-black text-slate-800", children: selectedShipment.eta
                                                                ? new Date(selectedShipment.eta).toLocaleDateString()
                                                                : "N/A" })] })] }) }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-slate-100", children: [_jsxs("div", { className: "space-y-3", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx(Package, { size: 18, className: "text-slate-400" }), _jsx("h4", { className: "font-bold text-slate-600 text-sm", children: "Package Details" })] }), _jsxs("div", { className: "space-y-2 pl-7", children: [_jsxs("p", { className: "text-sm", children: [_jsx("span", { className: "font-semibold text-slate-500", children: "Type:" }), " ", _jsx("span", { className: "font-bold text-slate-800", children: selectedShipment.details.type })] }), _jsxs("p", { className: "text-sm", children: [_jsx("span", { className: "font-semibold text-slate-500", children: "Weight:" }), " ", _jsx("span", { className: "font-bold text-slate-800", children: selectedShipment.details.weight })] }), _jsxs("p", { className: "text-sm", children: [_jsx("span", { className: "font-semibold text-slate-500", children: "Dimensions:" }), " ", _jsx("span", { className: "font-bold text-slate-800", children: selectedShipment.details.dimensions })] }), _jsxs("p", { className: "text-sm", children: [_jsx("span", { className: "font-semibold text-slate-500", children: "Actual Weight:" }), " ", _jsx("span", { className: "font-bold text-slate-800", children: selectedShipment.actualWeight || "N/A" })] })] })] }), _jsxs("div", { className: "space-y-3", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx(CircleDollarSign, { size: 18, className: "text-slate-400" }), _jsx("h4", { className: "font-bold text-slate-600 text-sm", children: "Payment & Pricing" })] }), _jsxs("div", { className: "space-y-2 pl-7", children: [_jsxs("p", { className: "text-sm", children: [_jsx("span", { className: "font-semibold text-slate-500", children: "Total:" }), " ", _jsx("span", { className: "font-bold text-slate-800 text-lg", children: new Intl.NumberFormat("vi-VN", {
                                                                            style: "currency",
                                                                            currency: "VND",
                                                                        }).format(selectedShipment.pricing.total) })] }), _jsxs("p", { className: "text-sm", children: [_jsx("span", { className: "font-semibold text-slate-500", children: "Payment Method:" }), " ", _jsx("span", { className: "font-bold text-slate-800", children: selectedShipment.paymentMethod })] }), _jsxs("p", { className: "text-sm", children: [_jsx("span", { className: "font-semibold text-slate-500", children: "Payment Status:" }), " ", _jsx("span", { className: `font-bold ${selectedShipment.paymentStatus === "CONFIRMED" ? "text-emerald-600" : "text-rose-600"}`, children: selectedShipment.paymentStatus })] })] })] })] })] }), _jsx("div", { className: "p-8 bg-slate-50 border-t border-slate-100 flex items-center justify-center sticky bottom-0 z-10", children: _jsx("button", { type: "button", onClick: () => setSelectedShipment(null), className: "w-full max-w-xs py-3.5 bg-slate-900 text-white border border-slate-800 rounded-2xl font-black shadow-lg hover:bg-black transition-all active:scale-95", children: "Close" }) })] })] })), confirmAction && (_jsxs("div", { className: "fixed inset-0 z-[130] flex items-center justify-center p-4", children: [_jsx("div", { className: "absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300", onClick: () => setConfirmAction(null) }), _jsxs("div", { className: "relative bg-white rounded-[32px] p-8 w-full max-w-md shadow-2xl flex flex-col items-center justify-center text-center animate-in zoom-in duration-300", children: [_jsx("div", { className: `w-16 h-16 rounded-full flex items-center justify-center mb-4 border-4 ${confirmAction.newStatus === "Blocked"
                                    ? "bg-rose-50 text-rose-500 border-rose-100"
                                    : "bg-emerald-50 text-emerald-500 border-emerald-100"}`, children: confirmAction.newStatus === "Blocked" ? (_jsx(AlertTriangle, { size: 32, strokeWidth: 3 })) : (_jsx(Unlock, { size: 32, strokeWidth: 3 })) }), _jsx("h3", { className: "text-xl font-black text-slate-900 mb-2", children: confirmAction.newStatus === "Blocked"
                                    ? "Block Customer?"
                                    : "Activate Customer?" }), _jsxs("p", { className: "text-sm font-medium text-slate-500 mb-8 max-w-[280px]", children: ["Are you sure you want to change status of", _jsxs("span", { className: "text-slate-900 font-bold", children: [" ", confirmAction.customer.name, " "] }), "to", " ", _jsx("span", { className: `font-bold ${confirmAction.newStatus === "Blocked"
                                            ? "text-rose-600"
                                            : "text-emerald-600"}`, children: confirmAction.newStatus }), "?"] }), _jsxs("div", { className: "flex items-center gap-3 w-full", children: [_jsx("button", { type: "button", onClick: () => setConfirmAction(null), className: "flex-1 py-3.5 bg-white border border-slate-200 text-slate-600 rounded-2xl font-black hover:bg-slate-50 transition-all", children: "Cancel" }), _jsx("button", { type: "button", onClick: executeStatusChange, className: `flex-1 py-3.5 text-white rounded-2xl font-black shadow-lg transition-all active:scale-95 ${confirmAction.newStatus === "Blocked"
                                            ? "bg-rose-500 hover:bg-rose-600 shadow-rose-500/20"
                                            : "bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/20"}`, children: "Confirm" })] })] })] }))] }));
};
export default CustomerManagement;
