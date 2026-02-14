import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from "react";
import { CourierStatus, UserRole } from "../types";
import { Search, Filter, Copy, MapPin, ChevronLeft, ChevronRight, RotateCcw, Box, ClipboardCheck, ChevronDown, Loader2, XCircle, Truck, } from "lucide-react";
import { CourierService, ShipmentService, BranchService } from "../services/api";
const returnTabToStatuses = {
    CREATED_RETURN: [CourierStatus.RETURN_CREATED],
    IN_TRANSIT_RETURN: [CourierStatus.RETURN_IN_TRANSIT, CourierStatus.RETURNED_TO_ORIGIN],
    COMPLETED_RETURN: [CourierStatus.RETURN_COMPLETED, CourierStatus.DISPOSED],
};
const getStatusConfig = (status) => {
    switch (status) {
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
        default:
            return { label: status, styles: "bg-slate-50 text-slate-600 border-slate-100" };
    }
};
const formatDateTime = (value) => {
    if (!value)
        return "—";
    const d = new Date(value);
    if (Number.isNaN(d.getTime()))
        return "—";
    return d.toLocaleString();
};
const formatMoney = (value) => {
    if (value == null)
        return "—";
    return `$${(value / 25000).toFixed(2)}`;
};
const calculateVolume = (dimensions) => {
    if (!dimensions || dimensions === "—")
        return "—";
    const match = dimensions.match(/(\d+)\s*x\s*(\d+)\s*x\s*(\d+)/i);
    if (!match)
        return "—";
    const l = parseFloat(match[1]);
    const w = parseFloat(match[2]);
    const h = parseFloat(match[3]);
    if (Number.isNaN(l) || Number.isNaN(w) || Number.isNaN(h))
        return "—";
    return ((l * w * h) / 1000000).toFixed(4);
};
const CompletedReturnDetail = ({ shipment, branches, onBack, onMoveToClose }) => {
    const trackingId = shipment.trackingId || shipment.id;
    const createdAt = shipment.bookingDate;
    const updatedAt = shipment.updatedAt || shipment.updated_at || shipment.updateAt || null;
    const serviceType = shipment.serviceType || "Standard";
    const sender = shipment.sender || {};
    const receiver = shipment.receiver || {};
    const goodsType = shipment.product?.category || shipment.details?.type || "—";
    const declaredValue = shipment.declaredValue || shipment.details?.declared_value || null;
    const pickupBranchId = shipment.branch_id || shipment.branchId || shipment.branch || null;
    const pickupBranchObj = branches.find((b) => (b.id || b.branch_id)?.toString() === pickupBranchId?.toString());
    const pickupBranchLabel = pickupBranchObj?.name || pickupBranchObj?.branch_code || pickupBranchId || "—";
    const estimatedDimensions = shipment.product?.dimensions || shipment.details?.dimensions || "—";
    const estimatedWeight = shipment.product?.weight || shipment.details?.weight || shipment.actualWeight || "—";
    const estimatedVolume = calculateVolume(estimatedDimensions);
    const actualDimensions = shipment.details?.actual_dimensions || shipment.actualDimensions || "—";
    const actualWeight = shipment.actualWeight || shipment.details?.actual_weight || "—";
    const actualVolume = calculateVolume(actualDimensions);
    const estimatedCharge = shipment.fee ?? shipment.pricing?.total ?? null;
    const actualCharge = shipment.actualFee || shipment.pricing?.adjusted_total || shipment.pricing?.total || estimatedCharge || null;
    const [hasAllDocuments, setHasAllDocuments] = useState(false);
    const [customerReceived, setCustomerReceived] = useState(false);
    const canMoveToClose = hasAllDocuments && customerReceived;
    const handleMoveToClose = () => {
        if (!canMoveToClose)
            return;
        alert("Move to Close (demo): Status → CLOSED. Navigating to Delivered page.");
        onMoveToClose();
    };
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex items-center justify-between gap-4", children: [_jsx("button", { type: "button", onClick: onBack, className: "inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100", children: "\u2190 Back to list" }), _jsx("span", { className: "text-xs font-semibold text-slate-400", children: "Completed return detail" })] }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-3 gap-4", children: [_jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm", children: [_jsx("div", { className: "flex items-center justify-between mb-3", children: _jsx("span", { className: "text-xs font-bold text-slate-500 tracking-wide", children: "Shipment Summary" }) }), _jsxs("div", { className: "space-y-2", children: [_jsxs("div", { className: "flex items-center justify-between gap-2", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide", children: "Tracking Id" }), _jsx("p", { className: "text-sm font-black text-slate-900", children: trackingId })] }), _jsx("button", { type: "button", onClick: () => navigator.clipboard.writeText(trackingId), className: "inline-flex items-center px-2 py-1 rounded-lg border border-slate-200 text-[10px] font-semibold text-slate-500 hover:bg-slate-50", children: "Copy" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs text-slate-600 mt-2", children: [_jsxs("div", { children: [_jsx("p", { className: "font-semibold text-slate-400 mb-0.5", children: "Created At" }), _jsx("p", { className: "font-medium", children: formatDateTime(createdAt) })] }), _jsxs("div", { children: [_jsx("p", { className: "font-semibold text-slate-400 mb-0.5", children: "Last Update" }), _jsx("p", { className: "font-medium", children: formatDateTime(updatedAt) })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs text-slate-600 mt-2", children: [_jsxs("div", { className: "min-w-0", children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide mb-0.5", children: "Service Type" }), _jsx("span", { className: "px-2 py-1 rounded-full text-[11px] font-semibold bg-slate-900 text-white", children: serviceType })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide mb-0.5", children: "Status" }), _jsx("span", { className: "inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100", children: "Completed return" })] })] }), _jsxs("div", { className: "mt-3 grid grid-cols-2 gap-3 text-sm", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Estimated Charge" }), _jsx("p", { className: "text-base font-black text-slate-900", children: formatMoney(estimatedCharge) })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Actual Charge" }), _jsx("p", { className: "text-base font-black text-slate-900", children: formatMoney(actualCharge) })] })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Sender" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: sender.name || "—" }), _jsx("p", { className: "text-xs text-slate-600", children: sender.phone || "—" }), _jsx("p", { className: "text-xs text-slate-500 mt-1 line-clamp-2", children: sender.address || "—" })] }), _jsxs("div", { className: "border-t border-slate-100 pt-3", children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Receiver" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: receiver.name || "—" }), _jsx("p", { className: "text-xs text-slate-600", children: receiver.phone || "—" }), _jsx("p", { className: "text-xs text-slate-500 mt-1 line-clamp-2", children: receiver.address || "—" })] }), _jsxs("div", { className: "border-t border-slate-100 pt-3 grid grid-cols-2 gap-3 text-xs", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Pickup Branch" }), _jsx("p", { className: "font-medium text-slate-700", children: pickupBranchLabel })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Delivery Branch" }), _jsx("p", { className: "font-medium text-slate-500", children: "\u2014" })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-3", children: [_jsx("div", { className: "flex items-center justify-between mb-2", children: _jsx("p", { className: "text-[11px] font-semibold text-slate-400", children: "Parcel Info" }) }), _jsxs("div", { className: "space-y-2 text-xs text-slate-700", children: [_jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsx("span", { className: "font-semibold text-slate-500", children: "Goods Type" }), _jsx("span", { className: "font-bold text-slate-900", children: goodsType })] }), _jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsx("span", { className: "font-semibold text-slate-500", children: "Declared Value" }), _jsx("span", { className: "font-bold text-slate-900", children: declaredValue != null ? `${declaredValue} VND` : "—" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 pt-2 text-[11px]", children: [_jsxs("div", { className: "space-y-1", children: [_jsx("p", { className: "font-semibold text-slate-400", children: "Est. Volume (m\u00B3)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: estimatedVolume }), _jsx("p", { className: "font-semibold text-slate-400", children: "Est. Dimensions (L x W x H)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: estimatedDimensions }), _jsx("p", { className: "font-semibold text-slate-400", children: "Est. Weight" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: estimatedWeight })] }), _jsxs("div", { className: "space-y-1", children: [_jsx("p", { className: "font-semibold text-slate-400", children: "Actual Volume (m\u00B3)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: actualVolume }), _jsx("p", { className: "font-semibold text-slate-400", children: "Actual Dimensions (L x W x H)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: actualDimensions }), _jsx("p", { className: "font-semibold text-slate-400", children: "Actual Weight" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: actualWeight })] })] })] })] })] }), _jsx("div", { className: "space-y-4", children: _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm", children: [_jsxs("div", { className: "flex items-center justify-between mb-3", children: [_jsx("h2", { className: "text-sm font-bold text-slate-900", children: "Reconciliation checkpoint" }), _jsxs("span", { className: "text-[11px] font-semibold text-slate-400", children: ["ID: ", trackingId] })] }), _jsxs("div", { className: "space-y-3", children: [_jsxs("label", { className: "flex items-center gap-3 p-3 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: hasAllDocuments, onChange: (e) => setHasAllDocuments(e.target.checked), className: "w-4 h-4" }), _jsx("span", { className: "text-sm font-semibold text-slate-700", children: "All documents received" })] }), _jsxs("label", { className: "flex items-center gap-3 p-3 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: customerReceived, onChange: (e) => setCustomerReceived(e.target.checked), className: "w-4 h-4" }), _jsx("span", { className: "text-sm font-semibold text-slate-700", children: "Customer has received the goods" })] }), _jsx("div", { className: "flex justify-end pt-2", children: _jsx("button", { type: "button", disabled: !canMoveToClose, onClick: handleMoveToClose, className: "inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold border transition-colors disabled:opacity-40 disabled:cursor-not-allowed bg-slate-900 border-slate-900 text-white hover:bg-slate-800", children: "Move to Close" }) })] })] }) })] }));
};
const CreatedReturnDetail = ({ shipment, branches, onBack, onMoveToInTransitReturn, }) => {
    const trackingId = shipment.trackingId || shipment.id;
    const createdAt = shipment.bookingDate;
    const updatedAt = shipment.updatedAt || shipment.updated_at || shipment.updateAt || null;
    const serviceType = shipment.serviceType || "Standard";
    const sender = shipment.sender || {};
    const receiver = shipment.receiver || {};
    const goodsType = shipment.product?.category || shipment.details?.type || "—";
    const declaredValue = shipment.declaredValue || shipment.details?.declared_value || null;
    const pickupBranchId = shipment.branch_id || shipment.branchId || shipment.branch || null;
    const pickupBranchObj = branches.find((b) => (b.id || b.branch_id)?.toString() === pickupBranchId?.toString());
    const pickupBranchLabel = pickupBranchObj?.name || pickupBranchObj?.branch_code || pickupBranchId || "—";
    const estimatedDimensions = shipment.product?.dimensions || shipment.details?.dimensions || "—";
    const estimatedWeight = shipment.product?.weight || shipment.details?.weight || shipment.actualWeight || "—";
    const estimatedVolume = calculateVolume(estimatedDimensions);
    const actualDimensions = shipment.details?.actual_dimensions || shipment.actualDimensions || "—";
    const actualWeight = shipment.actualWeight || shipment.details?.actual_weight || "—";
    const actualVolume = calculateVolume(actualDimensions);
    const estimatedCharge = shipment.fee ?? shipment.pricing?.total ?? null;
    const actualCharge = shipment.actualFee || shipment.pricing?.adjusted_total || shipment.pricing?.total || estimatedCharge || null;
    const [sealIntact, setSealIntact] = useState(false);
    const [packed, setPacked] = useState(false);
    const [routeLabeled, setRouteLabeled] = useState(false);
    const allChecked = sealIntact && packed && routeLabeled;
    const handleMoveToInTransitReturn = () => {
        if (!allChecked)
            return;
        alert("Move to in transit return (demo): Status → RETURN_IN_TRANSIT. Switching to In transit return tab.");
        onMoveToInTransitReturn();
    };
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex items-center justify-between gap-4", children: [_jsx("button", { type: "button", onClick: onBack, className: "inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100", children: "\u2190 Back to list" }), _jsx("span", { className: "text-xs font-semibold text-slate-400", children: "Created return detail" })] }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-3 gap-4", children: [_jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm", children: [_jsx("div", { className: "flex items-center justify-between mb-3", children: _jsx("span", { className: "text-xs font-bold text-slate-500 tracking-wide", children: "Shipment Summary" }) }), _jsxs("div", { className: "space-y-2", children: [_jsxs("div", { className: "flex items-center justify-between gap-2", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide", children: "Tracking Id" }), _jsx("p", { className: "text-sm font-black text-slate-900", children: trackingId })] }), _jsx("button", { type: "button", onClick: () => navigator.clipboard.writeText(trackingId), className: "inline-flex items-center px-2 py-1 rounded-lg border border-slate-200 text-[10px] font-semibold text-slate-500 hover:bg-slate-50", children: "Copy" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs text-slate-600 mt-2", children: [_jsxs("div", { children: [_jsx("p", { className: "font-semibold text-slate-400 mb-0.5", children: "Created At" }), _jsx("p", { className: "font-medium", children: formatDateTime(createdAt) })] }), _jsxs("div", { children: [_jsx("p", { className: "font-semibold text-slate-400 mb-0.5", children: "Last Update" }), _jsx("p", { className: "font-medium", children: formatDateTime(updatedAt) })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs text-slate-600 mt-2", children: [_jsxs("div", { className: "min-w-0", children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide mb-0.5", children: "Service Type" }), _jsx("span", { className: "px-2 py-1 rounded-full text-[11px] font-semibold bg-slate-900 text-white", children: serviceType })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide mb-0.5", children: "Status" }), _jsx("span", { className: "inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold bg-pink-50 text-pink-700 border border-pink-100", children: "Created return" })] })] }), _jsxs("div", { className: "mt-3 grid grid-cols-2 gap-3 text-sm", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Estimated Charge" }), _jsx("p", { className: "text-base font-black text-slate-900", children: formatMoney(estimatedCharge) })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Actual Charge" }), _jsx("p", { className: "text-base font-black text-slate-900", children: formatMoney(actualCharge) })] })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Sender" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: sender.name || "—" }), _jsx("p", { className: "text-xs text-slate-600", children: sender.phone || "—" }), _jsx("p", { className: "text-xs text-slate-500 mt-1 line-clamp-2", children: sender.address || "—" })] }), _jsxs("div", { className: "border-t border-slate-100 pt-3", children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Receiver" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: receiver.name || "—" }), _jsx("p", { className: "text-xs text-slate-600", children: receiver.phone || "—" }), _jsx("p", { className: "text-xs text-slate-500 mt-1 line-clamp-2", children: receiver.address || "—" })] }), _jsxs("div", { className: "border-t border-slate-100 pt-3 grid grid-cols-2 gap-3 text-xs", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Pickup Branch" }), _jsx("p", { className: "font-medium text-slate-700", children: pickupBranchLabel })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Delivery Branch" }), _jsx("p", { className: "font-medium text-slate-500", children: "\u2014" })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-3", children: [_jsx("div", { className: "flex items-center justify-between mb-2", children: _jsx("p", { className: "text-[11px] font-semibold text-slate-400", children: "Parcel Info" }) }), _jsxs("div", { className: "space-y-2 text-xs text-slate-700", children: [_jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsx("span", { className: "font-semibold text-slate-500", children: "Goods Type" }), _jsx("span", { className: "font-bold text-slate-900", children: goodsType })] }), _jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsx("span", { className: "font-semibold text-slate-500", children: "Declared Value" }), _jsx("span", { className: "font-bold text-slate-900", children: declaredValue != null ? `${declaredValue} VND` : "—" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 pt-2 text-[11px]", children: [_jsxs("div", { className: "space-y-1", children: [_jsx("p", { className: "font-semibold text-slate-400", children: "Est. Volume (m\u00B3)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: estimatedVolume }), _jsx("p", { className: "font-semibold text-slate-400", children: "Est. Dimensions (L x W x H)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: estimatedDimensions }), _jsx("p", { className: "font-semibold text-slate-400", children: "Est. Weight" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: estimatedWeight })] }), _jsxs("div", { className: "space-y-1", children: [_jsx("p", { className: "font-semibold text-slate-400", children: "Actual Volume (m\u00B3)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: actualVolume }), _jsx("p", { className: "font-semibold text-slate-400", children: "Actual Dimensions (L x W x H)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: actualDimensions }), _jsx("p", { className: "font-semibold text-slate-400", children: "Actual Weight" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: actualWeight })] })] })] })] })] }), _jsx("div", { className: "space-y-4", children: _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm", children: [_jsxs("div", { className: "flex items-center justify-between mb-3", children: [_jsx("h2", { className: "text-sm font-bold text-slate-900", children: "Reconciliation checkpoint" }), _jsxs("span", { className: "text-[11px] font-semibold text-slate-400", children: ["ID: ", trackingId] })] }), _jsxs("div", { className: "space-y-3", children: [_jsxs("label", { className: "flex items-center gap-3 p-3 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: sealIntact, onChange: (e) => setSealIntact(e.target.checked), className: "w-4 h-4" }), _jsx("span", { className: "text-sm font-semibold text-slate-700", children: "Package intact and sealed" })] }), _jsxs("label", { className: "flex items-center gap-3 p-3 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: packed, onChange: (e) => setPacked(e.target.checked), className: "w-4 h-4" }), _jsx("span", { className: "text-sm font-semibold text-slate-700", children: "Bagged and packaged" })] }), _jsxs("label", { className: "flex items-center gap-3 p-3 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: routeLabeled, onChange: (e) => setRouteLabeled(e.target.checked), className: "w-4 h-4" }), _jsx("span", { className: "text-sm font-semibold text-slate-700", children: "Route label applied" })] }), _jsx("div", { className: "flex justify-end pt-2", children: _jsx("button", { type: "button", disabled: !allChecked, onClick: handleMoveToInTransitReturn, className: "inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold border transition-colors disabled:opacity-40 disabled:cursor-not-allowed bg-slate-900 border-slate-900 text-white hover:bg-slate-800", children: "Move to in transit return" }) })] })] }) })] }));
};
const InTransitReturnDetail = ({ shipment, branches, onBack, onMoveToIssue, onMoveToCompletedReturn, }) => {
    const trackingId = shipment.trackingId || shipment.id;
    const createdAt = shipment.bookingDate;
    const updatedAt = shipment.updatedAt || shipment.updated_at || shipment.updateAt || null;
    const serviceType = shipment.serviceType || "Standard";
    const sender = shipment.sender || {};
    const receiver = shipment.receiver || {};
    const goodsType = shipment.product?.category || shipment.details?.type || "—";
    const declaredValue = shipment.declaredValue || shipment.details?.declared_value || null;
    const pickupBranchId = shipment.branch_id || shipment.branchId || shipment.branch || null;
    const pickupBranchObj = branches.find((b) => (b.id || b.branch_id)?.toString() === pickupBranchId?.toString());
    const pickupBranchLabel = pickupBranchObj?.name || pickupBranchObj?.branch_code || pickupBranchId || "—";
    const estimatedDimensions = shipment.product?.dimensions || shipment.details?.dimensions || "—";
    const estimatedWeight = shipment.product?.weight || shipment.details?.weight || shipment.actualWeight || "—";
    const estimatedVolume = calculateVolume(estimatedDimensions);
    const actualDimensions = shipment.details?.actual_dimensions || shipment.actualDimensions || "—";
    const actualWeight = shipment.actualWeight || shipment.details?.actual_weight || "—";
    const actualVolume = calculateVolume(actualDimensions);
    const estimatedCharge = shipment.fee ?? shipment.pricing?.total ?? null;
    const actualCharge = shipment.actualFee || shipment.pricing?.adjusted_total || shipment.pricing?.total || estimatedCharge || null;
    const [dispatchReceived, setDispatchReceived] = useState(false);
    const [dispatchEnoughQty, setDispatchEnoughQty] = useState(false);
    const [dispatchSigned, setDispatchSigned] = useState(false);
    const [trackingChangeVehicle, setTrackingChangeVehicle] = useState(false);
    const [trackingDelayAccident, setTrackingDelayAccident] = useState(false);
    const [trackingDamaged, setTrackingDamaged] = useState(false);
    const [arriveHandedOver, setArriveHandedOver] = useState(false);
    const [arriveEnoughQty, setArriveEnoughQty] = useState(false);
    const [arriveSigned, setArriveSigned] = useState(false);
    const canMoveToIssue = trackingChangeVehicle || trackingDelayAccident || trackingDamaged;
    const canMoveToCompletedReturn = dispatchReceived && dispatchEnoughQty && dispatchSigned && arriveHandedOver && arriveEnoughQty && arriveSigned;
    const handleMoveToIssue = () => {
        if (!canMoveToIssue)
            return;
        alert("Move to Issue (demo): Status → DELIVERY_FAILED. Switching to Issue page.");
        onMoveToIssue();
    };
    const handleMoveToCompletedReturn = () => {
        if (!canMoveToCompletedReturn)
            return;
        alert("Move to completed return (demo): Status → RETURN_COMPLETED. Switching to Completed return tab.");
        onMoveToCompletedReturn();
    };
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex items-center justify-between gap-4", children: [_jsx("button", { type: "button", onClick: onBack, className: "inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100", children: "\u2190 Back to list" }), _jsx("span", { className: "text-xs font-semibold text-slate-400", children: "Intransit return detail" })] }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-3 gap-4", children: [_jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm", children: [_jsx("div", { className: "flex items-center justify-between mb-3", children: _jsx("span", { className: "text-xs font-bold text-slate-500 tracking-wide", children: "Shipment Summary" }) }), _jsxs("div", { className: "space-y-2", children: [_jsxs("div", { className: "flex items-center justify-between gap-2", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide", children: "Tracking Id" }), _jsx("p", { className: "text-sm font-black text-slate-900", children: trackingId })] }), _jsx("button", { type: "button", onClick: () => navigator.clipboard.writeText(trackingId), className: "inline-flex items-center px-2 py-1 rounded-lg border border-slate-200 text-[10px] font-semibold text-slate-500 hover:bg-slate-50", children: "Copy" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs text-slate-600 mt-2", children: [_jsxs("div", { children: [_jsx("p", { className: "font-semibold text-slate-400 mb-0.5", children: "Created At" }), _jsx("p", { className: "font-medium", children: formatDateTime(createdAt) })] }), _jsxs("div", { children: [_jsx("p", { className: "font-semibold text-slate-400 mb-0.5", children: "Last Update" }), _jsx("p", { className: "font-medium", children: formatDateTime(updatedAt) })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs text-slate-600 mt-2", children: [_jsxs("div", { className: "min-w-0", children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide mb-0.5", children: "Service Type" }), _jsx("span", { className: "px-2 py-1 rounded-full text-[11px] font-semibold bg-slate-900 text-white", children: serviceType })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide mb-0.5", children: "Status" }), _jsx("span", { className: "inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold bg-pink-50 text-pink-700 border border-pink-100", children: "Intransit return" })] })] }), _jsxs("div", { className: "mt-3 grid grid-cols-2 gap-3 text-sm", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Estimated Charge" }), _jsx("p", { className: "text-base font-black text-slate-900", children: formatMoney(estimatedCharge) })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Actual Charge" }), _jsx("p", { className: "text-base font-black text-slate-900", children: formatMoney(actualCharge) })] })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Sender" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: sender.name || "—" }), _jsx("p", { className: "text-xs text-slate-600", children: sender.phone || "—" }), _jsx("p", { className: "text-xs text-slate-500 mt-1 line-clamp-2", children: sender.address || "—" })] }), _jsxs("div", { className: "border-t border-slate-100 pt-3", children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Receiver" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: receiver.name || "—" }), _jsx("p", { className: "text-xs text-slate-600", children: receiver.phone || "—" }), _jsx("p", { className: "text-xs text-slate-500 mt-1 line-clamp-2", children: receiver.address || "—" })] }), _jsxs("div", { className: "border-t border-slate-100 pt-3 grid grid-cols-2 gap-3 text-xs", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Pickup Branch" }), _jsx("p", { className: "font-medium text-slate-700", children: pickupBranchLabel })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Delivery Branch" }), _jsx("p", { className: "font-medium text-slate-500", children: "\u2014" })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-3", children: [_jsx("div", { className: "flex items-center justify-between mb-2", children: _jsx("p", { className: "text-[11px] font-semibold text-slate-400", children: "Parcel Info" }) }), _jsxs("div", { className: "space-y-2 text-xs text-slate-700", children: [_jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsx("span", { className: "font-semibold text-slate-500", children: "Goods Type" }), _jsx("span", { className: "font-bold text-slate-900", children: goodsType })] }), _jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsx("span", { className: "font-semibold text-slate-500", children: "Declared Value" }), _jsx("span", { className: "font-bold text-slate-900", children: declaredValue != null ? `${declaredValue} VND` : "—" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 pt-2 text-[11px]", children: [_jsxs("div", { className: "space-y-1", children: [_jsx("p", { className: "font-semibold text-slate-400", children: "Est. Volume (m\u00B3)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: estimatedVolume }), _jsx("p", { className: "font-semibold text-slate-400", children: "Est. Dimensions (L x W x H)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: estimatedDimensions }), _jsx("p", { className: "font-semibold text-slate-400", children: "Est. Weight" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: estimatedWeight })] }), _jsxs("div", { className: "space-y-1", children: [_jsx("p", { className: "font-semibold text-slate-400", children: "Actual Volume (m\u00B3)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: actualVolume }), _jsx("p", { className: "font-semibold text-slate-400", children: "Actual Dimensions (L x W x H)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: actualDimensions }), _jsx("p", { className: "font-semibold text-slate-400", children: "Actual Weight" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: actualWeight })] })] })] })] })] }), _jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm", children: [_jsx("h2", { className: "text-sm font-bold text-slate-900 mb-3", children: "Dispatch (Outbound)" }), _jsxs("div", { className: "space-y-3", children: [_jsxs("label", { className: "flex items-center gap-3 p-3 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: dispatchReceived, onChange: (e) => setDispatchReceived(e.target.checked), className: "w-4 h-4" }), _jsx("span", { className: "text-sm font-semibold text-slate-700", children: "Received handover from destination warehouse" })] }), _jsxs("label", { className: "flex items-center gap-3 p-3 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: dispatchEnoughQty, onChange: (e) => setDispatchEnoughQty(e.target.checked), className: "w-4 h-4" }), _jsx("span", { className: "text-sm font-semibold text-slate-700", children: "Sufficient quantity of goods" })] }), _jsxs("label", { className: "flex items-center gap-3 p-3 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: dispatchSigned, onChange: (e) => setDispatchSigned(e.target.checked), className: "w-4 h-4" }), _jsx("span", { className: "text-sm font-semibold text-slate-700", children: "Signed handover records and documents" })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm", children: [_jsx("h2", { className: "text-sm font-bold text-slate-900 mb-3", children: "Journey tracking" }), _jsxs("div", { className: "space-y-3", children: [_jsxs("label", { className: "flex items-center gap-3 p-3 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: trackingChangeVehicle, onChange: (e) => setTrackingChangeVehicle(e.target.checked), className: "w-4 h-4" }), _jsx("span", { className: "text-sm font-semibold text-slate-700", children: "Vehicle change" })] }), _jsxs("label", { className: "flex items-center gap-3 p-3 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: trackingDelayAccident, onChange: (e) => setTrackingDelayAccident(e.target.checked), className: "w-4 h-4" }), _jsx("span", { className: "text-sm font-semibold text-slate-700", children: "Trip delay / accident" })] }), _jsxs("label", { className: "flex items-center gap-3 p-3 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: trackingDamaged, onChange: (e) => setTrackingDamaged(e.target.checked), className: "w-4 h-4" }), _jsx("span", { className: "text-sm font-semibold text-slate-700", children: "Seal torn / goods damaged in transit" })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm", children: [_jsx("h2", { className: "text-sm font-bold text-slate-900 mb-3", children: "Arrival (Inbound)" }), _jsxs("div", { className: "space-y-3", children: [_jsxs("label", { className: "flex items-center gap-3 p-3 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: arriveHandedOver, onChange: (e) => setArriveHandedOver(e.target.checked), className: "w-4 h-4" }), _jsx("span", { className: "text-sm font-semibold text-slate-700", children: "Handed over goods to origin warehouse" })] }), _jsxs("label", { className: "flex items-center gap-3 p-3 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: arriveEnoughQty, onChange: (e) => setArriveEnoughQty(e.target.checked), className: "w-4 h-4" }), _jsx("span", { className: "text-sm font-semibold text-slate-700", children: "Sufficient quantity of goods" })] }), _jsxs("label", { className: "flex items-center gap-3 p-3 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: arriveSigned, onChange: (e) => setArriveSigned(e.target.checked), className: "w-4 h-4" }), _jsx("span", { className: "text-sm font-semibold text-slate-700", children: "Signed handover records and documents" })] })] })] }), _jsxs("div", { className: "flex flex-wrap justify-end gap-3", children: [_jsx("button", { type: "button", disabled: !canMoveToIssue, onClick: handleMoveToIssue, className: "inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold border transition-colors disabled:opacity-40 disabled:cursor-not-allowed bg-slate-900 border-slate-900 text-white hover:bg-slate-800", children: "Move to Issue" }), _jsx("button", { type: "button", disabled: !canMoveToCompletedReturn, onClick: handleMoveToCompletedReturn, className: "inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold border transition-colors disabled:opacity-40 disabled:cursor-not-allowed bg-white border-slate-200 text-slate-700 hover:bg-slate-50", children: "Move to completed return" })] })] })] }));
};
export default function ShipmentsReturn({ user, setView }) {
    const isCustomer = user.role === UserRole.CUSTOMER;
    const isAdmin = user.role === UserRole.ADMIN;
    const [activeTab, setActiveTab] = useState("CREATED_RETURN");
    const [selectedShipment, setSelectedShipment] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [showFilters, setShowFilters] = useState(true);
    const [copiedId, setCopiedId] = useState(null);
    const [filters, setFilters] = useState({
        orderId: "",
        branch: "",
        serviceType: "",
    });
    const [rows, setRows] = useState([]);
    const [branches, setBranches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            setError(null);
            try {
                const params = { per_page: 1000 };
                let response;
                try {
                    response = await ShipmentService.getAll(params);
                }
                catch {
                    response = await CourierService.getAll(params);
                }
                if (response.data.success) {
                    const transformed = response.data.data.map((courier) => ({
                        id: courier.id,
                        trackingId: courier.trackingId,
                        branch: courier.branchId || "N/A",
                        branchId: courier.branchId,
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
                            weight: courier.details.weight,
                            dimensions: courier.details.dimensions,
                        },
                        details: courier.details,
                        fee: courier.pricing?.total ?? courier.fee,
                        pricing: courier.pricing,
                        status: courier.status,
                        bookingDate: courier.bookingDate,
                        updatedAt: courier.updatedAt,
                        actualWeight: courier.actualWeight,
                        actualFee: courier.actualFee,
                        paymentMethod: courier.paymentMethod,
                    }));
                    setRows(transformed);
                }
                else {
                    setError("Failed to load shipments");
                }
            }
            catch (e) {
                console.error("Error fetching shipments:", e);
                setError(e.response?.data?.message || "Failed to load shipments");
            }
            finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [user]);
    useEffect(() => {
        const fetchBranches = async () => {
            try {
                const response = await BranchService.getAll();
                if (response.data.success || response.data.data) {
                    setBranches(response.data.data || response.data);
                }
            }
            catch (e) {
                console.error("Error fetching branches:", e);
            }
        };
        if (isAdmin)
            fetchBranches();
    }, [isAdmin]);
    useEffect(() => setCurrentPage(1), [activeTab]);
    const handleCopy = (id) => {
        navigator.clipboard.writeText(id);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    };
    const resetFilters = (e) => {
        e?.stopPropagation();
        setFilters({ orderId: "", branch: "", serviceType: "" });
    };
    const filteredByTab = useMemo(() => {
        const allowed = returnTabToStatuses[activeTab];
        return rows.filter((r) => allowed.includes(r.status));
    }, [rows, activeTab]);
    const finalData = useMemo(() => {
        return filteredByTab.filter((item) => {
            let branchMatches = true;
            if (user.role !== UserRole.AGENT && user.role !== UserRole.CUSTOMER && filters.branch !== "") {
                // Find the branch that matches the filter value (by name or branch_code)
                const selectedBranch = branches.find((b) => (b.name || b.branch_code) === filters.branch);
                if (selectedBranch) {
                    // Match against the branch ID
                    branchMatches = item.branch === (selectedBranch.id || selectedBranch.branch_id)?.toString();
                }
                else {
                    branchMatches = false;
                }
            }
            return (item.id.toLowerCase().includes(filters.orderId.toLowerCase()) &&
                branchMatches &&
                (filters.serviceType === "" || item.serviceType.toLowerCase() === filters.serviceType.toLowerCase()));
        });
    }, [filteredByTab, filters, user, isCustomer, branches]);
    const itemsPerPage = 10;
    const totalPages = Math.max(1, Math.ceil(finalData.length / itemsPerPage));
    const safePage = Math.min(Math.max(1, currentPage), totalPages);
    const paginatedData = finalData.slice((safePage - 1) * itemsPerPage, safePage * itemsPerPage);
    if (activeTab === "CREATED_RETURN" && selectedShipment) {
        return (_jsx(CreatedReturnDetail, { shipment: selectedShipment, branches: branches, onBack: () => setSelectedShipment(null), onMoveToInTransitReturn: () => {
                setSelectedShipment(null);
                setActiveTab("IN_TRANSIT_RETURN");
            } }));
    }
    if (activeTab === "IN_TRANSIT_RETURN" && selectedShipment) {
        return (_jsx(InTransitReturnDetail, { shipment: selectedShipment, branches: branches, onBack: () => setSelectedShipment(null), onMoveToIssue: () => {
                setSelectedShipment(null);
                setView("SHIPMENTS_ISSUE");
            }, onMoveToCompletedReturn: () => {
                setSelectedShipment(null);
                setActiveTab("COMPLETED_RETURN");
            } }));
    }
    if (activeTab === "COMPLETED_RETURN" && selectedShipment) {
        return (_jsx(CompletedReturnDetail, { shipment: selectedShipment, branches: branches, onBack: () => setSelectedShipment(null), onMoveToClose: () => {
                setSelectedShipment(null);
                setView("SHIPMENTS_DELIVERED");
            } }));
    }
    return (_jsxs("div", { className: "space-y-6 animate-in fade-in duration-500", children: [_jsx("div", { className: "flex items-center justify-between", children: _jsx("h1", { className: "text-2xl font-black text-slate-900 tracking-tight", children: "Return Shipments" }) }), _jsx("div", { className: "w-full bg-white border border-slate-200 rounded-3xl shadow-sm p-1", children: _jsx("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-1", children: [
                        { id: "CREATED_RETURN", label: "Created return", Icon: RotateCcw },
                        { id: "IN_TRANSIT_RETURN", label: "In transit return", Icon: Truck },
                        { id: "COMPLETED_RETURN", label: "Completed return", Icon: ClipboardCheck },
                    ].map(({ id, label, Icon }) => {
                        const active = activeTab === id;
                        return (_jsxs("button", { type: "button", onClick: () => {
                                setActiveTab(id);
                                setSelectedShipment(null);
                            }, className: `w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl transition-all font-bold text-sm ${active
                                ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-sm"
                                : "bg-white text-slate-700 hover:bg-slate-50"}`, children: [_jsx(Icon, { size: 18, className: active ? "text-white" : "text-slate-400" }), _jsx("span", { className: "leading-none", children: label })] }, id));
                    }) }) }), _jsxs("section", { className: "bg-white rounded-[24px] border border-slate-200 shadow-sm overflow-hidden transition-all", children: [_jsxs("div", { className: "p-4 px-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between", children: [_jsxs("div", { className: "flex items-center gap-2 cursor-pointer group", onClick: () => setShowFilters(!showFilters), children: [_jsx(Filter, { size: 16, className: "text-slate-400 group-hover:text-slate-600 transition-colors" }), _jsx("span", { className: "font-bold text-slate-700 text-sm uppercase tracking-wider", children: "Filters" }), _jsx(ChevronDown, { size: 18, className: `text-slate-400 transition-transform duration-300 ${showFilters ? "rotate-180" : ""}` })] }), showFilters && (_jsxs("button", { type: "button", onClick: resetFilters, className: "flex items-center gap-2 text-slate-400 hover:text-[#f97316] text-xs font-bold transition-all px-3 py-1.5 hover:bg-orange-50 rounded-lg group", title: "Reset Filters", children: [_jsx(RotateCcw, { size: 14, className: "group-active:rotate-180 transition-transform" }), "Reset All"] }))] }), showFilters && (_jsxs("div", { className: "p-6 flex flex-col md:flex-row flex-wrap gap-6 animate-in slide-in-from-top-2 duration-200", children: [_jsxs("div", { className: "space-y-2 flex-1 min-w-[280px]", children: [_jsx("label", { className: "text-sm font-bold text-slate-700 ml-1", children: "Tracking ID" }), _jsxs("div", { className: "relative", children: [_jsx(Search, { size: 16, className: "absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" }), _jsx("input", { type: "text", placeholder: "CX-88...", value: filters.orderId, onChange: (e) => {
                                                    setFilters({ ...filters, orderId: e.target.value });
                                                    setCurrentPage(1);
                                                }, className: "w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500/40 transition-all font-semibold text-slate-900" })] })] }), user.role === UserRole.ADMIN && (_jsxs("div", { className: "space-y-2 flex-1 min-w-[280px]", children: [_jsx("label", { className: "text-sm font-bold text-slate-700 ml-1", children: "Branch" }), _jsxs("div", { className: "relative", children: [_jsx(MapPin, { size: 16, className: "absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" }), _jsxs("select", { "aria-label": "Filter by branch", value: filters.branch, onChange: (e) => {
                                                    setFilters({ ...filters, branch: e.target.value });
                                                    setCurrentPage(1);
                                                }, className: "w-full pl-11 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500/40 transition-all font-semibold text-slate-900 appearance-none cursor-pointer", children: [_jsx("option", { value: "", children: "All Branches" }), branches.map((branch) => (_jsx("option", { value: branch.name || branch.branch_code, children: branch.name || branch.branch_code }, branch.id || branch.branch_id)))] }), _jsx(ChevronDown, { size: 14, className: "absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" })] })] }))] }))] }), _jsxs("section", { className: "bg-white rounded-[32px] border border-slate-200 shadow-sm overflow-hidden flex flex-col min-h-[600px]", children: [_jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "w-full text-left border-collapse min-w-[1500px]", children: [_jsx("thead", { children: _jsxs("tr", { className: "bg-slate-50/80 border-b border-slate-100", children: [_jsx("th", { className: "px-4 py-5 text-[10px] font-bold text-slate-500", children: "Shipment ID" }), !isCustomer && (_jsx("th", { className: "px-4 py-5 text-[10px] font-bold text-slate-500", children: "Branch" })), !isCustomer && (_jsx("th", { className: "px-4 py-5 text-[10px] font-bold text-slate-500", children: "Fleet" })), _jsx("th", { className: "px-4 py-5 text-[10px] font-bold text-slate-500", children: "Pickup address" }), _jsx("th", { className: "px-4 py-5 text-[10px] font-bold text-slate-500", children: "Delivery address" }), _jsx("th", { className: "px-4 py-4 text-xs font-bold text-slate-500 text-center", children: _jsxs("div", { className: "flex items-center justify-center gap-1.5", children: [_jsx(Box, { size: 14 }), "Weight"] }) }), _jsx("th", { className: "px-4 py-4 text-xs font-bold text-slate-500 text-center", children: _jsxs("div", { className: "flex items-center justify-center gap-1.5", children: [_jsx(Box, { size: 14 }), "Dimensions"] }) }), _jsx("th", { className: "px-4 py-5 text-[10px] font-bold text-slate-500 text-right", children: "Fee" }), _jsx("th", { className: "px-4 py-5 text-[10px] font-bold text-slate-500 text-center", children: "Status" }), (activeTab === "CREATED_RETURN" ||
                                                activeTab === "IN_TRANSIT_RETURN" ||
                                                activeTab === "COMPLETED_RETURN") && (_jsx("th", { className: "px-4 py-5 text-[10px] font-bold text-slate-500 text-right", children: "Action" }))] }) }), _jsx("tbody", { className: "divide-y divide-slate-100", children: loading ? (_jsx("tr", { children: _jsx("td", { colSpan: isCustomer
                                                ? 7
                                                : activeTab === "CREATED_RETURN" || activeTab === "IN_TRANSIT_RETURN"
                                                    ? 10
                                                    : 9, className: "px-6 py-20 text-center", children: _jsxs("div", { className: "flex flex-col items-center justify-center gap-4", children: [_jsx(Loader2, { size: 32, className: "animate-spin text-[#f97316]" }), _jsx("p", { className: "text-sm font-semibold text-slate-500", children: "Loading shipments..." })] }) }) })) : error ? (_jsx("tr", { children: _jsx("td", { colSpan: isCustomer
                                                ? 7
                                                : activeTab === "CREATED_RETURN" || activeTab === "IN_TRANSIT_RETURN"
                                                    ? 10
                                                    : 9, className: "px-6 py-20 text-center", children: _jsxs("div", { className: "flex flex-col items-center justify-center gap-4", children: [_jsx(XCircle, { size: 32, className: "text-rose-500" }), _jsx("p", { className: "text-sm font-semibold text-slate-700", children: error }), _jsx("button", { type: "button", onClick: () => window.location.reload(), className: "px-4 py-2 bg-[#f97316] text-white rounded-lg font-bold text-sm hover:bg-[#ea580c] transition-all", children: "Retry" })] }) }) })) : paginatedData.length > 0 ? (paginatedData.map((row) => {
                                        const statusInfo = getStatusConfig(row.status);
                                        return (_jsxs("tr", { className: "hover:bg-slate-50/50 transition-colors group", children: [_jsx("td", { className: "px-4 py-5", children: _jsxs("div", { className: "flex items-center gap-2", children: [_jsxs("div", { className: "flex flex-col min-w-0", children: [_jsx("span", { className: "text-sm font-black text-slate-900 leading-none truncate", children: row.trackingId || row.id }), _jsxs("span", { className: "text-[10px] font-bold text-slate-400", children: ["ID: ", row.id] })] }), _jsx("button", { type: "button", onClick: () => handleCopy(row.id), className: "p-1.5 text-slate-300 hover:text-orange-600 transition-all hover:bg-orange-50 rounded-lg", title: "Copy ID", "aria-label": "Copy shipment id", children: copiedId === row.id ? (_jsx(ClipboardCheck, { size: 14, className: "text-emerald-500" })) : (_jsx(Copy, { size: 14 })) })] }) }), !isCustomer && (_jsx("td", { className: "px-4 py-5", children: _jsx("p", { className: "text-sm font-bold text-slate-900 leading-none whitespace-nowrap", children: row.branch }) })), !isCustomer && (_jsx("td", { className: "px-4 py-5", children: _jsx("p", { className: "text-xs font-semibold text-slate-400 whitespace-nowrap", children: row.vehicleType }) })), _jsx("td", { className: "px-4 py-5 max-w-[200px]", children: _jsx("p", { className: "text-xs font-bold text-slate-900 truncate", title: row.route.pickup, children: row.route.pickup }) }), _jsx("td", { className: "px-4 py-5 max-w-[200px]", children: _jsx("p", { className: "text-xs font-bold text-slate-900 truncate", title: row.route.delivery, children: row.route.delivery }) }), _jsx("td", { className: "px-4 py-5 text-center", children: _jsx("p", { className: "text-sm font-bold text-slate-900 whitespace-nowrap", children: row.actualWeight || row.product.weight }) }), _jsx("td", { className: "px-4 py-5 text-center", children: _jsx("p", { className: "text-[10px] text-slate-400 font-medium whitespace-nowrap", children: row.product.dimensions }) }), _jsxs("td", { className: "px-4 py-5 text-right", children: [_jsxs("p", { className: "text-sm font-black text-slate-900 whitespace-nowrap", children: ["$", ((row.fee || 0) / 25000).toFixed(2)] }), row.paymentMethod && (_jsx("p", { className: "text-[10px] text-slate-400 font-medium", children: row.paymentMethod }))] }), _jsx("td", { className: "px-4 py-5 text-center", children: _jsx("span", { className: `inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold border whitespace-nowrap ${statusInfo.styles}`, children: statusInfo.label }) }), (activeTab === "CREATED_RETURN" ||
                                                    activeTab === "IN_TRANSIT_RETURN" ||
                                                    activeTab === "COMPLETED_RETURN") && (_jsx("td", { className: "px-4 py-5 text-right", children: _jsx("button", { type: "button", onClick: () => setSelectedShipment(row), className: "inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors", children: "View detail" }) }))] }, row.id));
                                    })) : (_jsx("tr", { children: _jsx("td", { colSpan: isCustomer
                                                ? 7
                                                : activeTab === "CREATED_RETURN" || activeTab === "IN_TRANSIT_RETURN"
                                                    ? 10
                                                    : 9, className: "py-32 text-center", children: _jsxs("div", { className: "flex flex-col items-center gap-4 text-slate-300", children: [_jsx(Box, { size: 64, strokeWidth: 1 }), _jsxs("div", { className: "space-y-1", children: [_jsx("p", { className: "text-lg font-black text-slate-400", children: "No shipments found" }), _jsx("p", { className: "text-sm font-medium", children: "Try adjusting your filters." })] })] }) }) })) })] }) }), _jsxs("div", { className: "px-6 py-5 bg-slate-50/50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 mt-auto", children: [_jsxs("p", { className: "text-xs font-bold text-slate-500", children: ["Showing", " ", _jsxs("span", { className: "text-slate-900 font-black", children: [finalData.length > 0
                                                ? Math.min(finalData.length, (currentPage - 1) * itemsPerPage + 1)
                                                : 0, "-", Math.min(finalData.length, currentPage * itemsPerPage)] }), " ", "of ", _jsx("span", { className: "text-slate-900 font-black", children: finalData.length }), " shipments"] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("button", { type: "button", "aria-label": "Previous page", disabled: currentPage === 1, onClick: () => setCurrentPage((prev) => Math.max(1, prev - 1)), className: "p-2.5 border border-slate-200 rounded-xl hover:bg-white disabled:opacity-30 transition-all shadow-sm bg-white text-slate-600", children: _jsx(ChevronLeft, { size: 16 }) }), _jsx("div", { className: "flex items-center gap-1.5", children: (() => {
                                            const maxVisible = 7;
                                            const total = totalPages;
                                            const current = safePage;
                                            const pages = [];
                                            const pushRange = (start, end) => {
                                                for (let p = start; p <= end; p++)
                                                    pages.push(p);
                                            };
                                            if (total <= maxVisible) {
                                                pushRange(1, total);
                                            }
                                            else {
                                                const left = Math.max(1, current - 2);
                                                const right = Math.min(total, current + 2);
                                                pages.push(1);
                                                if (left > 2)
                                                    pages.push(-1);
                                                pushRange(Math.max(2, left), Math.min(total - 1, right));
                                                if (right < total - 1)
                                                    pages.push(-1);
                                                pages.push(total);
                                            }
                                            return pages.map((p, idx) => {
                                                if (p === -1) {
                                                    return (_jsx("span", { className: "w-9 text-center text-xs font-black text-slate-300", children: "\u2026" }, `ellipsis-${idx}`));
                                                }
                                                return (_jsx("button", { type: "button", onClick: () => setCurrentPage(p), className: `w-9 h-9 rounded-xl text-xs font-black transition-all border ${current === p
                                                        ? "bg-slate-900 text-white shadow-lg border-slate-900"
                                                        : "bg-white text-slate-400 border-slate-200 hover:text-slate-900 hover:border-slate-400"}`, "aria-label": `Page ${p}`, children: p }, p));
                                            });
                                        })() }), _jsx("button", { type: "button", "aria-label": "Next page", disabled: currentPage === totalPages || totalPages === 0, onClick: () => setCurrentPage((prev) => Math.min(totalPages, prev + 1)), className: "p-2.5 border border-slate-200 rounded-xl hover:bg-white disabled:opacity-30 transition-all shadow-sm bg-white text-slate-600", children: _jsx(ChevronRight, { size: 16 }) })] })] })] })] }));
}
