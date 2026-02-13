import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from "react";
import { CourierStatus, UserRole } from "../types";
import { Search, Filter, Copy, MapPin, ChevronLeft, ChevronRight, RotateCcw, Box, ClipboardCheck, ChevronDown, Phone, Loader2, XCircle, } from "lucide-react";
import { CourierService, ShipmentService, BranchService } from "../services/api";
const phaseToStatuses = {
    PICKUP: [
        CourierStatus.PICKUP_SCHEDULED,
        CourierStatus.PICKUP_RESCHEDULED,
        CourierStatus.ON_THE_WAY_PICKUP,
        CourierStatus.VERIFIED_ITEM,
        CourierStatus.ADJUST_ITEM,
        CourierStatus.CONFIRMED_PRICE,
        CourierStatus.ADJUSTED_PRICE,
        CourierStatus.PENDING_PAYMENT,
        CourierStatus.CONFIRM_PAYMENT,
        CourierStatus.PICKUP_COMPLETED,
    ],
    IN_TRANSIT: [
        CourierStatus.IN_ORIGIN_WAREHOUSE,
        CourierStatus.IN_TRANSIT,
        CourierStatus.IN_DEST_WAREHOUSE,
        CourierStatus.OUT_FOR_DELIVERY,
    ],
    DELIVERED: [CourierStatus.DELIVERED_SUCCESS, CourierStatus.CLOSED],
    RETURN: [
        CourierStatus.RETURN_CREATED,
        CourierStatus.RETURN_IN_TRANSIT,
        CourierStatus.RETURNED_TO_ORIGIN,
        CourierStatus.RETURN_COMPLETED,
        CourierStatus.DISPOSED,
    ],
    ISSUE: [CourierStatus.DELIVERY_FAILED],
};
const getStatusConfig = (status) => {
    switch (status) {
        case CourierStatus.BRANCH_ASSIGNED:
            return { label: "BRANCH ASSIGNED", styles: "bg-blue-50 text-blue-600 border-blue-100" };
        case CourierStatus.BOOKED:
            return { label: "BOOKED", styles: "bg-amber-50 text-amber-600 border-amber-100" };
        case CourierStatus.PRICE_ESTIMATED:
            return { label: "PRICE ESTIMATED", styles: "bg-yellow-50 text-yellow-700 border-yellow-100" };
        case CourierStatus.PICKUP_SCHEDULED:
            return { label: "PICKUP SCHEDULED", styles: "bg-cyan-50 text-cyan-600 border-cyan-100" };
        case CourierStatus.PICKUP_RESCHEDULED:
            return { label: "PICKUP RESCHEDULED", styles: "bg-amber-50 text-amber-700 border-amber-100" };
        case CourierStatus.ON_THE_WAY_PICKUP:
            return { label: "ON THE WAY PICKUP", styles: "bg-orange-50 text-orange-600 border-orange-100" };
        case CourierStatus.VERIFIED_ITEM:
            return { label: "VERIFIED ITEM", styles: "bg-teal-50 text-teal-600 border-teal-100" };
        case CourierStatus.ADJUST_ITEM:
            return { label: "ADJUST ITEM", styles: "bg-amber-50 text-amber-700 border-amber-100" };
        case CourierStatus.CONFIRMED_PRICE:
            return { label: "CONFIRMED PRICE", styles: "bg-yellow-50 text-yellow-700 border-yellow-100" };
        case CourierStatus.ADJUSTED_PRICE:
            return { label: "ADJUSTED PRICE", styles: "bg-orange-50 text-orange-700 border-orange-100" };
        case CourierStatus.PENDING_PAYMENT:
            return { label: "PENDING PAYMENT", styles: "bg-rose-50 text-rose-600 border-rose-100" };
        case CourierStatus.CONFIRM_PAYMENT:
            return { label: "CONFIRM PAYMENT", styles: "bg-green-50 text-green-600 border-green-100" };
        case CourierStatus.PICKUP_COMPLETED:
            return { label: "PICKUP COMPLETED", styles: "bg-emerald-50 text-emerald-600 border-emerald-100" };
        case CourierStatus.IN_ORIGIN_WAREHOUSE:
            return { label: "IN ORIGIN WAREHOUSE", styles: "bg-purple-50 text-purple-600 border-purple-100" };
        case CourierStatus.IN_TRANSIT:
            return { label: "IN TRANSIT", styles: "bg-orange-50 text-orange-600 border-orange-100" };
        case CourierStatus.IN_DEST_WAREHOUSE:
            return { label: "IN DEST WAREHOUSE", styles: "bg-violet-50 text-violet-600 border-violet-100" };
        case CourierStatus.OUT_FOR_DELIVERY:
            return { label: "OUT FOR DELIVERY", styles: "bg-orange-50 text-orange-600 border-orange-100" };
        case CourierStatus.DELIVERED_SUCCESS:
            return { label: "DELIVERED", styles: "bg-emerald-50 text-emerald-600 border-emerald-100" };
        case CourierStatus.DELIVERY_FAILED:
            return { label: "DELIVERY FAILED", styles: "bg-rose-50 text-rose-600 border-rose-100" };
        case CourierStatus.RETURN_CREATED:
            return { label: "RETURN CREATED", styles: "bg-pink-50 text-pink-600 border-pink-100" };
        case CourierStatus.RETURN_IN_TRANSIT:
            return { label: "RETURN IN TRANSIT", styles: "bg-pink-50 text-pink-600 border-pink-100" };
        case CourierStatus.RETURNED_TO_ORIGIN:
            return { label: "RETURNED TO ORIGIN", styles: "bg-pink-50 text-pink-600 border-pink-100" };
        case CourierStatus.RETURN_COMPLETED:
            return { label: "RETURN COMPLETED", styles: "bg-emerald-50 text-emerald-600 border-emerald-100" };
        case CourierStatus.DISPOSED:
            return { label: "DISPOSED", styles: "bg-gray-50 text-gray-600 border-gray-100" };
        case CourierStatus.CLOSED:
            return { label: "CLOSED", styles: "bg-slate-50 text-slate-600 border-slate-100" };
        default:
            return { label: status, styles: "bg-slate-50 text-slate-600 border-slate-100" };
    }
};
export const ShipmentListPhasePage = ({ user, phase, title }) => {
    const isCustomer = user.role === UserRole.CUSTOMER;
    const isAdmin = user.role === UserRole.ADMIN;
    const [currentPage, setCurrentPage] = useState(1);
    const [showFilters, setShowFilters] = useState(true);
    const [copiedId, setCopiedId] = useState(null);
    const [filters, setFilters] = useState({
        orderId: "",
        phone: "",
        branch: "",
        serviceType: "",
    });
    const [couriers, setCouriers] = useState([]);
    const [branches, setBranches] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    useEffect(() => {
        const fetchCouriers = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const params = { per_page: 1000 };
                let response;
                try {
                    response = await ShipmentService.getAll(params);
                }
                catch (err) {
                    response = await CourierService.getAll(params);
                }
                if (response.data.success) {
                    const transformedData = response.data.data.map((courier) => ({
                        id: courier.id,
                        trackingId: courier.trackingId,
                        branch: courier.branchName || courier.branch_name || courier.branch?.name || courier.branch || courier.branchId || "N/A",
                        vehicleType: courier.vehicleType || "N/A",
                        sender: courier.sender,
                        receiver: courier.receiver,
                        route: {
                            pickup: courier.sender.address,
                            delivery: courier.receiver.address,
                        },
                        serviceType: courier.serviceType || "Standard",
                        product: {
                            category: courier.details.type,
                            weight: courier.actualWeight || courier.details.weight || "N/A",
                            dimensions: courier.details.dimensions || "N/A",
                        },
                        fee: courier.pricing.total,
                        status: courier.status,
                        bookingDate: courier.bookingDate,
                        eta: courier.eta,
                        pickupWindow: courier.pickupWindow,
                        actualWeight: courier.actualWeight,
                        paymentMethod: courier.paymentMethod,
                        paymentStatus: courier.paymentStatus,
                    }));
                    setCouriers(transformedData);
                }
                else {
                    setError("Failed to load shipments");
                }
            }
            catch (err) {
                console.error("Error fetching shipments:", err);
                setError(err.response?.data?.message || "Failed to load shipments");
            }
            finally {
                setIsLoading(false);
            }
        };
        fetchCouriers();
    }, [user]);
    useEffect(() => {
        const fetchBranches = async () => {
            try {
                const response = await BranchService.getAll();
                if (response.data.success || response.data.data) {
                    setBranches(response.data.data || response.data);
                }
            }
            catch (err) {
                console.error("Error fetching branches:", err);
            }
        };
        if (isAdmin)
            fetchBranches();
    }, [isAdmin]);
    useEffect(() => setCurrentPage(1), [phase]);
    // (Booked-specific vehicle fetching moved to `ShipmentsBooked.tsx`)
    const handleCopy = (id) => {
        navigator.clipboard.writeText(id);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    };
    const resetFilters = (e) => {
        e?.stopPropagation();
        setFilters({ orderId: "", phone: "", branch: "", serviceType: "" });
    };
    const filteredByPhase = useMemo(() => {
        const allowed = phaseToStatuses[phase];
        return couriers.filter((item) => allowed.includes(item.status));
    }, [couriers, phase]);
    const finalData = useMemo(() => {
        return filteredByPhase.filter((item) => {
            return (item.id.toLowerCase().includes(filters.orderId.toLowerCase()) &&
                (isCustomer ||
                    item.sender.phone.includes(filters.phone) ||
                    item.receiver.phone.includes(filters.phone)) &&
                (user.role === UserRole.AGENT ||
                    user.role === UserRole.CUSTOMER ||
                    filters.branch === "" ||
                    String(item.branch).toLowerCase() === String(filters.branch).toLowerCase()) &&
                (filters.serviceType === "" || item.serviceType.toLowerCase() === filters.serviceType.toLowerCase()));
        });
    }, [filteredByPhase, filters, user, isCustomer]);
    const itemsPerPage = 10;
    const totalPages = Math.ceil(finalData.length / itemsPerPage);
    const paginatedData = finalData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
    // (Booked-specific selection state moved to `ShipmentsBooked.tsx`)
    return (_jsxs("div", { className: "space-y-6 animate-in fade-in duration-500", children: [_jsx("div", { className: "flex items-center justify-between", children: _jsx("h1", { className: "text-2xl font-black text-slate-900 tracking-tight", children: title }) }), _jsxs("section", { className: "bg-white rounded-[24px] border border-slate-200 shadow-sm overflow-hidden transition-all", children: [_jsxs("div", { className: "p-4 px-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between", children: [_jsxs("div", { className: "flex items-center gap-2 cursor-pointer group", onClick: () => setShowFilters(!showFilters), children: [_jsx(Filter, { size: 16, className: "text-slate-400 group-hover:text-slate-600 transition-colors" }), _jsx("span", { className: "font-bold text-slate-700 text-sm uppercase tracking-wider", children: "Filters" }), _jsx(ChevronDown, { size: 18, className: `text-slate-400 transition-transform duration-300 ${showFilters ? "rotate-180" : ""}` })] }), showFilters && (_jsxs("button", { onClick: resetFilters, className: "flex items-center gap-2 text-slate-400 hover:text-[#f97316] text-xs font-bold transition-all px-3 py-1.5 hover:bg-orange-50 rounded-lg group", title: "Reset Filters", children: [_jsx(RotateCcw, { size: 14, className: "group-active:rotate-180 transition-transform" }), "Reset All"] }))] }), showFilters && (_jsxs("div", { className: "p-6 flex flex-col md:flex-row flex-wrap gap-6 animate-in slide-in-from-top-2 duration-200", children: [_jsxs("div", { className: "space-y-2 flex-1 min-w-[280px]", children: [_jsx("label", { className: "text-sm font-bold text-slate-700 ml-1", children: "Tracking ID" }), _jsxs("div", { className: "relative", children: [_jsx(Search, { size: 16, className: "absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" }), _jsx("input", { type: "text", placeholder: "CX-88...", value: filters.orderId, onChange: (e) => {
                                                    setFilters({ ...filters, orderId: e.target.value });
                                                    setCurrentPage(1);
                                                }, className: "w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500/40 transition-all font-semibold text-slate-900" })] })] }), !isCustomer && (_jsxs("div", { className: "space-y-2 flex-1 min-w-[280px]", children: [_jsx("label", { className: "text-sm font-bold text-slate-700 ml-1", children: "Phone Number" }), _jsxs("div", { className: "relative", children: [_jsx(Phone, { size: 16, className: "absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" }), _jsx("input", { type: "text", placeholder: "Search phone...", value: filters.phone, onChange: (e) => {
                                                    setFilters({ ...filters, phone: e.target.value });
                                                    setCurrentPage(1);
                                                }, className: "w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500/40 transition-all font-semibold text-slate-900" })] })] })), user.role === UserRole.ADMIN && (_jsxs("div", { className: "space-y-2 flex-1 min-w-[280px]", children: [_jsx("label", { className: "text-sm font-bold text-slate-700 ml-1", children: "Branch" }), _jsxs("div", { className: "relative", children: [_jsx(MapPin, { size: 16, className: "absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" }), _jsxs("select", { "aria-label": "Filter by branch", value: filters.branch, onChange: (e) => {
                                                    setFilters({ ...filters, branch: e.target.value });
                                                    setCurrentPage(1);
                                                }, className: "w-full pl-11 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500/40 transition-all font-semibold text-slate-900 appearance-none cursor-pointer", children: [_jsx("option", { value: "", children: "All Branches" }), branches.map((branch) => (_jsx("option", { value: branch.name || branch.branch_code, children: branch.name || branch.branch_code }, branch.id || branch.branch_id)))] }), _jsx(ChevronDown, { size: 14, className: "absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" })] })] }))] }))] }), _jsxs("section", { className: "bg-white rounded-[32px] border border-slate-200 shadow-sm overflow-hidden flex flex-col min-h-[600px]", children: [_jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "w-full text-left border-collapse min-w-[1500px]", children: [_jsx("thead", { children: _jsxs("tr", { className: "bg-slate-50/80 border-b border-slate-100", children: [_jsx("th", { className: "px-4 py-5 text-[10px] font-bold text-slate-500", children: "Shipment ID" }), !isCustomer && (_jsx("th", { className: "px-4 py-5 text-[10px] font-bold text-slate-500", children: "Branch" })), !isCustomer && (_jsx("th", { className: "px-4 py-5 text-[10px] font-bold text-slate-500", children: "Fleet" })), _jsx("th", { className: "px-4 py-5 text-[10px] font-bold text-slate-500", children: "Pickup address" }), _jsx("th", { className: "px-4 py-5 text-[10px] font-bold text-slate-500", children: "Delivery address" }), _jsx("th", { className: "px-4 py-4 text-xs font-bold text-slate-500 text-center", children: _jsxs("div", { className: "flex items-center justify-center gap-1.5", children: [_jsx(Box, { size: 14 }), "Weight"] }) }), _jsx("th", { className: "px-4 py-4 text-xs font-bold text-slate-500 text-center", children: _jsxs("div", { className: "flex items-center justify-center gap-1.5", children: [_jsx(Box, { size: 14 }), "Dimensions"] }) }), _jsx("th", { className: "px-4 py-5 text-[10px] font-bold text-slate-500 text-right", children: "Fee" }), _jsx("th", { className: "px-4 py-5 text-[10px] font-bold text-slate-500 text-center", children: "Status" })] }) }), _jsx("tbody", { className: "divide-y divide-slate-100", children: isLoading ? (_jsx("tr", { children: _jsx("td", { colSpan: isCustomer ? 7 : 9, className: "px-6 py-20 text-center", children: _jsxs("div", { className: "flex flex-col items-center justify-center gap-4", children: [_jsx(Loader2, { size: 32, className: "animate-spin text-[#f97316]" }), _jsx("p", { className: "text-sm font-semibold text-slate-500", children: "Loading shipments..." })] }) }) })) : error ? (_jsx("tr", { children: _jsx("td", { colSpan: isCustomer ? 7 : 9, className: "px-6 py-20 text-center", children: _jsxs("div", { className: "flex flex-col items-center justify-center gap-4", children: [_jsx(XCircle, { size: 32, className: "text-rose-500" }), _jsx("p", { className: "text-sm font-semibold text-slate-700", children: error }), _jsx("button", { onClick: () => window.location.reload(), className: "px-4 py-2 bg-[#f97316] text-white rounded-lg font-bold text-sm hover:bg-[#ea580c] transition-all", children: "Retry" })] }) }) })) : paginatedData.length > 0 ? (paginatedData.map((row) => {
                                        const statusInfo = getStatusConfig(row.status);
                                        return (_jsxs("tr", { className: "hover:bg-slate-50/50 transition-colors group", children: [_jsx("td", { className: "px-4 py-5", children: _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "text-sm font-black text-slate-900 leading-none", children: row.id }), _jsx("button", { onClick: () => handleCopy(row.id), className: "p-1.5 text-slate-300 hover:text-orange-600 transition-all hover:bg-orange-50 rounded-lg", title: "Copy ID", "aria-label": "Copy shipment id", children: copiedId === row.id ? (_jsx(ClipboardCheck, { size: 14, className: "text-emerald-500" })) : (_jsx(Copy, { size: 14 })) })] }) }), !isCustomer && (_jsx("td", { className: "px-4 py-5", children: _jsx("p", { className: "text-sm font-bold text-slate-900 leading-none whitespace-nowrap", children: row.branch }) })), !isCustomer && (_jsx("td", { className: "px-4 py-5", children: _jsx("p", { className: "text-xs font-semibold text-slate-400 whitespace-nowrap", children: row.vehicleType }) })), _jsx("td", { className: "px-4 py-5 max-w-[200px]", children: _jsx("p", { className: "text-xs font-bold text-slate-900 truncate", title: row.route.pickup, children: row.route.pickup }) }), _jsx("td", { className: "px-4 py-5 max-w-[200px]", children: _jsx("p", { className: "text-xs font-bold text-slate-900 truncate", title: row.route.delivery, children: row.route.delivery }) }), _jsx("td", { className: "px-4 py-5 text-center", children: _jsx("p", { className: "text-sm font-bold text-slate-900 whitespace-nowrap", children: row.actualWeight || row.product.weight }) }), _jsx("td", { className: "px-4 py-5 text-center", children: _jsx("p", { className: "text-[10px] text-slate-400 font-medium whitespace-nowrap", children: row.product.dimensions }) }), _jsxs("td", { className: "px-4 py-5 text-right", children: [_jsxs("p", { className: "text-sm font-black text-slate-900 whitespace-nowrap", children: ["$", (row.fee / 25000).toFixed(2)] }), row.paymentMethod && (_jsx("p", { className: "text-[10px] text-slate-400 font-medium", children: row.paymentMethod }))] }), _jsx("td", { className: "px-4 py-5 text-center", children: _jsx("span", { className: `inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold border whitespace-nowrap ${statusInfo.styles}`, children: statusInfo.label }) })] }, row.id));
                                    })) : (_jsx("tr", { children: _jsx("td", { colSpan: isCustomer ? 7 : 9, className: "py-32 text-center", children: _jsxs("div", { className: "flex flex-col items-center gap-4 text-slate-300", children: [_jsx(Box, { size: 64, strokeWidth: 1 }), _jsxs("div", { className: "space-y-1", children: [_jsx("p", { className: "text-lg font-black text-slate-400", children: "No shipments found" }), _jsx("p", { className: "text-sm font-medium", children: "Try adjusting your filters." })] })] }) }) })) })] }) }), _jsxs("div", { className: "px-6 py-5 bg-slate-50/50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 mt-auto", children: [_jsxs("p", { className: "text-xs font-bold text-slate-500", children: ["Showing", " ", _jsxs("span", { className: "text-slate-900 font-black", children: [finalData.length > 0 ? Math.min(finalData.length, (currentPage - 1) * itemsPerPage + 1) : 0, "-", Math.min(finalData.length, currentPage * itemsPerPage)] }), " ", "of ", _jsx("span", { className: "text-slate-900 font-black", children: finalData.length }), " shipments"] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("button", { "aria-label": "Previous page", disabled: currentPage === 1, onClick: () => setCurrentPage((prev) => Math.max(1, prev - 1)), className: "p-2.5 border border-slate-200 rounded-xl hover:bg-white disabled:opacity-30 transition-all shadow-sm bg-white text-slate-600", children: _jsx(ChevronLeft, { size: 16 }) }), _jsx("div", { className: "flex items-center gap-1.5", children: Array.from({ length: totalPages }).map((_, i) => (_jsx("button", { onClick: () => setCurrentPage(i + 1), className: `w-9 h-9 rounded-xl text-xs font-black transition-all border ${currentPage === i + 1
                                                ? "bg-slate-900 text-white shadow-lg border-slate-900"
                                                : "bg-white text-slate-400 border-slate-200 hover:text-slate-900 hover:border-slate-400"}`, "aria-label": `Page ${i + 1}`, children: i + 1 }, i))) }), _jsx("button", { "aria-label": "Next page", disabled: currentPage === totalPages || totalPages === 0, onClick: () => setCurrentPage((prev) => Math.min(totalPages, prev + 1)), className: "p-2.5 border border-slate-200 rounded-xl hover:bg-white disabled:opacity-30 transition-all shadow-sm bg-white text-slate-600", children: _jsx(ChevronRight, { size: 16 }) })] })] })] })] }));
};
