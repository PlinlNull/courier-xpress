import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useRef, useState } from "react";
import { CourierStatus, UserRole } from "../types";
import { Search, Filter, Copy, MapPin, ChevronLeft, ChevronRight, RotateCcw, Box, ClipboardCheck, ChevronDown, Loader2, XCircle, Truck, Image as ImageIcon, } from "lucide-react";
import { CourierService, ShipmentService, BranchService } from "../services/api";
const inTransitTabToStatuses = {
    IN_ORIGIN_WAREHOUSE: [CourierStatus.IN_ORIGIN_WAREHOUSE],
    IN_TRANSIT: [CourierStatus.IN_TRANSIT],
    IN_DEST_WAREHOUSE: [CourierStatus.IN_DEST_WAREHOUSE],
    OUT_FOR_DELIVERY: [CourierStatus.OUT_FOR_DELIVERY],
};
const getStatusConfig = (status) => {
    switch (status) {
        case CourierStatus.IN_ORIGIN_WAREHOUSE:
            return { label: "IN ORIGIN WAREHOUSE", styles: "bg-purple-50 text-purple-600 border-purple-100" };
        case CourierStatus.IN_TRANSIT:
            return { label: "IN TRANSIT", styles: "bg-orange-50 text-orange-600 border-orange-100" };
        case CourierStatus.IN_DEST_WAREHOUSE:
            return { label: "IN DEST WAREHOUSE", styles: "bg-violet-50 text-violet-600 border-violet-100" };
        case CourierStatus.OUT_FOR_DELIVERY:
            return { label: "OUT FOR DELIVERY", styles: "bg-orange-50 text-orange-600 border-orange-100" };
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
const InOriginWarehouseDetail = ({ shipment, branches, onBack, onMoveToInTransit, onMoveToIssue, }) => {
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
    const proofImageUrl = shipment.details?.images?.[0] || shipment.images?.[0] || shipment.image || null;
    const [isCashCollected, setIsCashCollected] = useState(false);
    const [isSealIntact, setIsSealIntact] = useState(false);
    const [isPacked, setIsPacked] = useState(false);
    const [isRouteLabeled, setIsRouteLabeled] = useState(false);
    const allChecked = isCashCollected && isSealIntact && isPacked && isRouteLabeled;
    const handleMoveToInTransit = () => {
        if (!allChecked)
            return;
        alert("Move to in transit (demo): Status → IN_TRANSIT. Switching to In transit tab.");
        onMoveToInTransit();
    };
    const handleMoveToIssue = () => {
        alert("Move to issue (demo): Status → ISSUE. Navigating to Issue page.");
        onMoveToIssue();
    };
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex items-center justify-between gap-4", children: [_jsx("button", { type: "button", onClick: onBack, className: "inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100", children: "\u2190 Back to list" }), _jsx("span", { className: "text-xs font-semibold text-slate-400", children: "In origin warehouse detail" })] }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-2 gap-4", children: [_jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm", children: [_jsx("div", { className: "flex items-center justify-between mb-3", children: _jsx("span", { className: "text-xs font-bold text-slate-500 tracking-wide", children: "Shipment Summary" }) }), _jsxs("div", { className: "space-y-2", children: [_jsxs("div", { className: "flex items-center justify-between gap-2", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide", children: "Tracking Id" }), _jsx("p", { className: "text-sm font-black text-slate-900", children: trackingId })] }), _jsx("button", { type: "button", onClick: () => navigator.clipboard.writeText(trackingId), className: "inline-flex items-center px-2 py-1 rounded-lg border border-slate-200 text-[10px] font-semibold text-slate-500 hover:bg-slate-50", children: "Copy" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs text-slate-600 mt-2", children: [_jsxs("div", { children: [_jsx("p", { className: "font-semibold text-slate-400 mb-0.5", children: "Created At" }), _jsx("p", { className: "font-medium", children: formatDateTime(createdAt) })] }), _jsxs("div", { children: [_jsx("p", { className: "font-semibold text-slate-400 mb-0.5", children: "Last Update" }), _jsx("p", { className: "font-medium", children: formatDateTime(updatedAt) })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs text-slate-600 mt-2", children: [_jsxs("div", { className: "min-w-0", children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide mb-0.5", children: "Service Type" }), _jsx("span", { className: "px-2 py-1 rounded-full text-[11px] font-semibold bg-slate-900 text-white", children: serviceType })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide mb-0.5", children: "Status" }), _jsx("span", { className: "inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-100", children: "In origin warehouse" })] })] }), _jsxs("div", { className: "mt-3 grid grid-cols-2 gap-3 text-sm", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Estimated Charge" }), _jsx("p", { className: "text-base font-black text-slate-900", children: formatMoney(estimatedCharge) })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Actual Charge" }), _jsx("p", { className: "text-base font-black text-slate-900", children: formatMoney(actualCharge) })] })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Sender" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: sender.name || "—" }), _jsx("p", { className: "text-xs text-slate-600", children: sender.phone || "—" }), _jsx("p", { className: "text-xs text-slate-500 mt-1 line-clamp-2", children: sender.address || "—" })] }), _jsxs("div", { className: "border-t border-slate-100 pt-3", children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Receiver" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: receiver.name || "—" }), _jsx("p", { className: "text-xs text-slate-600", children: receiver.phone || "—" }), _jsx("p", { className: "text-xs text-slate-500 mt-1 line-clamp-2", children: receiver.address || "—" })] }), _jsxs("div", { className: "border-t border-slate-100 pt-3 grid grid-cols-2 gap-3 text-xs", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Pickup Branch" }), _jsx("p", { className: "font-medium text-slate-700", children: pickupBranchLabel })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Delivery Branch" }), _jsx("p", { className: "font-medium text-slate-500", children: "\u2014" })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-3", children: [_jsx("div", { className: "flex items-center justify-between mb-2", children: _jsx("p", { className: "text-[11px] font-semibold text-slate-400", children: "Parcel Info" }) }), _jsxs("div", { className: "space-y-2 text-xs text-slate-700", children: [_jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsx("span", { className: "font-semibold text-slate-500", children: "Goods Type" }), _jsx("span", { className: "font-bold text-slate-900", children: goodsType })] }), _jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsx("span", { className: "font-semibold text-slate-500", children: "Declared Value" }), _jsx("span", { className: "font-bold text-slate-900", children: declaredValue != null ? `${declaredValue} VND` : "—" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 pt-2 text-[11px]", children: [_jsxs("div", { className: "space-y-1", children: [_jsx("p", { className: "font-semibold text-slate-400", children: "Est. Volume (m\u00B3)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: estimatedVolume }), _jsx("p", { className: "font-semibold text-slate-400", children: "Est. Dimensions (L x W x H)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: estimatedDimensions }), _jsx("p", { className: "font-semibold text-slate-400", children: "Est. Weight" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: estimatedWeight })] }), _jsxs("div", { className: "space-y-1", children: [_jsx("p", { className: "font-semibold text-slate-400", children: "Actual Volume (m\u00B3)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: actualVolume }), _jsx("p", { className: "font-semibold text-slate-400", children: "Actual Dimensions (L x W x H)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: actualDimensions }), _jsx("p", { className: "font-semibold text-slate-400", children: "Actual Weight" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: actualWeight })] })] })] })] })] }), _jsx("div", { className: "space-y-4", children: _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm", children: [_jsxs("div", { className: "flex items-center justify-between mb-3", children: [_jsx("h2", { className: "text-sm font-bold text-slate-900", children: "Reconciliation checkpoint" }), _jsxs("span", { className: "text-[11px] font-semibold text-slate-400", children: ["ID: ", trackingId] })] }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-6", children: [_jsxs("div", { className: "lg:col-span-4", children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-2", children: "Goods photo" }), proofImageUrl ? (_jsx("img", { src: proofImageUrl, alt: "Goods", className: "w-full max-w-[280px] rounded-2xl border border-slate-200" })) : (_jsx("div", { className: "w-full max-w-[280px] h-40 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 flex items-center justify-center", children: _jsxs("div", { className: "text-center", children: [_jsx(ImageIcon, { size: 22, className: "mx-auto text-slate-400" }), _jsx("p", { className: "text-xs text-slate-400 mt-2", children: "No image" })] }) }))] }), _jsxs("div", { className: "lg:col-span-8 space-y-3", children: [_jsxs("label", { className: "flex items-center gap-3 p-3 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: isCashCollected, onChange: (e) => setIsCashCollected(e.target.checked), className: "w-4 h-4" }), _jsx("span", { className: "text-sm font-semibold text-slate-700", children: "Cash collected in full" })] }), _jsxs("label", { className: "flex items-center gap-3 p-3 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: isSealIntact, onChange: (e) => setIsSealIntact(e.target.checked), className: "w-4 h-4" }), _jsx("span", { className: "text-sm font-semibold text-slate-700", children: "Package intact and sealed" })] }), _jsxs("label", { className: "flex items-center gap-3 p-3 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: isPacked, onChange: (e) => setIsPacked(e.target.checked), className: "w-4 h-4" }), _jsx("span", { className: "text-sm font-semibold text-slate-700", children: "Bagged and packaged" })] }), _jsxs("label", { className: "flex items-center gap-3 p-3 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: isRouteLabeled, onChange: (e) => setIsRouteLabeled(e.target.checked), className: "w-4 h-4" }), _jsx("span", { className: "text-sm font-semibold text-slate-700", children: "Route label applied" })] }), _jsxs("div", { className: "flex flex-wrap justify-end gap-3 pt-2", children: [_jsx("button", { type: "button", onClick: handleMoveToIssue, className: "inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold border transition-colors bg-rose-600 border-rose-600 text-white hover:bg-rose-700", children: "Move to issue" }), _jsx("button", { type: "button", disabled: !allChecked, onClick: handleMoveToInTransit, className: "inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold border transition-colors disabled:opacity-40 disabled:cursor-not-allowed bg-slate-900 border-slate-900 text-white hover:bg-slate-800", children: "Move to in transit" })] })] })] })] }) })] }));
};
const InTransitDetail = ({ shipment, branches, onBack, onMoveToIssue, onMoveToDestinationWarehouse, }) => {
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
    const [dispatchHandoverFromOrigin, setDispatchHandoverFromOrigin] = useState(false);
    const [dispatchEnoughQty, setDispatchEnoughQty] = useState(false);
    const [dispatchSigned, setDispatchSigned] = useState(false);
    const [journeyChangeVehicle, setJourneyChangeVehicle] = useState(false);
    const [journeyAccidentDelay, setJourneyAccidentDelay] = useState(false);
    const [journeySealDamaged, setJourneySealDamaged] = useState(false);
    const [arriveHandoverToDest, setArriveHandoverToDest] = useState(false);
    const [arriveEnoughQty, setArriveEnoughQty] = useState(false);
    const [arriveSigned, setArriveSigned] = useState(false);
    const canMoveToIssue = journeyChangeVehicle || journeyAccidentDelay || journeySealDamaged;
    const canMoveToDestWarehouse = dispatchHandoverFromOrigin &&
        dispatchEnoughQty &&
        dispatchSigned &&
        arriveHandoverToDest &&
        arriveEnoughQty &&
        arriveSigned;
    const handleMoveToIssue = () => {
        if (!canMoveToIssue)
            return;
        alert("Move to issue (demo): Status → ISSUE. Navigating to Issue page.");
        onMoveToIssue();
    };
    const handleMoveToDestWarehouse = () => {
        if (!canMoveToDestWarehouse)
            return;
        alert("Move to destination warehouse (demo): Status → IN_DEST_WAREHOUSE. Switching to In destination warehouse tab.");
        onMoveToDestinationWarehouse();
    };
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex items-center justify-between gap-4", children: [_jsx("button", { type: "button", onClick: onBack, className: "inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100", children: "\u2190 Back to list" }), _jsx("span", { className: "text-xs font-semibold text-slate-400", children: "In transit detail" })] }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-3 gap-4", children: [_jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm", children: [_jsx("div", { className: "flex items-center justify-between mb-3", children: _jsx("span", { className: "text-xs font-bold text-slate-500 tracking-wide", children: "Shipment Summary" }) }), _jsxs("div", { className: "space-y-2", children: [_jsxs("div", { className: "flex items-center justify-between gap-2", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide", children: "Tracking Id" }), _jsx("p", { className: "text-sm font-black text-slate-900", children: trackingId })] }), _jsx("button", { type: "button", onClick: () => navigator.clipboard.writeText(trackingId), className: "inline-flex items-center px-2 py-1 rounded-lg border border-slate-200 text-[10px] font-semibold text-slate-500 hover:bg-slate-50", children: "Copy" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs text-slate-600 mt-2", children: [_jsxs("div", { children: [_jsx("p", { className: "font-semibold text-slate-400 mb-0.5", children: "Created At" }), _jsx("p", { className: "font-medium", children: formatDateTime(createdAt) })] }), _jsxs("div", { children: [_jsx("p", { className: "font-semibold text-slate-400 mb-0.5", children: "Last Update" }), _jsx("p", { className: "font-medium", children: formatDateTime(updatedAt) })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs text-slate-600 mt-2", children: [_jsxs("div", { className: "min-w-0", children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide mb-0.5", children: "Service Type" }), _jsx("span", { className: "px-2 py-1 rounded-full text-[11px] font-semibold bg-slate-900 text-white", children: serviceType })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide mb-0.5", children: "Status" }), _jsx("span", { className: "inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold bg-orange-50 text-orange-700 border border-orange-100", children: "In transit" })] })] }), _jsxs("div", { className: "mt-3 grid grid-cols-2 gap-3 text-sm", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Estimated Charge" }), _jsx("p", { className: "text-base font-black text-slate-900", children: formatMoney(estimatedCharge) })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Actual Charge" }), _jsx("p", { className: "text-base font-black text-slate-900", children: formatMoney(actualCharge) })] })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Sender" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: sender.name || "—" }), _jsx("p", { className: "text-xs text-slate-600", children: sender.phone || "—" }), _jsx("p", { className: "text-xs text-slate-500 mt-1 line-clamp-2", children: sender.address || "—" })] }), _jsxs("div", { className: "border-t border-slate-100 pt-3", children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Receiver" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: receiver.name || "—" }), _jsx("p", { className: "text-xs text-slate-600", children: receiver.phone || "—" }), _jsx("p", { className: "text-xs text-slate-500 mt-1 line-clamp-2", children: receiver.address || "—" })] }), _jsxs("div", { className: "border-t border-slate-100 pt-3 grid grid-cols-2 gap-3 text-xs", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Pickup Branch" }), _jsx("p", { className: "font-medium text-slate-700", children: pickupBranchLabel })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Delivery Branch" }), _jsx("p", { className: "font-medium text-slate-500", children: "\u2014" })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-3", children: [_jsx("div", { className: "flex items-center justify-between mb-2", children: _jsx("p", { className: "text-[11px] font-semibold text-slate-400", children: "Parcel Info" }) }), _jsxs("div", { className: "space-y-2 text-xs text-slate-700", children: [_jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsx("span", { className: "font-semibold text-slate-500", children: "Goods Type" }), _jsx("span", { className: "font-bold text-slate-900", children: goodsType })] }), _jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsx("span", { className: "font-semibold text-slate-500", children: "Declared Value" }), _jsx("span", { className: "font-bold text-slate-900", children: declaredValue != null ? `${declaredValue} VND` : "—" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 pt-2 text-[11px]", children: [_jsxs("div", { className: "space-y-1", children: [_jsx("p", { className: "font-semibold text-slate-400", children: "Est. Volume (m\u00B3)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: estimatedVolume }), _jsx("p", { className: "font-semibold text-slate-400", children: "Est. Dimensions (L x W x H)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: estimatedDimensions }), _jsx("p", { className: "font-semibold text-slate-400", children: "Est. Weight" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: estimatedWeight })] }), _jsxs("div", { className: "space-y-1", children: [_jsx("p", { className: "font-semibold text-slate-400", children: "Actual Volume (m\u00B3)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: actualVolume }), _jsx("p", { className: "font-semibold text-slate-400", children: "Actual Dimensions (L x W x H)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: actualDimensions }), _jsx("p", { className: "font-semibold text-slate-400", children: "Actual Weight" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: actualWeight })] })] })] })] })] }), _jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm", children: [_jsx("h2", { className: "text-sm font-bold text-slate-900 mb-3", children: "Dispatch (Outbound)" }), _jsxs("div", { className: "space-y-3", children: [_jsxs("label", { className: "flex items-center gap-3 p-3 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: dispatchHandoverFromOrigin, onChange: (e) => setDispatchHandoverFromOrigin(e.target.checked), className: "w-4 h-4" }), _jsx("span", { className: "text-sm font-semibold text-slate-700", children: "Received handover from origin warehouse" })] }), _jsxs("label", { className: "flex items-center gap-3 p-3 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: dispatchEnoughQty, onChange: (e) => setDispatchEnoughQty(e.target.checked), className: "w-4 h-4" }), _jsx("span", { className: "text-sm font-semibold text-slate-700", children: "Sufficient quantity of goods" })] }), _jsxs("label", { className: "flex items-center gap-3 p-3 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: dispatchSigned, onChange: (e) => setDispatchSigned(e.target.checked), className: "w-4 h-4" }), _jsx("span", { className: "text-sm font-semibold text-slate-700", children: "Signed handover documents for goods and records" })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm", children: [_jsx("h2", { className: "text-sm font-bold text-slate-900 mb-3", children: "Journey tracking" }), _jsxs("div", { className: "space-y-3", children: [_jsxs("label", { className: "flex items-center gap-3 p-3 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: journeyChangeVehicle, onChange: (e) => setJourneyChangeVehicle(e.target.checked), className: "w-4 h-4" }), _jsx("span", { className: "text-sm font-semibold text-slate-700", children: "Vehicle change" })] }), _jsxs("label", { className: "flex items-center gap-3 p-3 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: journeyAccidentDelay, onChange: (e) => setJourneyAccidentDelay(e.target.checked), className: "w-4 h-4" }), _jsx("span", { className: "text-sm font-semibold text-slate-700", children: "Trip delay / accident" })] }), _jsxs("label", { className: "flex items-center gap-3 p-3 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: journeySealDamaged, onChange: (e) => setJourneySealDamaged(e.target.checked), className: "w-4 h-4" }), _jsx("span", { className: "text-sm font-semibold text-slate-700", children: "Seal torn / goods damaged in transit" })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm", children: [_jsx("h2", { className: "text-sm font-bold text-slate-900 mb-3", children: "Arrival (Inbound)" }), _jsxs("div", { className: "space-y-3", children: [_jsxs("label", { className: "flex items-center gap-3 p-3 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: arriveHandoverToDest, onChange: (e) => setArriveHandoverToDest(e.target.checked), className: "w-4 h-4" }), _jsx("span", { className: "text-sm font-semibold text-slate-700", children: "Handed over goods to destination warehouse" })] }), _jsxs("label", { className: "flex items-center gap-3 p-3 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: arriveEnoughQty, onChange: (e) => setArriveEnoughQty(e.target.checked), className: "w-4 h-4" }), _jsx("span", { className: "text-sm font-semibold text-slate-700", children: "Sufficient quantity of goods" })] }), _jsxs("label", { className: "flex items-center gap-3 p-3 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: arriveSigned, onChange: (e) => setArriveSigned(e.target.checked), className: "w-4 h-4" }), _jsx("span", { className: "text-sm font-semibold text-slate-700", children: "Signed handover documents for goods and records" })] })] }), _jsxs("div", { className: "flex flex-wrap justify-end gap-3 pt-4", children: [_jsx("button", { type: "button", disabled: !canMoveToIssue, onClick: handleMoveToIssue, className: "inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold border transition-colors disabled:opacity-40 disabled:cursor-not-allowed bg-rose-600 border-rose-600 text-white hover:bg-rose-700", children: "Move to Issue" }), _jsx("button", { type: "button", disabled: !canMoveToDestWarehouse, onClick: handleMoveToDestWarehouse, className: "inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold border transition-colors disabled:opacity-40 disabled:cursor-not-allowed bg-slate-900 border-slate-900 text-white hover:bg-slate-800", children: "Move to destination warehouse" })] })] })] })] }));
};
const InDestWarehouseDetail = ({ shipment, branches, onBack, onMoveToIssue, onMoveToOutForDelivery, }) => {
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
    const [docsCollected, setDocsCollected] = useState(false);
    const [receivedAllPackages, setReceivedAllPackages] = useState(false);
    const [sealIntact, setSealIntact] = useState(false);
    const [routeLabelCorrect, setRouteLabelCorrect] = useState(false);
    const canMoveToOutForDelivery = docsCollected && receivedAllPackages && sealIntact && routeLabelCorrect;
    const handleMoveToIssue = () => {
        alert("Move to issue (demo): Status → ISSUE. Navigating to Issue page.");
        onMoveToIssue();
    };
    const handleMoveToOutForDelivery = () => {
        if (!canMoveToOutForDelivery)
            return;
        alert("Move to out for delivery (demo): Status → OUT_FOR_DELIVERY. Switching to Out for delivery tab.");
        onMoveToOutForDelivery();
    };
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex items-center justify-between gap-4", children: [_jsx("button", { type: "button", onClick: onBack, className: "inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100", children: "\u2190 Back to list" }), _jsx("span", { className: "text-xs font-semibold text-slate-400", children: "In destination warehouse detail" })] }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-3 gap-4", children: [_jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm", children: [_jsx("div", { className: "flex items-center justify-between mb-3", children: _jsx("span", { className: "text-xs font-bold text-slate-500 tracking-wide", children: "Shipment Summary" }) }), _jsxs("div", { className: "space-y-2", children: [_jsxs("div", { className: "flex items-center justify-between gap-2", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide", children: "Tracking Id" }), _jsx("p", { className: "text-sm font-black text-slate-900", children: trackingId })] }), _jsx("button", { type: "button", onClick: () => navigator.clipboard.writeText(trackingId), className: "inline-flex items-center px-2 py-1 rounded-lg border border-slate-200 text-[10px] font-semibold text-slate-500 hover:bg-slate-50", children: "Copy" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs text-slate-600 mt-2", children: [_jsxs("div", { children: [_jsx("p", { className: "font-semibold text-slate-400 mb-0.5", children: "Created At" }), _jsx("p", { className: "font-medium", children: formatDateTime(createdAt) })] }), _jsxs("div", { children: [_jsx("p", { className: "font-semibold text-slate-400 mb-0.5", children: "Last Update" }), _jsx("p", { className: "font-medium", children: formatDateTime(updatedAt) })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs text-slate-600 mt-2", children: [_jsxs("div", { className: "min-w-0", children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide mb-0.5", children: "Service Type" }), _jsx("span", { className: "px-2 py-1 rounded-full text-[11px] font-semibold bg-slate-900 text-white", children: serviceType })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide mb-0.5", children: "Status" }), _jsx("span", { className: "inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold bg-violet-50 text-violet-700 border border-violet-100", children: "In destination warehouse" })] })] }), _jsxs("div", { className: "mt-3 grid grid-cols-2 gap-3 text-sm", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Estimated Charge" }), _jsx("p", { className: "text-base font-black text-slate-900", children: formatMoney(estimatedCharge) })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Actual Charge" }), _jsx("p", { className: "text-base font-black text-slate-900", children: formatMoney(actualCharge) })] })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Sender" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: sender.name || "—" }), _jsx("p", { className: "text-xs text-slate-600", children: sender.phone || "—" }), _jsx("p", { className: "text-xs text-slate-500 mt-1 line-clamp-2", children: sender.address || "—" })] }), _jsxs("div", { className: "border-t border-slate-100 pt-3", children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Receiver" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: receiver.name || "—" }), _jsx("p", { className: "text-xs text-slate-600", children: receiver.phone || "—" }), _jsx("p", { className: "text-xs text-slate-500 mt-1 line-clamp-2", children: receiver.address || "—" })] }), _jsxs("div", { className: "border-t border-slate-100 pt-3 grid grid-cols-2 gap-3 text-xs", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Pickup Branch" }), _jsx("p", { className: "font-medium text-slate-700", children: pickupBranchLabel })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Delivery Branch" }), _jsx("p", { className: "font-medium text-slate-500", children: "\u2014" })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-3", children: [_jsx("div", { className: "flex items-center justify-between mb-2", children: _jsx("p", { className: "text-[11px] font-semibold text-slate-400", children: "Parcel Info" }) }), _jsxs("div", { className: "space-y-2 text-xs text-slate-700", children: [_jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsx("span", { className: "font-semibold text-slate-500", children: "Goods Type" }), _jsx("span", { className: "font-bold text-slate-900", children: goodsType })] }), _jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsx("span", { className: "font-semibold text-slate-500", children: "Declared Value" }), _jsx("span", { className: "font-bold text-slate-900", children: declaredValue != null ? `${declaredValue} VND` : "—" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 pt-2 text-[11px]", children: [_jsxs("div", { className: "space-y-1", children: [_jsx("p", { className: "font-semibold text-slate-400", children: "Est. Volume (m\u00B3)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: estimatedVolume }), _jsx("p", { className: "font-semibold text-slate-400", children: "Est. Dimensions (L x W x H)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: estimatedDimensions }), _jsx("p", { className: "font-semibold text-slate-400", children: "Est. Weight" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: estimatedWeight })] }), _jsxs("div", { className: "space-y-1", children: [_jsx("p", { className: "font-semibold text-slate-400", children: "Actual Volume (m\u00B3)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: actualVolume }), _jsx("p", { className: "font-semibold text-slate-400", children: "Actual Dimensions (L x W x H)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: actualDimensions }), _jsx("p", { className: "font-semibold text-slate-400", children: "Actual Weight" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: actualWeight })] })] })] })] })] }), _jsx("div", { className: "space-y-4", children: _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm", children: [_jsxs("div", { className: "flex items-center justify-between mb-3", children: [_jsx("h2", { className: "text-sm font-bold text-slate-900", children: "Reconciliation checkpoint" }), _jsxs("span", { className: "text-[11px] font-semibold text-slate-400", children: ["ID: ", trackingId] })] }), _jsxs("div", { className: "space-y-3", children: [_jsxs("label", { className: "flex items-center gap-3 p-3 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: docsCollected, onChange: (e) => setDocsCollected(e.target.checked), className: "w-4 h-4" }), _jsx("span", { className: "text-sm font-semibold text-slate-700", children: "Collected all required documents and goods" })] }), _jsxs("label", { className: "flex items-center gap-3 p-3 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: receivedAllPackages, onChange: (e) => setReceivedAllPackages(e.target.checked), className: "w-4 h-4" }), _jsx("span", { className: "text-sm font-semibold text-slate-700", children: "Received all packages" })] }), _jsxs("label", { className: "flex items-center gap-3 p-3 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: sealIntact, onChange: (e) => setSealIntact(e.target.checked), className: "w-4 h-4" }), _jsx("span", { className: "text-sm font-semibold text-slate-700", children: "Package intact and sealed" })] }), _jsxs("label", { className: "flex items-center gap-3 p-3 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: routeLabelCorrect, onChange: (e) => setRouteLabelCorrect(e.target.checked), className: "w-4 h-4" }), _jsx("span", { className: "text-sm font-semibold text-slate-700", children: "Route/warehouse label is correct" })] }), _jsxs("div", { className: "flex flex-wrap justify-end gap-3 pt-2", children: [_jsx("button", { type: "button", onClick: handleMoveToIssue, className: "inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold border transition-colors bg-rose-600 border-rose-600 text-white hover:bg-rose-700", children: "Move to Issue" }), _jsx("button", { type: "button", disabled: !canMoveToOutForDelivery, onClick: handleMoveToOutForDelivery, className: "inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold border transition-colors disabled:opacity-40 disabled:cursor-not-allowed bg-slate-900 border-slate-900 text-white hover:bg-slate-800", children: "Move to out for delivery" })] })] })] }) })] }));
};
const OutForDeliveryDetail = ({ shipment, branches, onBack, onMoveToIssue, onDeliverySuccess, }) => {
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
    const [deliveryResult, setDeliveryResult] = useState("");
    const [deliveredOrderImage, setDeliveredOrderImage] = useState(null);
    const [deliveryAddressImage, setDeliveryAddressImage] = useState(null);
    const [matchedNamePhone, setMatchedNamePhone] = useState(false);
    const [failNoContact, setFailNoContact] = useState(false);
    const [failWrongAddress, setFailWrongAddress] = useState(false);
    const [failCustomerRefuse, setFailCustomerRefuse] = useState(false);
    const [failDamaged, setFailDamaged] = useState(false);
    const deliveredOrderRef = useRef(null);
    const deliveryAddressRef = useRef(null);
    const canMoveToIssue = deliveryResult === "FAIL" && (failNoContact || failWrongAddress || failCustomerRefuse || failDamaged);
    const canDeliverySuccess = deliveryResult === "SUCCESS" && !!deliveredOrderImage && !!deliveryAddressImage && matchedNamePhone;
    const handleChooseDeliveredOrderImage = () => deliveredOrderRef.current?.click();
    const handleChooseDeliveryAddressImage = () => deliveryAddressRef.current?.click();
    const handleFileChange = (e, setter) => {
        const file = e.target.files?.[0];
        if (!file)
            return;
        const url = URL.createObjectURL(file);
        setter((prev) => {
            if (prev?.startsWith("blob:"))
                URL.revokeObjectURL(prev);
            return url;
        });
        e.target.value = "";
    };
    const handleMoveToIssue = () => {
        if (!canMoveToIssue)
            return;
        alert("Move to issue (demo): Status → ISSUE. Navigating to Issue page.");
        onMoveToIssue();
    };
    const handleDeliverySuccess = () => {
        if (!canDeliverySuccess)
            return;
        alert("Delivery success (demo): Status → DELIVERED. Navigating to Delivered page.");
        onDeliverySuccess();
    };
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex items-center justify-between gap-4", children: [_jsx("button", { type: "button", onClick: onBack, className: "inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100", children: "\u2190 Back to list" }), _jsx("span", { className: "text-xs font-semibold text-slate-400", children: "Out for delivery detail" })] }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-3 gap-4", children: [_jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm", children: [_jsx("div", { className: "flex items-center justify-between mb-3", children: _jsx("span", { className: "text-xs font-bold text-slate-500 tracking-wide", children: "Shipment Summary" }) }), _jsxs("div", { className: "space-y-2", children: [_jsxs("div", { className: "flex items-center justify-between gap-2", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide", children: "Tracking Id" }), _jsx("p", { className: "text-sm font-black text-slate-900", children: trackingId })] }), _jsx("button", { type: "button", onClick: () => navigator.clipboard.writeText(trackingId), className: "inline-flex items-center px-2 py-1 rounded-lg border border-slate-200 text-[10px] font-semibold text-slate-500 hover:bg-slate-50", children: "Copy" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs text-slate-600 mt-2", children: [_jsxs("div", { children: [_jsx("p", { className: "font-semibold text-slate-400 mb-0.5", children: "Created At" }), _jsx("p", { className: "font-medium", children: formatDateTime(createdAt) })] }), _jsxs("div", { children: [_jsx("p", { className: "font-semibold text-slate-400 mb-0.5", children: "Last Update" }), _jsx("p", { className: "font-medium", children: formatDateTime(updatedAt) })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs text-slate-600 mt-2", children: [_jsxs("div", { className: "min-w-0", children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide mb-0.5", children: "Service Type" }), _jsx("span", { className: "px-2 py-1 rounded-full text-[11px] font-semibold bg-slate-900 text-white", children: serviceType })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide mb-0.5", children: "Status" }), _jsx("span", { className: "inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold bg-orange-50 text-orange-700 border border-orange-100", children: "Out for delivery" })] })] }), _jsxs("div", { className: "mt-3 grid grid-cols-2 gap-3 text-sm", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Estimated Charge" }), _jsx("p", { className: "text-base font-black text-slate-900", children: formatMoney(estimatedCharge) })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Actual Charge" }), _jsx("p", { className: "text-base font-black text-slate-900", children: formatMoney(actualCharge) })] })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Sender" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: sender.name || "—" }), _jsx("p", { className: "text-xs text-slate-600", children: sender.phone || "—" }), _jsx("p", { className: "text-xs text-slate-500 mt-1 line-clamp-2", children: sender.address || "—" })] }), _jsxs("div", { className: "border-t border-slate-100 pt-3", children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Receiver" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: receiver.name || "—" }), _jsx("p", { className: "text-xs text-slate-600", children: receiver.phone || "—" }), _jsx("p", { className: "text-xs text-slate-500 mt-1 line-clamp-2", children: receiver.address || "—" })] }), _jsxs("div", { className: "border-t border-slate-100 pt-3 grid grid-cols-2 gap-3 text-xs", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Pickup Branch" }), _jsx("p", { className: "font-medium text-slate-700", children: pickupBranchLabel })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Delivery Branch" }), _jsx("p", { className: "font-medium text-slate-500", children: "\u2014" })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-3", children: [_jsx("div", { className: "flex items-center justify-between mb-2", children: _jsx("p", { className: "text-[11px] font-semibold text-slate-400", children: "Parcel Info" }) }), _jsxs("div", { className: "space-y-2 text-xs text-slate-700", children: [_jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsx("span", { className: "font-semibold text-slate-500", children: "Goods Type" }), _jsx("span", { className: "font-bold text-slate-900", children: goodsType })] }), _jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsx("span", { className: "font-semibold text-slate-500", children: "Declared Value" }), _jsx("span", { className: "font-bold text-slate-900", children: declaredValue != null ? `${declaredValue} VND` : "—" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 pt-2 text-[11px]", children: [_jsxs("div", { className: "space-y-1", children: [_jsx("p", { className: "font-semibold text-slate-400", children: "Est. Volume (m\u00B3)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: estimatedVolume }), _jsx("p", { className: "font-semibold text-slate-400", children: "Est. Dimensions (L x W x H)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: estimatedDimensions }), _jsx("p", { className: "font-semibold text-slate-400", children: "Est. Weight" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: estimatedWeight })] }), _jsxs("div", { className: "space-y-1", children: [_jsx("p", { className: "font-semibold text-slate-400", children: "Actual Volume (m\u00B3)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: actualVolume }), _jsx("p", { className: "font-semibold text-slate-400", children: "Actual Dimensions (L x W x H)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: actualDimensions }), _jsx("p", { className: "font-semibold text-slate-400", children: "Actual Weight" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: actualWeight })] })] })] })] })] }), _jsx("div", { className: "space-y-4", children: _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm", children: [_jsx("h2", { className: "text-sm font-bold text-slate-900 mb-3", children: "Delivery Result" }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-3", children: [_jsxs("label", { className: `flex items-center gap-3 p-4 rounded-2xl border cursor-pointer transition-colors ${deliveryResult === "SUCCESS" ? "border-emerald-300 bg-emerald-50" : "border-slate-200 hover:bg-slate-50"}`, children: [_jsx("input", { type: "radio", name: "deliveryResult", value: "SUCCESS", checked: deliveryResult === "SUCCESS", onChange: () => setDeliveryResult("SUCCESS"), className: "w-4 h-4" }), _jsx("span", { className: "text-sm font-semibold text-slate-700", children: "Delivery successful" })] }), _jsxs("label", { className: `flex items-center gap-3 p-4 rounded-2xl border cursor-pointer transition-colors ${deliveryResult === "FAIL" ? "border-rose-300 bg-rose-50" : "border-slate-200 hover:bg-slate-50"}`, children: [_jsx("input", { type: "radio", name: "deliveryResult", value: "FAIL", checked: deliveryResult === "FAIL", onChange: () => setDeliveryResult("FAIL"), className: "w-4 h-4" }), _jsx("span", { className: "text-sm font-semibold text-slate-700", children: "Delivery failed" })] })] }), deliveryResult === "SUCCESS" && (_jsxs("div", { className: "mt-5 space-y-4", children: [_jsx("h3", { className: "text-sm font-bold text-slate-900", children: "Delivery successful" }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-2", children: "Photo of delivered order with signature" }), _jsxs("div", { className: "flex items-start gap-3", children: [_jsx("div", { className: "w-32 h-24 rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden flex items-center justify-center", children: deliveredOrderImage ? (_jsx("img", { src: deliveredOrderImage, alt: "Delivered", className: "w-full h-full object-cover" })) : (_jsxs("div", { className: "text-center", children: [_jsx(ImageIcon, { size: 18, className: "mx-auto text-slate-400" }), _jsx("p", { className: "text-[10px] text-slate-400 mt-1", children: "No image" })] })) }), _jsxs("div", { className: "space-y-2", children: [_jsx("button", { type: "button", onClick: handleChooseDeliveredOrderImage, className: "px-3 py-2 rounded-xl text-xs font-bold border border-slate-200 bg-white hover:bg-slate-50", children: "Upload" }), _jsx("input", { title: "Upload delivered order proof", ref: deliveredOrderRef, type: "file", accept: "image/*", className: "hidden", onChange: (e) => handleFileChange(e, setDeliveredOrderImage) })] })] })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-2", children: "Photo of delivery address" }), _jsxs("div", { className: "flex items-start gap-3", children: [_jsx("div", { className: "w-32 h-24 rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden flex items-center justify-center", children: deliveryAddressImage ? (_jsx("img", { src: deliveryAddressImage, alt: "Address", className: "w-full h-full object-cover" })) : (_jsxs("div", { className: "text-center", children: [_jsx(ImageIcon, { size: 18, className: "mx-auto text-slate-400" }), _jsx("p", { className: "text-[10px] text-slate-400 mt-1", children: "No image" })] })) }), _jsxs("div", { className: "space-y-2", children: [_jsx("button", { type: "button", onClick: handleChooseDeliveryAddressImage, className: "px-3 py-2 rounded-xl text-xs font-bold border border-slate-200 bg-white hover:bg-slate-50", children: "Upload" }), _jsx("input", { title: "Upload delivery address proof", ref: deliveryAddressRef, type: "file", accept: "image/*", className: "hidden", onChange: (e) => handleFileChange(e, setDeliveryAddressImage) })] })] })] })] }), _jsxs("label", { className: "flex items-center gap-3 p-3 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: matchedNamePhone, onChange: (e) => setMatchedNamePhone(e.target.checked), className: "w-4 h-4" }), _jsx("span", { className: "text-sm font-semibold text-slate-700", children: "Name and phone number matched" })] })] })), deliveryResult === "FAIL" && (_jsxs("div", { className: "mt-5 space-y-4", children: [_jsx("h3", { className: "text-sm font-bold text-slate-900", children: "Delivery failed" }), _jsxs("div", { className: "space-y-3", children: [_jsxs("label", { className: "flex items-center gap-3 p-3 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: failNoContact, onChange: (e) => setFailNoContact(e.target.checked), className: "w-4 h-4" }), _jsx("span", { className: "text-sm font-semibold text-slate-700", children: "Could not contact" })] }), _jsxs("label", { className: "flex items-center gap-3 p-3 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: failWrongAddress, onChange: (e) => setFailWrongAddress(e.target.checked), className: "w-4 h-4" }), _jsx("span", { className: "text-sm font-semibold text-slate-700", children: "Wrong address" })] }), _jsxs("label", { className: "flex items-center gap-3 p-3 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: failCustomerRefuse, onChange: (e) => setFailCustomerRefuse(e.target.checked), className: "w-4 h-4" }), _jsx("span", { className: "text-sm font-semibold text-slate-700", children: "Customer refused delivery" })] }), _jsxs("label", { className: "flex items-center gap-3 p-3 rounded-2xl border border-slate-200 hover:bg-slate-50 cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: failDamaged, onChange: (e) => setFailDamaged(e.target.checked), className: "w-4 h-4" }), _jsx("span", { className: "text-sm font-semibold text-slate-700", children: "Goods damaged / seal torn" })] })] })] })), _jsxs("div", { className: "flex flex-wrap justify-end gap-3 pt-6", children: [_jsx("button", { type: "button", disabled: !canMoveToIssue, onClick: handleMoveToIssue, className: "inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold border transition-colors disabled:opacity-40 disabled:cursor-not-allowed bg-rose-600 border-rose-600 text-white hover:bg-rose-700", children: "Move to Issue" }), _jsx("button", { type: "button", disabled: !canDeliverySuccess, onClick: handleDeliverySuccess, className: "inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold border transition-colors disabled:opacity-40 disabled:cursor-not-allowed bg-slate-900 border-slate-900 text-white hover:bg-slate-800", children: "Delivery success" })] })] }) })] }));
};
export default function ShipmentsInTransit({ user, setView }) {
    const isCustomer = user.role === UserRole.CUSTOMER;
    const isAdmin = user.role === UserRole.ADMIN;
    const [activeTab, setActiveTab] = useState("IN_ORIGIN_WAREHOUSE");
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
                        images: courier.images,
                        image: courier.image,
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
        const allowed = inTransitTabToStatuses[activeTab];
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
    if (activeTab === "IN_ORIGIN_WAREHOUSE" && selectedShipment) {
        return (_jsx(InOriginWarehouseDetail, { shipment: selectedShipment, branches: branches, onBack: () => setSelectedShipment(null), onMoveToInTransit: () => {
                setSelectedShipment(null);
                setActiveTab("IN_TRANSIT");
            }, onMoveToIssue: () => {
                setSelectedShipment(null);
                setView("SHIPMENTS_ISSUE");
            } }));
    }
    if (activeTab === "IN_TRANSIT" && selectedShipment) {
        return (_jsx(InTransitDetail, { shipment: selectedShipment, branches: branches, onBack: () => setSelectedShipment(null), onMoveToIssue: () => {
                setSelectedShipment(null);
                setView("SHIPMENTS_ISSUE");
            }, onMoveToDestinationWarehouse: () => {
                setSelectedShipment(null);
                setActiveTab("IN_DEST_WAREHOUSE");
            } }));
    }
    if (activeTab === "IN_DEST_WAREHOUSE" && selectedShipment) {
        return (_jsx(InDestWarehouseDetail, { shipment: selectedShipment, branches: branches, onBack: () => setSelectedShipment(null), onMoveToIssue: () => {
                setSelectedShipment(null);
                setView("SHIPMENTS_ISSUE");
            }, onMoveToOutForDelivery: () => {
                setSelectedShipment(null);
                setActiveTab("OUT_FOR_DELIVERY");
            } }));
    }
    if (activeTab === "OUT_FOR_DELIVERY" && selectedShipment) {
        return (_jsx(OutForDeliveryDetail, { shipment: selectedShipment, branches: branches, onBack: () => setSelectedShipment(null), onMoveToIssue: () => {
                setSelectedShipment(null);
                setView("SHIPMENTS_ISSUE");
            }, onDeliverySuccess: () => {
                setSelectedShipment(null);
                setView("SHIPMENTS_DELIVERED");
            } }));
    }
    return (_jsxs("div", { className: "space-y-6 animate-in fade-in duration-500", children: [_jsx("div", { className: "flex items-center justify-between", children: _jsx("h1", { className: "text-2xl font-black text-slate-900 tracking-tight", children: "In-transit Shipments" }) }), !isCustomer && (_jsx("div", { className: "w-full bg-white border border-slate-200 rounded-3xl shadow-sm p-1", children: _jsx("div", { className: "grid grid-cols-1 sm:grid-cols-4 gap-1", children: [
                        { id: "IN_ORIGIN_WAREHOUSE", label: "In origin warehouse", Icon: MapPin },
                        { id: "IN_TRANSIT", label: "In transit", Icon: Truck },
                        {
                            id: "IN_DEST_WAREHOUSE",
                            label: "In destination warehouse",
                            Icon: MapPin,
                        },
                        { id: "OUT_FOR_DELIVERY", label: "Out for delivery", Icon: Truck },
                    ].map(({ id, label, Icon }) => {
                        const active = activeTab === id;
                        return (_jsxs("button", { type: "button", onClick: () => setActiveTab(id), className: `w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl transition-all font-bold text-sm ${active
                                ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-sm"
                                : "bg-white text-slate-700 hover:bg-slate-50"}`, children: [_jsx(Icon, { size: 18, className: active ? "text-white" : "text-slate-400" }), _jsx("span", { className: "leading-none", children: label })] }, id));
                    }) }) })), _jsxs("section", { className: "bg-white rounded-[24px] border border-slate-200 shadow-sm overflow-hidden transition-all", children: [_jsxs("div", { className: "p-4 px-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between", children: [_jsxs("div", { className: "flex items-center gap-2 cursor-pointer group", onClick: () => setShowFilters(!showFilters), children: [_jsx(Filter, { size: 16, className: "text-slate-400 group-hover:text-slate-600 transition-colors" }), _jsx("span", { className: "font-bold text-slate-700 text-sm uppercase tracking-wider", children: "Filters" }), _jsx(ChevronDown, { size: 18, className: `text-slate-400 transition-transform duration-300 ${showFilters ? "rotate-180" : ""}` })] }), showFilters && (_jsxs("button", { type: "button", onClick: resetFilters, className: "flex items-center gap-2 text-slate-400 hover:text-[#f97316] text-xs font-bold transition-all px-3 py-1.5 hover:bg-orange-50 rounded-lg group", title: "Reset Filters", children: [_jsx(RotateCcw, { size: 14, className: "group-active:rotate-180 transition-transform" }), "Reset All"] }))] }), showFilters && (_jsxs("div", { className: "p-6 flex flex-col md:flex-row flex-wrap gap-6 animate-in slide-in-from-top-2 duration-200", children: [_jsxs("div", { className: "space-y-2 flex-1", children: [_jsx("label", { className: "text-sm font-bold text-slate-700 ml-1", children: "Tracking ID" }), _jsxs("div", { className: "relative", children: [_jsx(Search, { size: 16, className: "absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" }), _jsx("input", { type: "text", placeholder: "CX-88...", value: filters.orderId, onChange: (e) => {
                                                    setFilters({ ...filters, orderId: e.target.value });
                                                    setCurrentPage(1);
                                                }, className: "w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500/40 transition-all font-semibold text-slate-900" })] })] }), user.role === UserRole.ADMIN && (_jsxs("div", { className: "space-y-2 flex-1", children: [_jsx("label", { className: "text-sm font-bold text-slate-700 ml-1", children: "Branch" }), _jsxs("div", { className: "relative", children: [_jsx(MapPin, { size: 16, className: "absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" }), _jsxs("select", { "aria-label": "Filter by branch", value: filters.branch, onChange: (e) => {
                                                    setFilters({ ...filters, branch: e.target.value });
                                                    setCurrentPage(1);
                                                }, className: "w-full pl-11 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500/40 transition-all font-semibold text-slate-900 appearance-none cursor-pointer", children: [_jsx("option", { value: "", children: "All Branches" }), branches.map((branch) => (_jsx("option", { value: branch.name || branch.branch_code, children: branch.name || branch.branch_code }, branch.id || branch.branch_id)))] }), _jsx(ChevronDown, { size: 14, className: "absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" })] })] }))] }))] }), _jsxs("section", { className: "bg-white rounded-[32px] border border-slate-200 shadow-sm overflow-hidden flex flex-col min-h-[600px]", children: [_jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "w-full text-left border-collapse min-w-[1500px]", children: [_jsx("thead", { children: _jsxs("tr", { className: "bg-slate-50/80 border-b border-slate-100", children: [_jsx("th", { className: "px-4 py-5 text-[10px] font-bold text-slate-500", children: "Tracking ID" }), !isCustomer && (_jsx("th", { className: "px-4 py-5 text-[10px] font-bold text-slate-500", children: "Branch" })), !isCustomer && (_jsx("th", { className: "px-4 py-5 text-[10px] font-bold text-slate-500", children: "Fleet" })), _jsx("th", { className: "px-4 py-5 text-[10px] font-bold text-slate-500", children: "Pickup address" }), _jsx("th", { className: "px-4 py-5 text-[10px] font-bold text-slate-500", children: "Delivery address" }), _jsx("th", { className: "px-4 py-4 text-xs font-bold text-slate-500 text-center", children: _jsxs("div", { className: "flex items-center justify-center gap-1.5", children: [_jsx(Box, { size: 14 }), "Weight"] }) }), _jsx("th", { className: "px-4 py-4 text-xs font-bold text-slate-500 text-center", children: _jsxs("div", { className: "flex items-center justify-center gap-1.5", children: [_jsx(Box, { size: 14 }), "Dimensions"] }) }), _jsx("th", { className: "px-4 py-5 text-[10px] font-bold text-slate-500 text-right", children: "Fee" }), _jsx("th", { className: "px-4 py-5 text-[10px] font-bold text-slate-500 text-center", children: "Status" }), !isCustomer &&
                                                (activeTab === "IN_ORIGIN_WAREHOUSE" ||
                                                    activeTab === "IN_TRANSIT" ||
                                                    activeTab === "IN_DEST_WAREHOUSE" ||
                                                    activeTab === "OUT_FOR_DELIVERY") && (_jsx("th", { className: "px-4 py-5 text-[10px] font-bold text-slate-500 text-right", children: "Action" }))] }) }), _jsx("tbody", { className: "divide-y divide-slate-100", children: loading ? (_jsx("tr", { children: _jsx("td", { colSpan: isCustomer
                                                ? 7
                                                : activeTab === "IN_ORIGIN_WAREHOUSE" ||
                                                    activeTab === "IN_TRANSIT" ||
                                                    activeTab === "IN_DEST_WAREHOUSE" ||
                                                    activeTab === "OUT_FOR_DELIVERY"
                                                    ? 10
                                                    : 9, className: "px-6 py-20 text-center", children: _jsxs("div", { className: "flex flex-col items-center justify-center gap-4", children: [_jsx(Loader2, { size: 32, className: "animate-spin text-[#f97316]" }), _jsx("p", { className: "text-sm font-semibold text-slate-500", children: "Loading shipments..." })] }) }) })) : error ? (_jsx("tr", { children: _jsx("td", { colSpan: isCustomer
                                                ? 7
                                                : activeTab === "IN_ORIGIN_WAREHOUSE" ||
                                                    activeTab === "IN_TRANSIT" ||
                                                    activeTab === "IN_DEST_WAREHOUSE" ||
                                                    activeTab === "OUT_FOR_DELIVERY"
                                                    ? 10
                                                    : 9, className: "px-6 py-20 text-center", children: _jsxs("div", { className: "flex flex-col items-center justify-center gap-4", children: [_jsx(XCircle, { size: 32, className: "text-rose-500" }), _jsx("p", { className: "text-sm font-semibold text-slate-700", children: error }), _jsx("button", { type: "button", onClick: () => window.location.reload(), className: "px-4 py-2 bg-[#f97316] text-white rounded-lg font-bold text-sm hover:bg-[#ea580c] transition-all", children: "Retry" })] }) }) })) : paginatedData.length > 0 ? (paginatedData.map((row) => {
                                        const statusInfo = getStatusConfig(row.status);
                                        return (_jsxs("tr", { className: "hover:bg-slate-50/50 transition-colors group", children: [_jsx("td", { className: "px-4 py-5", children: _jsxs("div", { className: "flex items-center gap-2", children: [_jsxs("div", { className: "flex flex-col min-w-0", children: [_jsx("span", { className: "text-sm font-black text-slate-900 leading-none truncate", children: row.trackingId || row.id }), _jsxs("span", { className: "text-[10px] font-bold text-slate-400", children: ["ID: ", row.id] })] }), _jsx("button", { type: "button", onClick: () => handleCopy(row.id), className: "p-1.5 text-slate-300 hover:text-orange-600 transition-all hover:bg-orange-50 rounded-lg", title: "Copy ID", "aria-label": "Copy shipment id", children: copiedId === row.id ? (_jsx(ClipboardCheck, { size: 14, className: "text-emerald-500" })) : (_jsx(Copy, { size: 14 })) })] }) }), !isCustomer && (_jsx("td", { className: "px-4 py-5", children: _jsx("p", { className: "text-sm font-bold text-slate-900 leading-none whitespace-nowrap", children: row.branch }) })), !isCustomer && (_jsx("td", { className: "px-4 py-5", children: _jsx("p", { className: "text-xs font-semibold text-slate-400 whitespace-nowrap", children: row.vehicleType }) })), _jsx("td", { className: "px-4 py-5 max-w-[200px]", children: _jsx("p", { className: "text-xs font-bold text-slate-900 truncate", title: row.route.pickup, children: row.route.pickup }) }), _jsx("td", { className: "px-4 py-5 max-w-[200px]", children: _jsx("p", { className: "text-xs font-bold text-slate-900 truncate", title: row.route.delivery, children: row.route.delivery }) }), _jsx("td", { className: "px-4 py-5 text-center", children: _jsx("p", { className: "text-sm font-bold text-slate-900 whitespace-nowrap", children: row.actualWeight || row.product.weight }) }), _jsx("td", { className: "px-4 py-5 text-center", children: _jsx("p", { className: "text-[10px] text-slate-400 font-medium whitespace-nowrap", children: row.product.dimensions }) }), _jsxs("td", { className: "px-4 py-5 text-right", children: [_jsxs("p", { className: "text-sm font-black text-slate-900 whitespace-nowrap", children: ["$", (row.fee / 25000).toFixed(2)] }), row.paymentMethod && (_jsx("p", { className: "text-[10px] text-slate-400 font-medium", children: row.paymentMethod }))] }), _jsx("td", { className: "px-4 py-5 text-center", children: _jsx("span", { className: `inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold border whitespace-nowrap ${statusInfo.styles}`, children: statusInfo.label }) }), !isCustomer &&
                                                    (activeTab === "IN_ORIGIN_WAREHOUSE" ||
                                                        activeTab === "IN_TRANSIT" ||
                                                        activeTab === "IN_DEST_WAREHOUSE" ||
                                                        activeTab === "OUT_FOR_DELIVERY") && (_jsx("td", { className: "px-4 py-5 text-right", children: _jsx("button", { type: "button", onClick: () => setSelectedShipment(row), className: "inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors", children: "View detail" }) }))] }, row.id));
                                    })) : (_jsx("tr", { children: _jsx("td", { colSpan: isCustomer
                                                ? 7
                                                : activeTab === "IN_ORIGIN_WAREHOUSE" ||
                                                    activeTab === "IN_TRANSIT" ||
                                                    activeTab === "IN_DEST_WAREHOUSE" ||
                                                    activeTab === "OUT_FOR_DELIVERY"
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
