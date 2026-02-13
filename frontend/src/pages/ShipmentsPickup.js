import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useRef, useState } from "react";
import { CourierStatus, UserRole } from "../types";
import { Search, Filter, Copy, Truck, PackageSearch, DollarSign, CreditCard, PackageCheck, ChevronLeft, ChevronRight, RotateCcw, Box, ClipboardCheck, ChevronDown, Loader2, XCircle, Image as ImageIcon, } from "lucide-react";
import { CourierService, ShipmentService, BranchService } from "../services/api";
const pickupTabToStatuses = {
    ON_THE_WAY: [CourierStatus.ON_THE_WAY_PICKUP],
    CHECK_ITEM: [CourierStatus.VERIFIED_ITEM, CourierStatus.ADJUST_ITEM],
    CHECK_PRICE: [CourierStatus.CONFIRMED_PRICE, CourierStatus.ADJUSTED_PRICE],
    PAYMENT_CONFIRM: [CourierStatus.PENDING_PAYMENT, CourierStatus.CONFIRM_PAYMENT],
    PICKUP_COMPLETE: [CourierStatus.PICKUP_COMPLETED, CourierStatus.PICKUP_COMPLETE],
};
const getStatusConfig = (status) => {
    switch (status) {
        case CourierStatus.ON_THE_WAY_PICKUP:
            return { label: "ON THE WAY PICKUP", styles: "bg-orange-50 text-orange-600 border-orange-100" };
        case CourierStatus.VERIFIED_ITEM:
            return { label: "VERIFIED ITEM", styles: "bg-teal-50 text-teal-600 border-teal-100" };
        case CourierStatus.ADJUST_ITEM:
            return { label: "ADJUST ITEM", styles: "bg-amber-50 text-amber-700 border-amber-100" };
        case CourierStatus.CONFIRMED_PRICE:
            return { label: "CONFIRMED PRICE", styles: "bg-yellow-50 text-yellow-600 border-yellow-100" };
        case CourierStatus.ADJUSTED_PRICE:
            return { label: "ADJUSTED PRICE", styles: "bg-orange-50 text-orange-700 border-orange-100" };
        case CourierStatus.PENDING_PAYMENT:
            return { label: "PENDING PAYMENT", styles: "bg-rose-50 text-rose-600 border-rose-100" };
        case CourierStatus.CONFIRM_PAYMENT:
            return { label: "CONFIRM PAYMENT", styles: "bg-green-50 text-green-600 border-green-100" };
        case CourierStatus.PICKUP_COMPLETED:
            return { label: "PICKUP COMPLETE", styles: "bg-emerald-50 text-emerald-600 border-emerald-100" };
        default:
            return { label: status, styles: "bg-slate-50 text-slate-600 border-slate-100" };
    }
};
const OnTheWayPickupDetail = ({ shipment, branches, onBack, onGoToCheckItem }) => {
    const trackingId = shipment.trackingId || shipment.id;
    const createdAt = shipment.bookingDate;
    const updatedAt = shipment.updatedAt || shipment.updated_at || null;
    const serviceType = shipment.serviceType || "Standard";
    const sender = shipment.sender || {};
    const receiver = shipment.receiver || {};
    const declaredValue = shipment.declaredValue || shipment.details?.declared_value || null;
    const estimatedDimensions = shipment.product?.dimensions || shipment.details?.dimensions || "—";
    const estimatedWeight = shipment.product?.weight || shipment.details?.weight || shipment.actualWeight || "—";
    const pickupBranchId = shipment.branch_id || shipment.branchId || shipment.branch || null;
    const pickupBranchObj = branches.find((b) => (b.id || b.branch_id)?.toString() === pickupBranchId?.toString());
    const pickupBranchLabel = pickupBranchObj?.name || pickupBranchObj?.branch_code || pickupBranchId || "—";
    const vehicleType = shipment.vehicleType ||
        shipment.vehicle_type ||
        shipment.vehicle?.type ||
        shipment.vehicle?.vehicle_type ||
        "—";
    const latestPickupWindowStart = shipment.pickupWindow?.start || shipment.pickupWindowStart || "";
    const latestPickupWindowEnd = shipment.pickupWindow?.end || shipment.pickupWindowEnd || "";
    const latestPickupShift = shipment.pickupShift || "";
    const formatDateTime = (value) => {
        if (!value)
            return "—";
        const d = new Date(value);
        if (Number.isNaN(d.getTime()))
            return "—";
        return d.toLocaleString();
    };
    const formatPickupShift = (shift) => {
        switch (shift?.toUpperCase()) {
            case "MORNING":
                return "Morning";
            case "AFTERNOON":
                return "Afternoon";
            case "EVENING":
                return "Evening";
            default:
                return "—";
        }
    };
    // Calculate estimated volume from dimensions (L x W x H in cm, convert to m³)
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
        const volumeM3 = (l * w * h) / 1000000; // Convert cm³ to m³
        return volumeM3.toFixed(4);
    };
    const estimatedVolume = calculateVolume(estimatedDimensions);
    // Check item state
    const [verifiedDimensions, setVerifiedDimensions] = useState(false);
    const [verifiedWeight, setVerifiedWeight] = useState(false);
    const [verifiedImage, setVerifiedImage] = useState(false);
    const allVerified = verifiedDimensions && verifiedWeight && verifiedImage;
    const handleVerifiedItem = () => {
        if (!allVerified)
            return;
        alert("Verified item (demo): Status → VERIFIED_ITEM. Moving to Check Item tab.");
        onGoToCheckItem();
    };
    const handleAdjustItem = () => {
        if (allVerified)
            return;
        alert("Adjust item (demo): Status → ADJUST_ITEM. Moving to Check Item tab.");
        onGoToCheckItem();
    };
    // Get image URL (from shipment.details.images or shipment.images)
    const imageUrl = shipment.details?.images?.[0] || shipment.images?.[0] || shipment.image || null;
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex items-center justify-between gap-4", children: [_jsx("button", { type: "button", onClick: onBack, className: "inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100", children: "\u2190 Back to list" }), _jsx("span", { className: "text-xs font-semibold text-slate-400", children: "On The Way Pickup Detail" })] }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-3 gap-4", children: [_jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm", children: [_jsx("div", { className: "flex items-center justify-between mb-3", children: _jsx("span", { className: "text-xs font-bold text-slate-500 tracking-wide", children: "Shipment Summary" }) }), _jsxs("div", { className: "space-y-2", children: [_jsxs("div", { className: "flex items-center justify-between gap-2", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide", children: "Tracking Id" }), _jsx("p", { className: "text-sm font-black text-slate-900", children: trackingId })] }), _jsx("button", { type: "button", onClick: () => navigator.clipboard.writeText(trackingId), className: "inline-flex items-center px-2 py-1 rounded-lg border border-slate-200 text-[10px] font-semibold text-slate-500 hover:bg-slate-50", children: "Copy" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs text-slate-600 mt-2", children: [_jsxs("div", { children: [_jsx("p", { className: "font-semibold text-slate-400 mb-0.5", children: "Created At" }), _jsx("p", { className: "font-medium", children: createdAt || "—" })] }), _jsxs("div", { children: [_jsx("p", { className: "font-semibold text-slate-400 mb-0.5", children: "Last Update" }), _jsx("p", { className: "font-medium", children: updatedAt || "—" })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs text-slate-600 mt-2", children: [_jsxs("div", { className: "min-w-0", children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide mb-0.5", children: "Service Type" }), _jsx("span", { className: "px-2 py-1 rounded-full text-[11px] font-semibold bg-slate-900 text-white", children: serviceType })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide mb-0.5", children: "Status" }), _jsx("span", { className: "inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold bg-orange-50 text-orange-700 border border-orange-100", children: "Set On The Way Pickup" })] })] }), _jsxs("div", { className: "mt-3 grid grid-cols-2 gap-3 text-sm", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Estimated Charge" }), _jsx("p", { className: "text-base font-black text-slate-900", children: shipment?.fee ? `${(shipment.fee / 25000).toFixed(2)} USD` : "—" })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Actual Charge" }), _jsx("p", { className: "text-sm font-medium text-slate-400", children: "\u2014" })] })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Sender" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: sender.name || "—" }), _jsx("p", { className: "text-xs text-slate-600", children: sender.phone || "—" }), _jsx("p", { className: "text-xs text-slate-500 mt-1 line-clamp-2", children: sender.address || "—" })] }), _jsxs("div", { className: "border-t border-slate-100 pt-3", children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Receiver" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: receiver.name || "—" }), _jsx("p", { className: "text-xs text-slate-600", children: receiver.phone || "—" }), _jsx("p", { className: "text-xs text-slate-500 mt-1 line-clamp-2", children: receiver.address || "—" })] }), _jsxs("div", { className: "border-t border-slate-100 pt-3 grid grid-cols-2 gap-3 text-xs", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Pickup Branch" }), _jsx("p", { className: "font-medium text-slate-700", children: pickupBranchLabel })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Delivery Branch" }), _jsx("p", { className: "font-medium text-slate-500", children: "\u2014" })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-3", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Goods Type" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: shipment.details?.type || "Parcel" })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Declared Value" }), _jsx("p", { className: "text-sm font-medium text-slate-900", children: declaredValue != null ? `${declaredValue.toLocaleString()} VND` : "—" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Estimated Volume (m\u00B3)" }), _jsx("p", { className: "font-medium text-slate-700", children: estimatedVolume })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Actual Volume (m\u00B3)" }), _jsx("p", { className: "font-medium text-slate-500", children: "\u2014" })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Estimated Dimensions" }), _jsx("p", { className: "font-medium text-slate-700", children: estimatedDimensions })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Actual Dimensions" }), _jsx("p", { className: "font-medium text-slate-500", children: "\u2014" })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Estimated Weight" }), _jsx("p", { className: "font-medium text-slate-700", children: estimatedWeight })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Actual Weight" }), _jsx("p", { className: "font-medium text-slate-500", children: "\u2014" })] })] })] })] }), _jsx("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-6 mt-4", children: _jsxs("div", { className: "lg:col-span-12 space-y-6", children: [_jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm", children: [_jsxs("div", { className: "flex items-center justify-between mb-3", children: [_jsx("h2", { className: "text-sm font-bold text-slate-900", children: "Information" }), _jsx("span", { className: "text-[11px] font-semibold text-slate-400", children: "State: Set On The Way Pickup" })] }), _jsxs("div", { className: "space-y-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Sender" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: sender.name || "—" }), _jsx("p", { className: "text-xs text-slate-600", children: sender.phone || "—" }), _jsx("p", { className: "text-xs text-slate-500 mt-1 line-clamp-2", children: sender.address || "—" })] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Pickup Branch" }), _jsx("p", { className: "text-xs font-semibold text-slate-800", children: pickupBranchLabel })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Vehicle Type" }), _jsx("p", { className: "text-xs font-semibold text-slate-800", children: vehicleType })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Pickup Window" }), _jsx("p", { className: "text-xs font-semibold text-slate-800", children: latestPickupWindowStart || latestPickupWindowEnd
                                                                ? `${formatDateTime(latestPickupWindowStart || latestPickupWindowEnd)}`
                                                                : "—" })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Pickup Shift" }), _jsx("p", { className: "text-xs font-semibold text-slate-800", children: formatPickupShift(latestPickupShift) })] })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm", children: [_jsx("div", { className: "flex items-center justify-between mb-3", children: _jsx("h2", { className: "text-sm font-bold text-slate-900", children: "Check Item" }) }), _jsxs("div", { className: "space-y-0", children: [_jsx("div", { className: "py-4 px-2", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Estimated Dimensions (L x W x H)" }), _jsx("p", { className: "text-xs font-semibold text-slate-800", children: estimatedDimensions })] }), _jsxs("div", { className: "flex items-center gap-2 ml-2", children: [_jsx("input", { type: "checkbox", id: "verifiedDimensions", checked: verifiedDimensions, onChange: (e) => setVerifiedDimensions(e.target.checked), className: "w-5 h-5 rounded border-slate-300 text-orange-600 focus:ring-orange-500 focus:ring-2" }), _jsx("label", { htmlFor: "verifiedDimensions", className: "text-xs font-semibold text-slate-700 cursor-pointer", children: "Confirmed" })] })] }) }), _jsx("hr", { className: "border-t border-slate-100 mx-2" }), _jsxs("div", { className: "py-4 px-2", children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Estimated Volume (m\u00B3)" }), _jsx("p", { className: "text-xs font-semibold text-slate-800", children: estimatedVolume })] }), _jsx("hr", { className: "border-t border-slate-100 mx-2" }), _jsx("div", { className: "py-4 px-2", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Estimated Weight" }), _jsx("p", { className: "text-xs font-semibold text-slate-800", children: estimatedWeight })] }), _jsxs("div", { className: "flex items-center gap-2 ml-2", children: [_jsx("input", { type: "checkbox", id: "verifiedWeight", checked: verifiedWeight, onChange: (e) => setVerifiedWeight(e.target.checked), className: "w-5 h-5 rounded border-slate-300 text-orange-600 focus:ring-orange-500 focus:ring-2" }), _jsx("label", { htmlFor: "verifiedWeight", className: "text-xs font-semibold text-slate-700 cursor-pointer", children: "Confirmed" })] })] }) }), _jsx("hr", { className: "border-t border-slate-100 mx-2" }), _jsxs("div", { className: "py-4 px-2", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Order Photo" }), _jsxs("div", { className: "flex items-center gap-2 ml-2", children: [_jsx("input", { type: "checkbox", id: "verifiedImage", checked: verifiedImage, onChange: (e) => setVerifiedImage(e.target.checked), className: "w-5 h-5 rounded border-slate-300 text-orange-600 focus:ring-orange-500 focus:ring-2" }), _jsx("label", { htmlFor: "verifiedImage", className: "text-xs font-semibold text-slate-700 cursor-pointer", children: "Confirmed" })] })] }), imageUrl ? (_jsx("div", { className: "mt-2", children: _jsx("img", { src: imageUrl, alt: "Order", className: "w-full max-w-[200px] h-auto rounded-lg border border-slate-200" }) })) : (_jsx("div", { className: "mt-2 flex items-center justify-center w-full max-w-[200px] h-32 rounded-lg border-2 border-dashed border-slate-300 bg-slate-50", children: _jsxs("div", { className: "text-center", children: [_jsx(ImageIcon, { size: 24, className: "mx-auto text-slate-400 mb-1" }), _jsx("p", { className: "text-xs text-slate-400", children: "No image" })] }) }))] })] }), _jsxs("div", { className: "flex flex-wrap gap-3 justify-end mt-6", children: [_jsx("button", { type: "button", onClick: handleAdjustItem, disabled: allVerified, className: "inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold border transition-colors disabled:opacity-40 disabled:cursor-not-allowed bg-amber-500 border-amber-500 text-white hover:bg-amber-600", children: "Adjust Item" }), _jsx("button", { type: "button", onClick: handleVerifiedItem, disabled: !allVerified, className: "inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold border transition-colors disabled:opacity-40 disabled:cursor-not-allowed bg-emerald-600 border-emerald-600 text-white hover:bg-emerald-700", children: "Verified Item" })] })] })] }) })] }));
};
const CheckItemDetail = ({ shipment, branches, onBack, onGoToCheckPrice, onGoToClosed, onUpdateShipmentStatus, }) => {
    const trackingId = shipment.trackingId || shipment.id;
    const createdAt = shipment.bookingDate;
    const updatedAt = shipment.updatedAt || shipment.updated_at || null;
    const serviceType = shipment.serviceType || "Standard";
    const sender = shipment.sender || {};
    const receiver = shipment.receiver || {};
    const declaredValue = shipment.declaredValue || shipment.details?.declared_value || null;
    const goodsType = shipment.product?.category || shipment.details?.type || "—";
    const pickupBranchId = shipment.branch_id || shipment.branchId || shipment.branch || null;
    const pickupBranchObj = branches.find((b) => (b.id || b.branch_id)?.toString() === pickupBranchId?.toString());
    const pickupBranchLabel = pickupBranchObj?.name || pickupBranchObj?.branch_code || pickupBranchId || "—";
    const vehicleType = shipment.vehicleType ||
        shipment.vehicle_type ||
        shipment.vehicle?.type ||
        shipment.vehicle?.vehicle_type ||
        "—";
    const latestPickupWindowStart = shipment.pickupWindow?.start || shipment.pickupWindowStart || "";
    const latestPickupWindowEnd = shipment.pickupWindow?.end || shipment.pickupWindowEnd || "";
    const latestPickupShift = shipment.pickupShift || "";
    const estimatedDimensions = shipment.product?.dimensions || shipment.details?.dimensions || "—";
    const estimatedWeight = shipment.product?.weight || shipment.details?.weight || shipment.actualWeight || "—";
    const estimatedVolume = (() => {
        const match = estimatedDimensions?.match(/(\d+)\s*x\s*(\d+)\s*x\s*(\d+)/i);
        if (!match)
            return "—";
        const [l, w, h] = match.slice(1).map((v) => parseFloat(v));
        if (l && w && h)
            return ((l * w * h) / 1000000).toFixed(4);
        return "—";
    })();
    const actualDimensions = shipment.details?.actual_dimensions || shipment.actualDimensions || "—";
    const actualWeight = shipment.actualWeight || shipment.details?.actual_weight || "—";
    const actualVolume = (() => {
        const match = actualDimensions?.match(/(\d+)\s*x\s*(\d+)\s*x\s*(\d+)/i);
        if (!match)
            return "—";
        const [l, w, h] = match.slice(1).map((v) => parseFloat(v));
        if (l && w && h)
            return ((l * w * h) / 1000000).toFixed(4);
        return "—";
    })();
    const formatDateTime = (value) => {
        if (!value)
            return "—";
        const d = new Date(value);
        if (Number.isNaN(d.getTime()))
            return "—";
        return d.toLocaleString();
    };
    const formatPickupShift = (shift) => {
        switch (shift?.toUpperCase()) {
            case "MORNING":
                return "Morning";
            case "AFTERNOON":
                return "Afternoon";
            case "EVENING":
                return "Evening";
            default:
                return "—";
        }
    };
    const status = shipment.status;
    const isVerifiedItem = status === CourierStatus.VERIFIED_ITEM;
    const estimatedCharge = shipment.fee ?? shipment.pricing?.total ?? null;
    const actualCharge = (() => {
        if (estimatedCharge == null)
            return null;
        const estVol = parseFloat(estimatedVolume);
        const actVol = parseFloat(actualVolume);
        const volRatio = !Number.isNaN(estVol) && !Number.isNaN(actVol) && estVol > 0 ? actVol / estVol : 1;
        const estW = parseFloat(String(estimatedWeight));
        const actW = parseFloat(String(actualWeight));
        const weightRatio = !Number.isNaN(estW) && !Number.isNaN(actW) && estW > 0 ? actW / estW : 1;
        const ratio = Math.max(volRatio, weightRatio, 1);
        return Math.round(estimatedCharge * ratio);
    })();
    const priceDiff = (() => {
        if (estimatedCharge == null || actualCharge == null)
            return null;
        return Math.abs(actualCharge - estimatedCharge);
    })();
    const adjustedCharge = actualCharge;
    const formatMoney = (value) => {
        if (value == null)
            return "—";
        return `${(value / 25000).toFixed(2)}`;
    };
    const handleConfirmPrice = async () => {
        const nextStatus = isVerifiedItem ? CourierStatus.CONFIRMED_PRICE : CourierStatus.ADJUSTED_PRICE;
        await onUpdateShipmentStatus(shipment.id, nextStatus);
        onGoToCheckPrice();
    };
    const handleCancel = async () => {
        await onUpdateShipmentStatus(shipment.id, CourierStatus.CLOSED);
        onGoToClosed();
    };
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex items-center justify-between gap-4", children: [_jsx("button", { type: "button", onClick: onBack, className: "inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100", children: "\u2190 Back to list" }), _jsx("span", { className: "text-xs font-semibold text-slate-400", children: "Check Item Detail" })] }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-3 gap-4", children: [_jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm", children: [_jsx("div", { className: "flex items-center justify-between mb-3", children: _jsx("span", { className: "text-xs font-bold text-slate-500 tracking-wide", children: "Shipment Summary" }) }), _jsxs("div", { className: "space-y-2", children: [_jsxs("div", { className: "flex items-center justify-between gap-2", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide", children: "Tracking Id" }), _jsx("p", { className: "text-sm font-black text-slate-900", children: trackingId })] }), _jsx("button", { type: "button", onClick: () => navigator.clipboard.writeText(trackingId), className: "inline-flex items-center px-2 py-1 rounded-lg border border-slate-200 text-[10px] font-semibold text-slate-500 hover:bg-slate-50", children: "Copy" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs text-slate-600 mt-2", children: [_jsxs("div", { children: [_jsx("p", { className: "font-semibold text-slate-400 mb-0.5", children: "Created At" }), _jsx("p", { className: "font-medium", children: formatDateTime(createdAt) })] }), _jsxs("div", { children: [_jsx("p", { className: "font-semibold text-slate-400 mb-0.5", children: "Last Update" }), _jsx("p", { className: "font-medium", children: formatDateTime(updatedAt) })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs text-slate-600 mt-2", children: [_jsxs("div", { className: "min-w-0", children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide mb-0.5", children: "Service Type" }), _jsx("span", { className: "px-2 py-1 rounded-full text-[11px] font-semibold bg-slate-900 text-white", children: serviceType })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide mb-0.5", children: "Status" }), _jsx("span", { className: `inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold ${isVerifiedItem
                                                            ? "bg-teal-50 text-teal-700 border border-teal-100"
                                                            : "bg-amber-50 text-amber-700 border border-amber-100"}`, children: isVerifiedItem ? "Verified Item" : "Adjust Item" })] })] }), _jsxs("div", { className: "mt-3 grid grid-cols-2 gap-3 text-sm", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Estimated Charge" }), _jsx("p", { className: "text-base font-black text-slate-900", children: formatMoney(estimatedCharge) })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Actual Charge" }), _jsx("p", { className: "text-sm font-medium text-slate-400", children: "\u2014" })] })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Sender" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: sender.name || "—" }), _jsx("p", { className: "text-xs text-slate-600", children: sender.phone || "—" }), _jsx("p", { className: "text-xs text-slate-500 mt-1 line-clamp-2", children: sender.address || "—" })] }), _jsxs("div", { className: "border-t border-slate-100 pt-3", children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Receiver" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: receiver.name || "—" }), _jsx("p", { className: "text-xs text-slate-600", children: receiver.phone || "—" }), _jsx("p", { className: "text-xs text-slate-500 mt-1 line-clamp-2", children: receiver.address || "—" })] }), _jsxs("div", { className: "border-t border-slate-100 pt-3 grid grid-cols-2 gap-3 text-xs", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Pickup Branch" }), _jsx("p", { className: "font-medium text-slate-700", children: pickupBranchLabel })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Delivery Branch" }), _jsx("p", { className: "font-medium text-slate-500", children: "\u2014" })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-3", children: [_jsx("div", { className: "flex items-center justify-between mb-2", children: _jsx("p", { className: "text-[11px] font-semibold text-slate-400", children: "Parcel Info" }) }), _jsxs("div", { className: "space-y-2 text-xs text-slate-700", children: [_jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsx("span", { className: "font-semibold text-slate-500", children: "Goods Type" }), _jsx("span", { className: "font-bold text-slate-900", children: goodsType })] }), _jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsx("span", { className: "font-semibold text-slate-500", children: "Declared Value" }), _jsx("span", { className: "font-bold text-slate-900", children: declaredValue ? `${declaredValue} VND` : "—" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 pt-2 text-[11px]", children: [_jsxs("div", { className: "space-y-1", children: [_jsx("p", { className: "font-semibold text-slate-400", children: "Est. Volume (m\u00B3)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: estimatedVolume }), _jsx("p", { className: "font-semibold text-slate-400", children: "Est. Dimensions (L x W x H)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: estimatedDimensions }), _jsx("p", { className: "font-semibold text-slate-400", children: "Est. Weight" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: estimatedWeight })] }), _jsxs("div", { className: "space-y-1", children: [_jsx("p", { className: "font-semibold text-slate-400", children: "Actual Volume (m\u00B3)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: actualVolume }), _jsx("p", { className: "font-semibold text-slate-400", children: "Actual Dimensions (L x W x H)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: actualDimensions }), _jsx("p", { className: "font-semibold text-slate-400", children: "Actual Weight" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: actualWeight })] })] })] })] })] }), _jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm", children: [_jsxs("div", { className: "flex items-center justify-between mb-4", children: [_jsx("h2", { className: "text-sm font-bold text-slate-900", children: "Information" }), _jsxs("span", { className: "text-[11px] font-semibold text-slate-400", children: ["State: ", isVerifiedItem ? "Verified Item" : "Adjust Item"] })] }), _jsxs("div", { className: "space-y-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Sender" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: sender.name || "—" }), _jsx("p", { className: "text-xs text-slate-600", children: sender.phone || "—" }), _jsx("p", { className: "text-xs text-slate-500 mt-1 line-clamp-2", children: sender.address || "—" })] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Pickup Branch" }), _jsx("p", { className: "text-xs font-semibold text-slate-800", children: pickupBranchLabel })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Vehicle Type" }), _jsx("p", { className: "text-xs font-semibold text-slate-800", children: vehicleType })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Pickup Window" }), _jsx("p", { className: "text-xs font-semibold text-slate-800", children: latestPickupWindowStart || latestPickupWindowEnd
                                                            ? `${formatDateTime(latestPickupWindowStart || latestPickupWindowEnd)}`
                                                            : "—" })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Pickup Shift" }), _jsx("p", { className: "text-xs font-semibold text-slate-800", children: formatPickupShift(latestPickupShift) })] })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm", children: [_jsx("div", { className: "flex items-center justify-between mb-4", children: _jsx("h2", { className: "text-sm font-bold text-slate-900", children: "Parcel Info" }) }), _jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-6", children: [_jsx("div", { children: _jsxs("div", { className: "p-3 bg-slate-50 rounded-xl mb-3", children: [_jsx("h3", { className: "text-xs font-bold text-slate-700 mb-2", children: "Estimated (From Booking)" }), _jsxs("div", { className: "space-y-2", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Volume (m\u00B3)" }), _jsx("p", { className: "text-sm font-semibold text-slate-900", children: estimatedVolume })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Dimensions (L x W x H)" }), _jsx("p", { className: "text-sm font-semibold text-slate-900", children: estimatedDimensions })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Weight" }), _jsx("p", { className: "text-sm font-semibold text-slate-900", children: estimatedWeight })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Estimated Charge" }), _jsx("p", { className: "text-sm font-semibold text-slate-900", children: formatMoney(estimatedCharge) })] })] })] }) }), _jsx("div", { children: _jsxs("div", { className: "p-3 bg-blue-50 rounded-xl mb-3 border border-blue-100", children: [_jsx("h3", { className: "text-xs font-bold text-blue-700 mb-2", children: "Actual (From Check Item)" }), _jsxs("div", { className: "space-y-2", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Volume (m\u00B3)" }), _jsx("p", { className: "text-sm font-semibold text-slate-900", children: actualVolume })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Dimensions (L x W x H)" }), _jsx("p", { className: "text-sm font-semibold text-slate-900", children: actualDimensions })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Weight" }), _jsx("p", { className: "text-sm font-semibold text-slate-900", children: actualWeight })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Actual Charge" }), _jsx("p", { className: "text-sm font-semibold text-slate-900", children: formatMoney(actualCharge) })] })] })] }) })] }), _jsx("div", { className: "border-t border-slate-100 pt-4 mt-4", children: _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Price Difference" }), _jsx("p", { className: "text-sm font-bold text-rose-600", children: priceDiff != null ? formatMoney(priceDiff) : "—" })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Adjusted Charge" }), _jsx("p", { className: "text-sm font-bold text-blue-600", children: formatMoney(adjustedCharge) })] })] }) })] })] }), _jsxs("div", { className: "flex flex-wrap gap-3 justify-between items-center pt-2", children: [_jsx("button", { type: "button", onClick: handleCancel, className: "inline-flex items-center px-4 py-2.5 rounded-xl text-xs font-bold border transition-colors border-slate-300 text-slate-700 bg-white hover:bg-slate-50", children: "Cancel" }), _jsx("div", { className: "flex items-center gap-3", children: _jsx("button", { type: "button", onClick: handleConfirmPrice, className: "inline-flex items-center px-4 py-2.5 rounded-xl text-xs font-bold border transition-colors bg-blue-600 border-blue-600 text-white hover:bg-blue-700", children: isVerifiedItem ? "Confirm Price" : "Adjust Price" }) })] })] })] }));
};
const CheckPriceDetail = ({ shipment, branches, onBack, onConfirmPayment, onUpdateShipmentStatus, }) => {
    const trackingId = shipment.trackingId || shipment.id;
    const createdAt = shipment.bookingDate;
    const updatedAt = shipment.updatedAt || shipment.updated_at || null;
    const serviceType = shipment.serviceType || "Standard";
    const shipmentStatus = shipment.status;
    const isConfirmedPrice = shipmentStatus === CourierStatus.CONFIRMED_PRICE;
    const sender = shipment.sender || {};
    const receiver = shipment.receiver || {};
    const pickupBranchId = shipment.branch_id || shipment.branchId || shipment.branch || null;
    const pickupBranchObj = branches.find((b) => (b.id || b.branch_id)?.toString() === pickupBranchId?.toString());
    const pickupBranchLabel = pickupBranchObj?.name || pickupBranchObj?.branch_code || pickupBranchId || "—";
    const vehicleType = shipment.vehicleType ||
        shipment.vehicle_type ||
        shipment.vehicle?.type ||
        shipment.vehicle?.vehicle_type ||
        "—";
    const latestPickupWindowStart = shipment.pickupWindow?.start || shipment.pickupWindowStart || "";
    const latestPickupWindowEnd = shipment.pickupWindow?.end || shipment.pickupWindowEnd || "";
    const latestPickupShift = shipment.pickupShift || "";
    const estimatedCharge = shipment.fee ?? shipment.pricing?.total ?? null;
    const formatDateTime = (value) => {
        if (!value)
            return "—";
        const d = new Date(value);
        if (Number.isNaN(d.getTime()))
            return "—";
        return d.toLocaleString();
    };
    const formatPickupShift = (shift) => {
        switch (shift?.toUpperCase()) {
            case "MORNING":
                return "Morning";
            case "AFTERNOON":
                return "Afternoon";
            case "EVENING":
                return "Evening";
            default:
                return "—";
        }
    };
    const formatMoney = (value) => {
        if (value == null)
            return "—";
        return `$${(value / 25000).toFixed(2)}`;
    };
    // Payment method state
    const [paymentMethod, setPaymentMethod] = useState("CASH");
    const amountToCollect = estimatedCharge;
    // Get shipment details for display
    const goodsType = shipment.product?.category || shipment.details?.type || "—";
    const declaredValue = shipment.declaredValue || shipment.details?.declared_value || null;
    // Dimensions and weight for display
    const estimatedDimensions = shipment.product?.dimensions || shipment.details?.dimensions || "—";
    const estimatedWeight = shipment.product?.weight || shipment.details?.weight || shipment.actualWeight || "—";
    const estimatedVolume = (() => {
        const match = estimatedDimensions?.match(/(\d+)\s*x\s*(\d+)\s*x\s*(\d+)/i);
        if (!match)
            return "—";
        const [l, w, h] = match.slice(1).map((v) => parseFloat(v));
        if (l && w && h)
            return ((l * w * h) / 1000000).toFixed(4);
        return "—";
    })();
    const actualDimensions = shipment.details?.actual_dimensions || shipment.actualDimensions || "—";
    const actualWeight = shipment.actualWeight || shipment.details?.actual_weight || "—";
    const actualVolume = (() => {
        const match = actualDimensions?.match(/(\d+)\s*x\s*(\d+)\s*x\s*(\d+)/i);
        if (!match)
            return "—";
        const [l, w, h] = match.slice(1).map((v) => parseFloat(v));
        if (l && w && h)
            return ((l * w * h) / 1000000).toFixed(4);
        return "—";
    })();
    const actualCharge = shipment.actualFee || shipment.pricing?.adjusted_total || shipment.pricing?.total || estimatedCharge || null;
    const [cashAmountCollected, setCashAmountCollected] = useState("");
    const cashDiff = useMemo(() => {
        const target = amountToCollect ?? 0;
        const collected = parseFloat(cashAmountCollected || "0");
        if (!cashAmountCollected)
            return { label: "—", cls: "text-slate-500" };
        const diff = collected - target;
        if (Math.abs(diff) < 0.00001)
            return { label: "Matched", cls: "text-emerald-600" };
        if (diff > 0)
            return { label: `Over: ${formatMoney(diff)}`, cls: "text-amber-600" };
        return { label: `Short: ${formatMoney(Math.abs(diff))}`, cls: "text-rose-600" };
    }, [cashAmountCollected, amountToCollect]);
    const transferBank = "VP Bank";
    const transferAccountNumber = "123456789";
    const transferAccountName = "Nguyen Van A";
    const [transferAmount, setTransferAmount] = useState(() => amountToCollect ?? 0);
    const transferNote = `CX-${trackingId}`;
    useEffect(() => {
        if (amountToCollect != null) {
            setTransferAmount(amountToCollect);
        }
    }, [amountToCollect]);
    const handleCopyText = async (value) => {
        try {
            await navigator.clipboard.writeText(value);
        }
        catch (e) {
            console.error(e);
        }
    };
    const handleConfirmPayment = async () => {
        const payload = {
            amount: paymentMethod === "TRANSFER" ? transferAmount : (amountToCollect ?? 0),
            currency: "VND",
            method: paymentMethod === "TRANSFER" ? "BANK_TRANSFER" : "CASH",
            provider: "INTERNAL",
        };
        await onUpdateShipmentStatus(shipment.id, CourierStatus.PAYMENT_CONFIRMED, payload);
        onConfirmPayment();
    };
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex items-center justify-between gap-4", children: [_jsx("button", { type: "button", onClick: onBack, className: "inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100", children: "\u2190 Back to list" }), _jsx("span", { className: "text-xs font-semibold text-slate-400", children: "Check Price Detail" })] }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-3 gap-4", children: [_jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm", children: [_jsx("div", { className: "flex items-center justify-between mb-3", children: _jsx("span", { className: "text-xs font-bold text-slate-500 tracking-wide", children: "Shipment Summary" }) }), _jsxs("div", { className: "space-y-2", children: [_jsxs("div", { className: "flex items-center justify-between gap-2", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide", children: "Tracking Id" }), _jsx("p", { className: "text-sm font-black text-slate-900", children: trackingId })] }), _jsx("button", { type: "button", onClick: () => navigator.clipboard.writeText(trackingId), className: "inline-flex items-center px-2 py-1 rounded-lg border border-slate-200 text-[10px] font-semibold text-slate-500 hover:bg-slate-50", children: "Copy" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs text-slate-600 mt-2", children: [_jsxs("div", { children: [_jsx("p", { className: "font-semibold text-slate-400 mb-0.5", children: "Created At" }), _jsx("p", { className: "font-medium", children: formatDateTime(createdAt) })] }), _jsxs("div", { children: [_jsx("p", { className: "font-semibold text-slate-400 mb-0.5", children: "Last Update" }), _jsx("p", { className: "font-medium", children: formatDateTime(updatedAt) })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs text-slate-600 mt-2", children: [_jsxs("div", { className: "min-w-0", children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide mb-0.5", children: "Service Type" }), _jsx("span", { className: "px-2 py-1 rounded-full text-[11px] font-semibold bg-slate-900 text-white", children: serviceType })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide mb-0.5", children: "Status" }), _jsx("span", { className: `inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold border ${isConfirmedPrice
                                                            ? "bg-yellow-50 text-yellow-700 border-yellow-100"
                                                            : "bg-orange-50 text-orange-700 border-orange-100"}`, children: isConfirmedPrice ? "Confirm price" : "Adjusted price" })] })] }), _jsxs("div", { className: "mt-3 grid grid-cols-2 gap-3 text-sm", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Estimated Charge" }), _jsx("p", { className: "text-base font-black text-slate-900", children: formatMoney(estimatedCharge) })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Actual Charge" }), _jsx("p", { className: "text-base font-black text-slate-900", children: formatMoney(actualCharge) })] })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Sender" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: sender.name || "—" }), _jsx("p", { className: "text-xs text-slate-600", children: sender.phone || "—" }), _jsx("p", { className: "text-xs text-slate-500 mt-1 line-clamp-2", children: sender.address || "—" })] }), _jsxs("div", { className: "border-t border-slate-100 pt-3", children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Receiver" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: receiver.name || "—" }), _jsx("p", { className: "text-xs text-slate-600", children: receiver.phone || "—" }), _jsx("p", { className: "text-xs text-slate-500 mt-1 line-clamp-2", children: receiver.address || "—" })] }), _jsxs("div", { className: "border-t border-slate-100 pt-3 grid grid-cols-2 gap-3 text-xs", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Pickup Branch" }), _jsx("p", { className: "font-medium text-slate-700", children: pickupBranchLabel })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Delivery Branch" }), _jsx("p", { className: "font-medium text-slate-500", children: "\u2014" })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-3", children: [_jsx("div", { className: "flex items-center justify-between mb-2", children: _jsx("p", { className: "text-[11px] font-semibold text-slate-400", children: "Parcel Info" }) }), _jsxs("div", { className: "space-y-2 text-xs text-slate-700", children: [_jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsx("span", { className: "font-semibold text-slate-500", children: "Goods Type" }), _jsx("span", { className: "font-bold text-slate-900", children: goodsType })] }), _jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsx("span", { className: "font-semibold text-slate-500", children: "Declared Value" }), _jsx("span", { className: "font-bold text-slate-900", children: declaredValue ? `${declaredValue} VND` : "—" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 pt-2 text-[11px]", children: [_jsxs("div", { className: "space-y-1", children: [_jsx("p", { className: "font-semibold text-slate-400", children: "Est. Volume (m\u00B3)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: estimatedVolume }), _jsx("p", { className: "font-semibold text-slate-400", children: "Est. Dimensions (L x W x H)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: estimatedDimensions }), _jsx("p", { className: "font-semibold text-slate-400", children: "Est. Weight" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: estimatedWeight })] }), _jsxs("div", { className: "space-y-1", children: [_jsx("p", { className: "font-semibold text-slate-400", children: "Actual Volume (m\u00B3)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: actualVolume }), _jsx("p", { className: "font-semibold text-slate-400", children: "Actual Dimensions (L x W x H)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: actualDimensions }), _jsx("p", { className: "font-semibold text-slate-400", children: "Actual Weight" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: actualWeight })] })] })] })] })] }), _jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm", children: [_jsxs("div", { className: "flex items-center justify-between mb-3", children: [_jsx("h2", { className: "text-sm font-bold text-slate-900", children: "Information" }), _jsxs("span", { className: "text-[11px] font-semibold text-slate-400", children: ["State: ", isConfirmedPrice ? "Confirm price" : "Adjusted price"] })] }), _jsxs("div", { className: "space-y-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Sender" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: sender.name || "—" }), _jsx("p", { className: "text-xs text-slate-600", children: sender.phone || "—" }), _jsx("p", { className: "text-xs text-slate-500 mt-1 line-clamp-2", children: sender.address || "—" })] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Pickup Branch" }), _jsx("p", { className: "text-xs font-semibold text-slate-800", children: pickupBranchLabel })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Vehicle Type" }), _jsx("p", { className: "text-xs font-semibold text-slate-800", children: vehicleType })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Pickup Window" }), _jsx("p", { className: "text-xs font-semibold text-slate-800", children: latestPickupWindowStart && latestPickupWindowEnd
                                                            ? `${formatDateTime(latestPickupWindowStart)} → ${formatDateTime(latestPickupWindowEnd)}`
                                                            : "—" })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Pickup Shift" }), _jsx("p", { className: "text-xs font-semibold text-slate-800", children: formatPickupShift(latestPickupShift) })] })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4", children: [_jsx("div", { className: "flex items-center justify-between", children: _jsx("h2", { className: "text-sm font-bold text-slate-900", children: "Payment method" }) }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Amount to collect" }), _jsx("input", { "aria-label": "Amount to collect", type: "text", readOnly: true, value: formatMoney(amountToCollect), className: "w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-900" })] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: [_jsxs("button", { type: "button", onClick: () => setPaymentMethod("CASH"), className: `p-4 rounded-2xl border text-left transition-colors ${paymentMethod === "CASH"
                                            ? "border-orange-400 bg-orange-50"
                                            : "border-slate-200 hover:bg-slate-50"}`, children: [_jsx("p", { className: "text-xs font-bold text-slate-900", children: "Cash" }), _jsx("p", { className: "text-[11px] font-semibold text-slate-500", children: "Collect cash from customer" })] }), _jsxs("button", { type: "button", onClick: () => setPaymentMethod("TRANSFER"), className: `p-4 rounded-2xl border text-left transition-colors ${paymentMethod === "TRANSFER"
                                            ? "border-orange-400 bg-orange-50"
                                            : "border-slate-200 hover:bg-slate-50"}`, children: [_jsx("p", { className: "text-xs font-bold text-slate-900", children: "Bank transfer" }), _jsx("p", { className: "text-[11px] font-semibold text-slate-500", children: "Customer transfers via bank" })] })] }), _jsxs("div", { className: `rounded-2xl border p-4 ${paymentMethod === "CASH" ? "border-slate-200" : "border-slate-100 opacity-50"}`, children: [_jsx("div", { className: "flex items-center justify-between mb-3", children: _jsx("p", { className: "text-xs font-bold text-slate-900", children: "Cash" }) }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-4 items-end", children: [_jsxs("div", { className: "md:col-span-2", children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Amount collected" }), _jsx("input", { "aria-label": "Cash amount collected", type: "number", disabled: paymentMethod !== "CASH", placeholder: "Enter the amount collected", value: cashAmountCollected, onChange: (e) => setCashAmountCollected(e.target.value), className: "w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-900 disabled:bg-slate-50" }), _jsx("div", { className: "mt-2 flex flex-wrap gap-2", children: _jsx("button", { type: "button", disabled: paymentMethod !== "CASH", onClick: () => setCashAmountCollected(String(amountToCollect ?? 0)), className: "px-3 py-1.5 rounded-full text-[11px] font-bold border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50", children: "= Amount to collect" }) })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Difference" }), _jsx("p", { className: `text-sm font-black ${cashDiff.cls}`, children: cashDiff.label })] })] }), _jsx("div", { className: "flex justify-end mt-4", children: _jsx("button", { type: "button", disabled: paymentMethod !== "CASH" || !cashAmountCollected, className: "inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold border transition-colors bg-emerald-600 border-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50", children: "Confirm collection" }) })] }), _jsxs("div", { className: `rounded-2xl border p-4 ${paymentMethod === "TRANSFER" ? "border-slate-200" : "border-slate-100 opacity-50"}`, children: [_jsx("div", { className: "flex items-center justify-between mb-3", children: _jsx("p", { className: "text-xs font-bold text-slate-900", children: "Transfer Panel" }) }), _jsxs("div", { className: "space-y-3", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Bank" }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("input", { "aria-label": "Bank account", type: "text", readOnly: true, value: transferBank, className: "w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-900" }), _jsx("button", { type: "button", onClick: () => handleCopyText(transferBank), className: "px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold hover:bg-slate-50", children: "Copy" })] })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Account number" }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("input", { "aria-label": "Account number", type: "text", readOnly: true, value: transferAccountNumber, className: "w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-900" }), _jsx("button", { type: "button", onClick: () => handleCopyText(transferAccountNumber), className: "px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold hover:bg-slate-50", children: "Copy" })] })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Account name" }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("input", { "aria-label": "Account name", type: "text", readOnly: true, value: transferAccountName, className: "w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-900" }), _jsx("button", { type: "button", onClick: () => handleCopyText(transferAccountName), className: "px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold hover:bg-slate-50", children: "Copy" })] })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Amount" }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("input", { "aria-label": "Transfer amount", type: "number", disabled: paymentMethod !== "TRANSFER", value: transferAmount, onChange: (e) => setTransferAmount(parseFloat(e.target.value || "0")), className: "w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-900 disabled:bg-slate-50" }), _jsx("button", { type: "button", onClick: () => handleCopyText(String(transferAmount)), className: "px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold hover:bg-slate-50", children: "Copy" })] })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Transfer description" }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("input", { "aria-label": "Transfer description", type: "text", readOnly: true, value: transferNote, className: "w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-900" }), _jsx("button", { type: "button", onClick: () => handleCopyText(transferNote), className: "px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold hover:bg-slate-50", children: "Copy" })] })] })] })] }), _jsx("div", { className: "flex justify-end pt-2", children: _jsx("button", { type: "button", onClick: handleConfirmPayment, className: "inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold border transition-colors bg-slate-900 border-slate-900 text-white hover:bg-slate-800", children: "Confirm payment" }) })] })] })] }));
};
const PaymentConfirmDetail = ({ shipment, branches, onBack, onPickupComplete, onUpdateShipmentStatus, user, }) => {
    const status = shipment.status;
    const isConfirmed = status === CourierStatus.CONFIRM_PAYMENT;
    const trackingId = shipment.trackingId || shipment.id;
    const createdAt = shipment.bookingDate;
    const updatedAt = shipment.updatedAt || shipment.updated_at || null;
    const serviceType = shipment.serviceType || "Standard";
    const sender = shipment.sender || {};
    const receiver = shipment.receiver || {};
    const declaredValue = shipment.declaredValue || shipment.details?.declared_value || null;
    const goodsType = shipment.product?.category || shipment.details?.type || "—";
    const pickupBranchId = shipment.branch_id || shipment.branchId || shipment.branch || null;
    const pickupBranchObj = branches.find((b) => (b.id || b.branch_id)?.toString() === pickupBranchId?.toString());
    const pickupBranchLabel = pickupBranchObj?.name || pickupBranchObj?.branch_code || pickupBranchId || "—";
    const vehicleType = shipment.vehicleType ||
        shipment.vehicle_type ||
        shipment.vehicle?.type ||
        shipment.vehicle?.vehicle_type ||
        "—";
    const latestPickupWindowStart = shipment.pickupWindow?.start || shipment.pickupWindowStart || "";
    const latestPickupWindowEnd = shipment.pickupWindow?.end || shipment.pickupWindowEnd || "";
    const latestPickupShift = shipment.pickupShift || "";
    const estimatedDimensions = shipment.product?.dimensions || shipment.details?.dimensions || "—";
    const estimatedWeight = shipment.product?.weight || shipment.details?.weight || shipment.actualWeight || "—";
    const estimatedVolume = (() => {
        const match = estimatedDimensions?.match(/(\d+)\s*x\s*(\d+)\s*x\s*(\d+)/i);
        if (!match)
            return "—";
        const [l, w, h] = match.slice(1).map((v) => parseFloat(v));
        if (l && w && h)
            return ((l * w * h) / 1000000).toFixed(4);
        return "—";
    })();
    const estimatedCharge = shipment.fee ?? shipment.pricing?.total ?? null;
    const actualDimensions = shipment.details?.actual_dimensions || shipment.actualDimensions || "—";
    const actualWeight = shipment.actualWeight || shipment.details?.actual_weight || "—";
    const actualVolume = (() => {
        const match = actualDimensions?.match(/(\d+)\s*x\s*(\d+)\s*x\s*(\d+)/i);
        if (!match)
            return "—";
        const [l, w, h] = match.slice(1).map((v) => parseFloat(v));
        if (l && w && h)
            return ((l * w * h) / 1000000).toFixed(4);
        return "—";
    })();
    const actualCharge = shipment.actualFee || shipment.pricing?.adjusted_total || shipment.pricing?.total || estimatedCharge || null;
    const formatDateTime = (value) => {
        if (!value)
            return "—";
        const d = new Date(value);
        if (Number.isNaN(d.getTime()))
            return "—";
        return d.toLocaleString();
    };
    const formatPickupShift = (shift) => {
        switch (shift?.toUpperCase()) {
            case "MORNING":
                return "Morning";
            case "AFTERNOON":
                return "Afternoon";
            case "EVENING":
                return "Evening";
            default:
                return "—";
        }
    };
    const formatMoney = (value) => {
        if (value == null)
            return "—";
        return `$${(value / 25000).toFixed(2)}`;
    };
    const [uploadedImages, setUploadedImages] = useState([]);
    const fileInputRef = useRef(null);
    const isStaff = user.role === UserRole.ADMIN || user.role === UserRole.AGENT;
    const [confirmingPayment, setConfirmingPayment] = useState(false);
    const [completingPickup, setCompletingPickup] = useState(false);
    const handleConfirmPayment = async () => {
        if (!isStaff)
            return;
        try {
            setConfirmingPayment(true);
            await onUpdateShipmentStatus(shipment.id, CourierStatus.PAYMENT_CONFIRMED);
        }
        catch (e) {
            console.error(e);
            alert("Error: Could not confirm payment.");
        }
        finally {
            setConfirmingPayment(false);
        }
    };
    const handlePickupComplete = async () => {
        if (!isStaff)
            return;
        try {
            setCompletingPickup(true);
            await onUpdateShipmentStatus(shipment.id, CourierStatus.PICKUP_COMPLETED);
            onPickupComplete();
        }
        catch (e) {
            console.error(e);
            alert("Error: Could not mark pickup complete.");
        }
        finally {
            setCompletingPickup(false);
        }
    };
    const handleChooseFiles = () => {
        fileInputRef.current?.click();
    };
    const handleFileChange = (e) => {
        const files = Array.from(e.target.files || []);
        if (!files.length)
            return;
        setUploadedImages((prev) => {
            const remainingSlots = Math.max(0, 4 - prev.length);
            const selected = files.slice(0, remainingSlots);
            const newUrls = selected.map((file) => URL.createObjectURL(file));
            return [...prev, ...newUrls];
        });
        // reset input so the same file can be chosen again if needed
        e.target.value = "";
    };
    const handleRemoveImage = (idx) => {
        setUploadedImages((prev) => {
            const next = [...prev];
            const [removed] = next.splice(idx, 1);
            if (removed?.startsWith("blob:")) {
                URL.revokeObjectURL(removed);
            }
            return next;
        });
    };
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex items-center justify-between gap-4", children: [_jsx("button", { type: "button", onClick: onBack, className: "inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100", children: "\u2190 Back to list" }), _jsx("span", { className: "text-xs font-semibold text-slate-400", children: "Payment Confirm Detail" })] }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-3 gap-4", children: [_jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm", children: [_jsx("div", { className: "flex items-center justify-between mb-3", children: _jsx("span", { className: "text-xs font-bold text-slate-500 tracking-wide", children: "Shipment Summary" }) }), _jsxs("div", { className: "space-y-2", children: [_jsxs("div", { className: "flex items-center justify-between gap-2", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide", children: "Tracking Id" }), _jsx("p", { className: "text-sm font-black text-slate-900", children: trackingId })] }), _jsx("button", { type: "button", onClick: () => navigator.clipboard.writeText(trackingId), className: "inline-flex items-center px-2 py-1 rounded-lg border border-slate-200 text-[10px] font-semibold text-slate-500 hover:bg-slate-50", children: "Copy" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs text-slate-600 mt-2", children: [_jsxs("div", { children: [_jsx("p", { className: "font-semibold text-slate-400 mb-0.5", children: "Created At" }), _jsx("p", { className: "font-medium", children: formatDateTime(createdAt) })] }), _jsxs("div", { children: [_jsx("p", { className: "font-semibold text-slate-400 mb-0.5", children: "Last Update" }), _jsx("p", { className: "font-medium", children: formatDateTime(updatedAt) })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs text-slate-600 mt-2", children: [_jsxs("div", { className: "min-w-0", children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide mb-0.5", children: "Service Type" }), _jsx("span", { className: "px-2 py-1 rounded-full text-[11px] font-semibold bg-slate-900 text-white", children: serviceType })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide mb-0.5", children: "Status" }), _jsx("span", { className: "inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold bg-green-50 text-green-700 border border-green-100", children: isConfirmed ? "Confirm Payment" : "Pending Payment" })] })] }), _jsxs("div", { className: "mt-3 grid grid-cols-2 gap-3 text-sm", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Estimated Charge" }), _jsx("p", { className: "text-base font-black text-slate-900", children: formatMoney(estimatedCharge) })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Actual Charge" }), _jsx("p", { className: "text-base font-black text-slate-900", children: formatMoney(actualCharge) })] })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Sender" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: sender.name || "—" }), _jsx("p", { className: "text-xs text-slate-600", children: sender.phone || "—" }), _jsx("p", { className: "text-xs text-slate-500 mt-1 line-clamp-2", children: sender.address || "—" })] }), _jsxs("div", { className: "border-t border-slate-100 pt-3", children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Receiver" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: receiver.name || "—" }), _jsx("p", { className: "text-xs text-slate-600", children: receiver.phone || "—" }), _jsx("p", { className: "text-xs text-slate-500 mt-1 line-clamp-2", children: receiver.address || "—" })] }), _jsxs("div", { className: "border-t border-slate-100 pt-3 grid grid-cols-2 gap-3 text-xs", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Pickup Branch" }), _jsx("p", { className: "font-medium text-slate-700", children: pickupBranchLabel })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Delivery Branch" }), _jsx("p", { className: "font-medium text-slate-500", children: "\u2014" })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-3", children: [_jsx("div", { className: "flex items-center justify-between mb-2", children: _jsx("p", { className: "text-[11px] font-semibold text-slate-400", children: "Parcel Info" }) }), _jsxs("div", { className: "space-y-2 text-xs text-slate-700", children: [_jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsx("span", { className: "font-semibold text-slate-500", children: "Goods Type" }), _jsx("span", { className: "font-bold text-slate-900", children: goodsType })] }), _jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsx("span", { className: "font-semibold text-slate-500", children: "Declared Value" }), _jsx("span", { className: "font-bold text-slate-900", children: declaredValue ? `${declaredValue} VND` : "—" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 pt-2 text-[11px]", children: [_jsxs("div", { className: "space-y-1", children: [_jsx("p", { className: "font-semibold text-slate-400", children: "Est. Volume (m\u00B3)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: estimatedVolume }), _jsx("p", { className: "font-semibold text-slate-400", children: "Est. Dimensions (L x W x H)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: estimatedDimensions }), _jsx("p", { className: "font-semibold text-slate-400", children: "Est. Weight" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: estimatedWeight })] }), _jsxs("div", { className: "space-y-1", children: [_jsx("p", { className: "font-semibold text-slate-400", children: "Actual Volume (m\u00B3)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: actualVolume }), _jsx("p", { className: "font-semibold text-slate-400", children: "Actual Dimensions (L x W x H)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: actualDimensions }), _jsx("p", { className: "font-semibold text-slate-400", children: "Actual Weight" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: actualWeight })] })] })] })] })] }), _jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm", children: [_jsxs("div", { className: "flex items-center justify-between mb-3", children: [_jsx("h2", { className: "text-sm font-bold text-slate-900", children: "Information" }), _jsxs("span", { className: "text-[11px] font-semibold text-slate-400", children: ["State: ", isConfirmed ? "Confirm Payment" : "Pending Payment"] })] }), _jsxs("div", { className: "space-y-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Sender" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: sender.name || "—" }), _jsx("p", { className: "text-xs text-slate-600", children: sender.phone || "—" }), _jsx("p", { className: "text-xs text-slate-500 mt-1 line-clamp-2", children: sender.address || "—" })] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Pickup Branch" }), _jsx("p", { className: "text-xs font-semibold text-slate-800", children: pickupBranchLabel })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Vehicle Type" }), _jsx("p", { className: "text-xs font-semibold text-slate-800", children: vehicleType })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Pickup Window" }), _jsx("p", { className: "text-xs font-semibold text-slate-800", children: latestPickupWindowStart && latestPickupWindowEnd
                                                            ? `${formatDateTime(latestPickupWindowStart)} → ${formatDateTime(latestPickupWindowEnd)}`
                                                            : "—" })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Pickup Shift" }), _jsx("p", { className: "text-xs font-semibold text-slate-800", children: formatPickupShift(latestPickupShift) })] })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4", children: [_jsxs("div", { className: "flex items-center justify-between mb-2", children: [_jsx("h2", { className: "text-sm font-bold text-slate-900", children: "Waybill & Proof" }), _jsx("span", { className: "text-[11px] font-semibold text-slate-400", children: "Max 4 images" })] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-4 items-start", children: [_jsxs("div", { className: "md:col-span-1 space-y-2", children: [_jsx("p", { className: "text-xs text-slate-600", children: "Print Waybill" }), _jsx("button", { type: "button", className: "inline-flex items-center px-3 py-2 rounded-xl text-xs font-bold border bg-white border-slate-200 text-slate-700 hover:bg-slate-50", children: "Download / Print" })] }), _jsxs("div", { className: "md:col-span-2 space-y-3", children: [_jsxs("div", { className: "flex flex-wrap gap-3", children: [uploadedImages.map((url, idx) => (_jsxs("div", { className: "relative w-28 h-20 rounded-xl border border-slate-200 overflow-hidden bg-slate-50", children: [_jsx("img", { src: url, alt: `Proof ${idx + 1}`, className: "w-full h-full object-cover" }), _jsx("button", { type: "button", onClick: () => handleRemoveImage(idx), className: "absolute top-1 right-1 bg-white/90 border border-slate-200 text-[10px] font-bold px-1.5 py-0.5 rounded-full shadow-sm hover:bg-rose-50 hover:text-rose-600", "aria-label": `Remove proof image ${idx + 1}`, children: "\u00D7" })] }, url))), uploadedImages.length < 4 && (_jsx("button", { type: "button", onClick: handleChooseFiles, className: "w-28 h-20 rounded-xl border-2 border-dashed border-slate-200 text-xs text-slate-400 hover:border-orange-400 hover:text-orange-500 flex items-center justify-center", children: "+ Upload" })), _jsx("input", { ref: fileInputRef, type: "file", accept: "image/*", multiple: true, onChange: handleFileChange, className: "hidden", "aria-label": "Upload proof images" })] }), _jsx("p", { className: "text-[11px] text-slate-500", children: "Demo only: click Upload to add placeholder images (max 4)." })] })] })] }), _jsxs("div", { className: "flex flex-wrap gap-3 justify-end", children: [isStaff && (_jsxs("button", { type: "button", onClick: handleConfirmPayment, disabled: confirmingPayment || isConfirmed, className: `inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition-colors ${confirmingPayment || isConfirmed
                                    ? "bg-slate-200 border-slate-200 text-slate-500 cursor-not-allowed"
                                    : "bg-slate-900 border-slate-900 text-white hover:bg-slate-800"}`, children: [confirmingPayment && _jsx(Loader2, { size: 14, className: "animate-spin" }), "Confirm payment"] })), isStaff && (_jsxs("button", { type: "button", onClick: handlePickupComplete, disabled: completingPickup, className: `inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition-colors ${completingPickup
                                    ? "bg-slate-200 border-slate-200 text-slate-500 cursor-not-allowed"
                                    : "bg-slate-900 border-slate-900 text-white hover:bg-slate-800"}`, children: [completingPickup && _jsx(Loader2, { size: 14, className: "animate-spin" }), "Pickup Complete"] }))] })] })] }));
};
const PickupCompleteDetail = ({ shipment, branches, onBack, onCreatedReconciliation, onUpdateShipmentStatus, user, }) => {
    const trackingId = shipment.trackingId || shipment.id;
    const createdAt = shipment.bookingDate;
    const updatedAt = shipment.updatedAt || shipment.updated_at || null;
    const serviceType = shipment.serviceType || "Standard";
    const sender = shipment.sender || {};
    const receiver = shipment.receiver || {};
    const declaredValue = shipment.declaredValue || shipment.details?.declared_value || null;
    const goodsType = shipment.product?.category || shipment.details?.type || "—";
    const pickupBranchId = shipment.branch_id || shipment.branchId || shipment.branch || null;
    const pickupBranchObj = branches.find((b) => (b.id || b.branch_id)?.toString() === pickupBranchId?.toString());
    const pickupBranchLabel = pickupBranchObj?.name || pickupBranchObj?.branch_code || pickupBranchId || "—";
    const vehicleType = shipment.vehicleType ||
        shipment.vehicle_type ||
        shipment.vehicle?.type ||
        shipment.vehicle?.vehicle_type ||
        "—";
    const latestPickupWindowStart = shipment.pickupWindow?.start || shipment.pickupWindowStart || "";
    const latestPickupWindowEnd = shipment.pickupWindow?.end || shipment.pickupWindowEnd || "";
    const latestPickupShift = shipment.pickupShift || "";
    const estimatedDimensions = shipment.product?.dimensions || shipment.details?.dimensions || "—";
    const estimatedWeight = shipment.product?.weight || shipment.details?.weight || shipment.actualWeight || "—";
    const estimatedVolume = (() => {
        const match = estimatedDimensions?.match(/(\d+)\s*x\s*(\d+)\s*x\s*(\d+)/i);
        if (!match)
            return "—";
        const [l, w, h] = match.slice(1).map((v) => parseFloat(v));
        if (l && w && h)
            return ((l * w * h) / 1000000).toFixed(4);
        return "—";
    })();
    const estimatedCharge = shipment.fee ?? shipment.pricing?.total ?? null;
    const actualDimensions = shipment.details?.actual_dimensions || shipment.actualDimensions || "—";
    const actualWeight = shipment.actualWeight || shipment.details?.actual_weight || "—";
    const actualVolume = (() => {
        const match = actualDimensions?.match(/(\d+)\s*x\s*(\d+)\s*x\s*(\d+)/i);
        if (!match)
            return "—";
        const [l, w, h] = match.slice(1).map((v) => parseFloat(v));
        if (l && w && h)
            return ((l * w * h) / 1000000).toFixed(4);
        return "—";
    })();
    const actualCharge = shipment.actualFee || shipment.pricing?.adjusted_total || shipment.pricing?.total || estimatedCharge || null;
    const formatDateTime = (value) => {
        if (!value)
            return "—";
        const d = new Date(value);
        if (Number.isNaN(d.getTime()))
            return "—";
        return d.toLocaleString();
    };
    const formatPickupShift = (shift) => {
        switch (shift?.toUpperCase()) {
            case "MORNING":
                return "Morning";
            case "AFTERNOON":
                return "Afternoon";
            case "EVENING":
                return "Evening";
            default:
                return "—";
        }
    };
    const formatMoney = (value) => {
        if (value == null)
            return "—";
        return `$${(value / 25000).toFixed(2)}`;
    };
    const [reconShift, setReconShift] = useState("");
    const [checkInTime, setCheckInTime] = useState(() => {
        const d = new Date();
        const pad = (n) => String(n).padStart(2, "0");
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    });
    const isStaff = user.role === UserRole.ADMIN || user.role === UserRole.AGENT;
    const [creatingRecon, setCreatingRecon] = useState(false);
    const handleCreateReconciliation = async () => {
        if (!isStaff)
            return;
        if (!reconShift) {
            alert("Please choose shift.");
            return;
        }
        try {
            setCreatingRecon(true);
            await onUpdateShipmentStatus(shipment.id, CourierStatus.IN_ORIGIN_WAREHOUSE, {
                reconShift,
                checkInTime,
            });
            onCreatedReconciliation();
        }
        catch (e) {
            console.error(e);
            alert("Error: Could not create reconciliation session.");
        }
        finally {
            setCreatingRecon(false);
        }
    };
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex items-center justify-between gap-4", children: [_jsx("button", { type: "button", onClick: onBack, className: "inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100", children: "\u2190 Back to list" }), _jsx("span", { className: "text-xs font-semibold text-slate-400", children: "Pickup Complete Detail" })] }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-3 gap-4", children: [_jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm", children: [_jsx("div", { className: "flex items-center justify-between mb-3", children: _jsx("span", { className: "text-xs font-bold text-slate-500 tracking-wide", children: "Shipment Summary" }) }), _jsxs("div", { className: "space-y-2", children: [_jsxs("div", { className: "flex items-center justify-between gap-2", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide", children: "Tracking Id" }), _jsx("p", { className: "text-sm font-black text-slate-900", children: trackingId })] }), _jsx("button", { type: "button", onClick: () => navigator.clipboard.writeText(trackingId), className: "inline-flex items-center px-2 py-1 rounded-lg border border-slate-200 text-[10px] font-semibold text-slate-500 hover:bg-slate-50", children: "Copy" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs text-slate-600 mt-2", children: [_jsxs("div", { children: [_jsx("p", { className: "font-semibold text-slate-400 mb-0.5", children: "Created At" }), _jsx("p", { className: "font-medium", children: formatDateTime(createdAt) })] }), _jsxs("div", { children: [_jsx("p", { className: "font-semibold text-slate-400 mb-0.5", children: "Last Update" }), _jsx("p", { className: "font-medium", children: formatDateTime(updatedAt) })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs text-slate-600 mt-2", children: [_jsxs("div", { className: "min-w-0", children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide mb-0.5", children: "Service Type" }), _jsx("span", { className: "px-2 py-1 rounded-full text-[11px] font-semibold bg-slate-900 text-white", children: serviceType })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide mb-0.5", children: "Status" }), _jsx("span", { className: "inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100", children: "Pickup complete" })] })] }), _jsxs("div", { className: "mt-3 grid grid-cols-2 gap-3 text-sm", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Estimated Charge" }), _jsx("p", { className: "text-base font-black text-slate-900", children: formatMoney(estimatedCharge) })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Actual Charge" }), _jsx("p", { className: "text-base font-black text-slate-900", children: formatMoney(actualCharge) })] })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Sender" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: sender.name || "—" }), _jsx("p", { className: "text-xs text-slate-600", children: sender.phone || "—" }), _jsx("p", { className: "text-xs text-slate-500 mt-1 line-clamp-2", children: sender.address || "—" })] }), _jsxs("div", { className: "border-t border-slate-100 pt-3", children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Receiver" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: receiver.name || "—" }), _jsx("p", { className: "text-xs text-slate-600", children: receiver.phone || "—" }), _jsx("p", { className: "text-xs text-slate-500 mt-1 line-clamp-2", children: receiver.address || "—" })] }), _jsxs("div", { className: "border-t border-slate-100 pt-3 grid grid-cols-2 gap-3 text-xs", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Pickup Branch" }), _jsx("p", { className: "font-medium text-slate-700", children: pickupBranchLabel })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Delivery Branch" }), _jsx("p", { className: "font-medium text-slate-500", children: "\u2014" })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-3", children: [_jsx("div", { className: "flex items-center justify-between mb-2", children: _jsx("p", { className: "text-[11px] font-semibold text-slate-400", children: "Parcel Info" }) }), _jsxs("div", { className: "space-y-2 text-xs text-slate-700", children: [_jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsx("span", { className: "font-semibold text-slate-500", children: "Goods Type" }), _jsx("span", { className: "font-bold text-slate-900", children: goodsType })] }), _jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsx("span", { className: "font-semibold text-slate-500", children: "Declared Value" }), _jsx("span", { className: "font-bold text-slate-900", children: declaredValue ? `${declaredValue} VND` : "—" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 pt-2 text-[11px]", children: [_jsxs("div", { className: "space-y-1", children: [_jsx("p", { className: "font-semibold text-slate-400", children: "Est. Volume (m\u00B3)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: estimatedVolume }), _jsx("p", { className: "font-semibold text-slate-400", children: "Est. Dimensions (L x W x H)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: estimatedDimensions }), _jsx("p", { className: "font-semibold text-slate-400", children: "Est. Weight" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: estimatedWeight })] }), _jsxs("div", { className: "space-y-1", children: [_jsx("p", { className: "font-semibold text-slate-400", children: "Actual Volume (m\u00B3)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: actualVolume }), _jsx("p", { className: "font-semibold text-slate-400", children: "Actual Dimensions (L x W x H)" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: actualDimensions }), _jsx("p", { className: "font-semibold text-slate-400", children: "Actual Weight" }), _jsx("p", { className: "text-xs font-bold text-slate-900", children: actualWeight })] })] })] })] })] }), _jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm", children: [_jsxs("div", { className: "flex items-center justify-between mb-3", children: [_jsx("h2", { className: "text-sm font-bold text-slate-900", children: "Information" }), _jsx("span", { className: "text-[11px] font-semibold text-slate-400", children: "State: Pickup complete" })] }), _jsxs("div", { className: "space-y-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Sender" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: sender.name || "—" }), _jsx("p", { className: "text-xs text-slate-600", children: sender.phone || "—" }), _jsx("p", { className: "text-xs text-slate-500 mt-1 line-clamp-2", children: sender.address || "—" })] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Pickup Branch" }), _jsx("p", { className: "text-xs font-semibold text-slate-800", children: pickupBranchLabel })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Vehicle Type" }), _jsx("p", { className: "text-xs font-semibold text-slate-800", children: vehicleType })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Pickup Window" }), _jsx("p", { className: "text-xs font-semibold text-slate-800", children: latestPickupWindowStart && latestPickupWindowEnd
                                                            ? `${formatDateTime(latestPickupWindowStart)} → ${formatDateTime(latestPickupWindowEnd)}`
                                                            : "—" })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Pickup Shift" }), _jsx("p", { className: "text-xs font-semibold text-slate-800", children: formatPickupShift(latestPickupShift) })] })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm", children: [_jsx("div", { className: "flex items-center justify-between mb-3", children: _jsx("h2", { className: "text-sm font-bold text-slate-900", children: "Create Reconciliation Session" }) }), _jsx("div", { className: "grid grid-cols-1 lg:grid-cols-12 gap-4", children: _jsxs("div", { className: "lg:col-span-12 space-y-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-2", children: "Select shift" }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-3", children: [_jsxs("label", { className: `flex items-center gap-3 p-4 rounded-2xl border cursor-pointer transition-colors ${reconShift === "SHIFT_1" ? "border-orange-400 bg-orange-50" : "border-slate-200 hover:bg-slate-50"}`, children: [_jsx("input", { type: "radio", name: "reconShift", checked: reconShift === "SHIFT_1", onChange: () => setReconShift("SHIFT_1"), className: "w-4 h-4" }), _jsxs("div", { children: [_jsx("p", { className: "text-xs font-bold text-slate-900", children: "Ca 1" }), _jsx("p", { className: "text-[11px] font-semibold text-slate-500", children: "7h-12h" })] })] }), _jsxs("label", { className: `flex items-center gap-3 p-4 rounded-2xl border cursor-pointer transition-colors ${reconShift === "SHIFT_2" ? "border-orange-400 bg-orange-50" : "border-slate-200 hover:bg-slate-50"}`, children: [_jsx("input", { type: "radio", name: "reconShift", checked: reconShift === "SHIFT_2", onChange: () => setReconShift("SHIFT_2"), className: "w-4 h-4" }), _jsxs("div", { children: [_jsx("p", { className: "text-xs font-bold text-slate-900", children: "Ca 2" }), _jsx("p", { className: "text-[11px] font-semibold text-slate-500", children: "13h-18h" })] })] })] })] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Check-in Time" }), _jsx("input", { "aria-label": "Check-in time", type: "datetime-local", value: checkInTime, onChange: (e) => setCheckInTime(e.target.value), className: "w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-900" })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Tracking ID for Reconciliation" }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("input", { "aria-label": "Tracking ID", type: "text", value: trackingId, readOnly: true, className: "w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-900" }), _jsx("button", { type: "button", onClick: () => navigator.clipboard.writeText(trackingId), className: "p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50", title: "Copy", children: _jsx(Copy, { size: 16 }) })] })] })] }), _jsx("div", { className: "flex justify-end", children: isStaff && (_jsxs("button", { type: "button", onClick: handleCreateReconciliation, disabled: creatingRecon, className: `inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition-colors ${creatingRecon
                                                    ? "bg-slate-200 border-slate-200 text-slate-500 cursor-not-allowed"
                                                    : "bg-slate-900 border-slate-900 text-white hover:bg-slate-800"}`, children: [creatingRecon && _jsx(Loader2, { size: 14, className: "animate-spin" }), "Create Reconciliation Session"] })) })] }) })] })] })] }));
};
export default function ShipmentsPickup({ user }) {
    const isCustomer = user.role === UserRole.CUSTOMER;
    const isAdmin = user.role === UserRole.ADMIN;
    const isStaff = user.role === UserRole.ADMIN || user.role === UserRole.AGENT;
    const [activeTab, setActiveTab] = useState("ON_THE_WAY");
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
                const allowedStatuses = pickupTabToStatuses[activeTab];
                const statusParam = allowedStatuses.join(",");
                const params = { per_page: 1000, status: statusParam };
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
                        branch: String(courier.branchId ?? courier.branch_id ?? ""),
                        vehicleType: courier.vehicleType || "N/A",
                        sender: courier.sender,
                        receiver: courier.receiver,
                        route: {
                            pickup: courier.sender.address,
                            delivery: courier.receiver.address,
                        },
                        serviceType: courier.serviceType || "Standard",
                        product: {
                            category: courier.details?.type,
                            weight: courier.details?.weight,
                            dimensions: courier.details?.dimensions,
                        },
                        details: courier.details,
                        fee: courier.fee,
                        actualWeight: courier.actualWeight,
                        status: courier.status,
                        bookingDate: courier.bookingDate,
                        updatedAt: courier.updatedAt,
                        paymentMethod: courier.paymentMethod,
                        pickupWindow: courier.pickupWindow,
                        pickupWindowStart: courier.pickupWindowStart,
                        pickupWindowEnd: courier.pickupWindowEnd,
                        pickupShift: courier.pickupShift,
                        branchId: courier.branchId,
                    }));
                    setRows(transformed);
                }
                else {
                    setError("Failed to fetch shipments");
                }
            }
            catch (e) {
                console.error(e);
                setError("Failed to fetch shipments");
            }
            finally {
                setLoading(false);
            }
        };
        if (activeTab === "PAYMENT_CONFIRM" && user.role === UserRole.CUSTOMER) {
            setRows([]);
            setLoading(false);
            return;
        }
        fetchData();
    }, [activeTab, user.role]);
    useEffect(() => {
        const fetchBranches = async () => {
            try {
                const resp = await BranchService.getAll({ per_page: 1000 });
                if (resp.data?.success) {
                    setBranches(resp.data.data || []);
                }
            }
            catch (e) {
                console.error(e);
            }
        };
        if (isAdmin)
            fetchBranches();
    }, [isAdmin]);
    useEffect(() => setCurrentPage(1), [activeTab]);
    const handleCopy = (id) => {
        navigator.clipboard.writeText(id);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 1500);
    };
    const filtered = useMemo(() => {
        const allowed = pickupTabToStatuses[activeTab];
        return rows.filter((r) => allowed.includes(r.status));
    }, [rows, activeTab]);
    const finalData = useMemo(() => {
        return filtered.filter((item) => {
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
    }, [filtered, filters, user, isCustomer, branches]);
    const itemsPerPage = 10;
    const totalPages = Math.max(1, Math.ceil(finalData.length / itemsPerPage));
    const safePage = Math.min(Math.max(1, currentPage), totalPages);
    const paginatedData = finalData.slice((safePage - 1) * itemsPerPage, safePage * itemsPerPage);
    if (activeTab === "ON_THE_WAY" && selectedShipment) {
        return (_jsx(OnTheWayPickupDetail, { shipment: selectedShipment, branches: branches, onBack: () => setSelectedShipment(null), onGoToCheckItem: () => {
                setSelectedShipment(null);
                setActiveTab("CHECK_ITEM");
            } }));
    }
    const handleUpdateShipmentStatus = async (shipmentId, status, payload) => {
        try {
            await ShipmentService.updateStatus(shipmentId, { status: String(status), payload });
            setRows((prevRows) => prevRows.map((row) => row.id === shipmentId ? { ...row, status, updatedAt: new Date().toISOString() } : row));
        }
        catch (error) {
            console.error("Failed to update shipment status:", error);
            alert("Error: Could not update shipment status.");
            // Optionally re-throw or handle the error more gracefully
            throw error;
        }
    };
    if (activeTab === "CHECK_ITEM" && selectedShipment) {
        return (_jsx(CheckItemDetail, { shipment: selectedShipment, branches: branches, onBack: () => setSelectedShipment(null), onGoToCheckPrice: () => {
                setSelectedShipment(null);
                setActiveTab("CHECK_PRICE");
            }, onGoToClosed: () => {
                setSelectedShipment(null);
            }, onUpdateShipmentStatus: handleUpdateShipmentStatus }));
    }
    if (activeTab === "CHECK_PRICE" && selectedShipment) {
        return (_jsx(CheckPriceDetail, { shipment: selectedShipment, branches: branches, onBack: () => setSelectedShipment(null), onConfirmPayment: () => {
                setSelectedShipment(null);
                setActiveTab("PAYMENT_CONFIRM");
            }, onUpdateShipmentStatus: handleUpdateShipmentStatus }));
    }
    if (activeTab === "PAYMENT_CONFIRM" && selectedShipment) {
        if (user.role === UserRole.CUSTOMER) {
            setSelectedShipment(null);
            setActiveTab("ON_THE_WAY");
            return null;
        }
        return (_jsx(PaymentConfirmDetail, { shipment: selectedShipment, branches: branches, onBack: () => setSelectedShipment(null), onPickupComplete: () => {
                setSelectedShipment(null);
                setActiveTab("PICKUP_COMPLETE");
            }, onUpdateShipmentStatus: handleUpdateShipmentStatus, user: user }));
    }
    if (activeTab === "PICKUP_COMPLETE" && selectedShipment) {
        if (!isStaff) {
            setSelectedShipment(null);
            setActiveTab("ON_THE_WAY");
            return null;
        }
        return (_jsx(PickupCompleteDetail, { shipment: selectedShipment, branches: branches, onBack: () => setSelectedShipment(null), onCreatedReconciliation: () => {
                setSelectedShipment(null);
                setActiveTab("ON_THE_WAY");
            }, onUpdateShipmentStatus: handleUpdateShipmentStatus, user: user }));
    }
    return (_jsxs("div", { className: "space-y-6 animate-in fade-in duration-500", children: [_jsx("div", { className: "flex items-center justify-between", children: _jsx("h1", { className: "text-2xl font-black text-slate-900 tracking-tight", children: "Pickup Shipments" }) }), _jsx("div", { className: "w-full bg-white border border-slate-200 rounded-3xl shadow-sm p-1", children: _jsx("div", { className: "grid grid-cols-1 sm:grid-cols-6 gap-1", children: (isCustomer
                        ? [{ id: "ON_THE_WAY", label: "Set On The Way Pickup", Icon: Truck }]
                        : [
                            { id: "ON_THE_WAY", label: "Set On The Way Pickup", Icon: Truck },
                            { id: "CHECK_ITEM", label: "Check Item", Icon: PackageSearch },
                            { id: "CHECK_PRICE", label: "Check Price", Icon: DollarSign },
                            ...(user.role === UserRole.CUSTOMER
                                ? []
                                : [
                                    {
                                        id: "PAYMENT_CONFIRM",
                                        label: "Payment Confirm",
                                        Icon: CreditCard,
                                    },
                                ]),
                            { id: "PICKUP_COMPLETE", label: "Pickup Complete", Icon: PackageCheck },
                        ]).map(({ id, label, Icon }) => {
                        const active = activeTab === id;
                        return (_jsxs("button", { type: "button", onClick: () => setActiveTab(id), className: `w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl transition-all font-bold text-sm ${active
                                ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-sm"
                                : "bg-white text-slate-700 hover:bg-slate-50"}`, children: [_jsx(Icon, { size: 18, className: active ? "text-white" : "text-slate-400" }), _jsx("span", { className: "leading-none", children: label })] }, id));
                    }) }) }), _jsxs("section", { className: "bg-white rounded-[24px] border border-slate-200 shadow-sm overflow-hidden transition-all", children: [_jsxs("div", { className: "p-4 px-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between", children: [_jsxs("div", { className: "flex items-center gap-2 cursor-pointer group", onClick: () => setShowFilters(!showFilters), children: [_jsx(Filter, { size: 16, className: "text-slate-400 group-hover:text-slate-600 transition-colors" }), _jsx("span", { className: "font-bold text-slate-700 text-sm uppercase tracking-wider", children: "Filters" }), _jsx(ChevronDown, { size: 18, className: `text-slate-400 transition-transform duration-300 ${showFilters ? "rotate-180" : ""}` })] }), showFilters && (_jsxs("button", { onClick: () => setFilters({ orderId: "", branch: "", serviceType: "" }), className: "flex items-center gap-2 text-slate-400 hover:text-[#f97316] text-xs font-bold transition-all px-3 py-1.5 hover:bg-orange-50 rounded-lg group", title: "Reset Filters", children: [_jsx(RotateCcw, { size: 14, className: "group-active:rotate-180 transition-transform" }), "Reset All"] }))] }), showFilters && (_jsxs("div", { className: "p-6 flex flex-col md:flex-row flex-wrap gap-6 animate-in slide-in-from-top-2 duration-200", children: [_jsxs("div", { className: "space-y-2 flex-1 min-w-[280px]", children: [_jsx("label", { className: "text-sm font-bold text-slate-700 ml-1", children: "Tracking ID" }), _jsxs("div", { className: "relative", children: [_jsx(Search, { size: 16, className: "absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" }), _jsx("input", { "aria-label": "Search by tracking ID", type: "text", placeholder: "CX-88...", value: filters.orderId, onChange: (e) => {
                                                    setFilters({ ...filters, orderId: e.target.value });
                                                    setCurrentPage(1);
                                                }, className: "w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500/40 transition-all font-semibold text-slate-900" })] })] }), user.role === UserRole.ADMIN && (_jsxs("div", { className: "space-y-2 flex-1 min-w-[280px]", children: [_jsx("label", { className: "text-sm font-bold text-slate-700 ml-1", children: "Branch" }), _jsxs("div", { className: "relative", children: [_jsx(Truck, { size: 16, className: "absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" }), _jsxs("select", { "aria-label": "Filter by branch", value: filters.branch, onChange: (e) => {
                                                    setFilters({ ...filters, branch: e.target.value });
                                                    setCurrentPage(1);
                                                }, className: "w-full pl-11 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500/40 transition-all font-semibold text-slate-900 appearance-none cursor-pointer", children: [_jsx("option", { value: "", children: "All Branches" }), branches.map((branch) => (_jsx("option", { value: branch.name || branch.branch_code, children: branch.name || branch.branch_code }, branch.id || branch.branch_id)))] }), _jsx(ChevronDown, { size: 14, className: "absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" })] })] }))] }))] }), _jsxs("section", { className: "bg-white rounded-[32px] border border-slate-200 shadow-sm overflow-hidden flex flex-col min-h-[600px]", children: [_jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "w-full text-left border-collapse min-w-[1500px]", children: [_jsx("thead", { children: _jsxs("tr", { className: "bg-slate-50/80 border-b border-slate-100", children: [_jsx("th", { className: "px-4 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest", children: "Tracking ID" }), !isCustomer && (_jsx("th", { className: "px-4 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest", children: "Branch" })), !isCustomer && (_jsx("th", { className: "px-4 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest", children: "Fleet" })), _jsx("th", { className: "px-4 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest", children: "Pickup Address" }), _jsx("th", { className: "px-4 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest", children: "Delivery Address" }), _jsx("th", { className: "px-4 py-4 text-xs font-bold text-slate-500 tracking-tight text-center", children: _jsxs("div", { className: "flex items-center justify-center gap-1.5", children: [_jsx(Box, { size: 14 }), "Weight"] }) }), _jsx("th", { className: "px-4 py-4 text-xs font-bold text-slate-500 tracking-tight text-center", children: _jsxs("div", { className: "flex items-center justify-center gap-1.5", children: [_jsx(Box, { size: 14 }), "Dimensions"] }) }), _jsx("th", { className: "px-4 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right", children: "Fee" }), _jsx("th", { className: "px-4 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center", children: "Status" }), (activeTab === "ON_THE_WAY" ||
                                                activeTab === "CHECK_ITEM" ||
                                                activeTab === "CHECK_PRICE" ||
                                                activeTab === "PAYMENT_CONFIRM" ||
                                                activeTab === "PICKUP_COMPLETE") && (_jsx("th", { className: "px-4 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right", children: "Action" }))] }) }), _jsx("tbody", { className: "divide-y divide-slate-100", children: loading ? (_jsx("tr", { children: _jsx("td", { colSpan: isCustomer
                                                ? 7
                                                : activeTab === "ON_THE_WAY" ||
                                                    activeTab === "CHECK_ITEM" ||
                                                    activeTab === "CHECK_PRICE" ||
                                                    activeTab === "PAYMENT_CONFIRM" ||
                                                    activeTab === "PICKUP_COMPLETE"
                                                    ? 10
                                                    : 9, className: "px-6 py-20 text-center", children: _jsxs("div", { className: "flex flex-col items-center justify-center gap-4", children: [_jsx(Loader2, { size: 32, className: "animate-spin text-[#f97316]" }), _jsx("p", { className: "text-sm font-semibold text-slate-500", children: "Loading shipments..." })] }) }) })) : error ? (_jsx("tr", { children: _jsx("td", { colSpan: isCustomer
                                                ? 7
                                                : activeTab === "ON_THE_WAY" ||
                                                    activeTab === "CHECK_ITEM" ||
                                                    activeTab === "CHECK_PRICE" ||
                                                    activeTab === "PAYMENT_CONFIRM" ||
                                                    activeTab === "PICKUP_COMPLETE"
                                                    ? 10
                                                    : 9, className: "px-6 py-20 text-center", children: _jsxs("div", { className: "flex flex-col items-center justify-center gap-4", children: [_jsx(XCircle, { size: 32, className: "text-rose-500" }), _jsx("p", { className: "text-sm font-semibold text-slate-700", children: error }), _jsx("button", { onClick: () => window.location.reload(), className: "px-4 py-2 bg-[#f97316] text-white rounded-lg font-bold text-sm hover:bg-[#ea580c] transition-all", children: "Retry" })] }) }) })) : paginatedData.length > 0 ? (paginatedData.map((row) => {
                                        const statusInfo = getStatusConfig(row.status);
                                        return (_jsxs("tr", { className: "hover:bg-slate-50/50 transition-colors group", children: [_jsx("td", { className: "px-4 py-5", children: _jsxs("div", { className: "flex items-center gap-2", children: [_jsxs("div", { className: "flex flex-col min-w-0", children: [_jsx("span", { className: "text-sm font-black text-slate-900 leading-none truncate", children: row.trackingId || row.id }), _jsxs("span", { className: "text-[10px] font-bold text-slate-400", children: ["ID: ", row.id] })] }), _jsx("button", { onClick: () => handleCopy(row.id), className: "p-1.5 text-slate-300 hover:text-orange-600 transition-all hover:bg-orange-50 rounded-lg", title: "Copy ID", "aria-label": "Copy shipment id", children: copiedId === row.id ? (_jsx(ClipboardCheck, { size: 14, className: "text-emerald-500" })) : (_jsx(Copy, { size: 14 })) })] }) }), !isCustomer && (_jsx("td", { className: "px-4 py-5", children: _jsx("p", { className: "text-sm font-bold text-slate-900 leading-none whitespace-nowrap", children: row.branch }) })), !isCustomer && (_jsx("td", { className: "px-4 py-5", children: _jsx("p", { className: "text-xs font-semibold text-slate-400 whitespace-nowrap", children: row.vehicleType }) })), _jsx("td", { className: "px-4 py-5 max-w-[200px]", children: _jsx("p", { className: "text-xs font-bold text-slate-900 truncate", title: row.route.pickup, children: row.route.pickup }) }), _jsx("td", { className: "px-4 py-5 max-w-[200px]", children: _jsx("p", { className: "text-xs font-bold text-slate-900 truncate", title: row.route.delivery, children: row.route.delivery }) }), _jsx("td", { className: "px-4 py-5 text-center", children: _jsx("p", { className: "text-sm font-bold text-slate-900 whitespace-nowrap", children: row.actualWeight || row.product.weight }) }), _jsx("td", { className: "px-4 py-5 text-center", children: _jsx("p", { className: "text-[10px] text-slate-400 font-medium whitespace-nowrap", children: row.product.dimensions }) }), _jsxs("td", { className: "px-4 py-5 text-right", children: [_jsxs("p", { className: "text-sm font-black text-slate-900 whitespace-nowrap", children: ["$", (row.fee / 25000).toFixed(2)] }), row.paymentMethod && (_jsx("p", { className: "text-[10px] text-slate-400 font-medium", children: row.paymentMethod }))] }), _jsx("td", { className: "px-4 py-5 text-center", children: _jsx("span", { className: `inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold border whitespace-nowrap ${statusInfo.styles}`, children: statusInfo.label }) }), (activeTab === "ON_THE_WAY" ||
                                                    activeTab === "CHECK_ITEM" ||
                                                    activeTab === "CHECK_PRICE" ||
                                                    activeTab === "PAYMENT_CONFIRM" ||
                                                    activeTab === "PICKUP_COMPLETE") && (_jsx("td", { className: "px-4 py-5 text-right", children: _jsx("button", { type: "button", onClick: () => setSelectedShipment(row), className: "inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors", children: "View detail" }) }))] }, row.id));
                                    })) : (_jsx("tr", { children: _jsx("td", { colSpan: isCustomer
                                                ? 7
                                                : activeTab === "ON_THE_WAY" ||
                                                    activeTab === "CHECK_ITEM" ||
                                                    activeTab === "CHECK_PRICE" ||
                                                    activeTab === "PAYMENT_CONFIRM" ||
                                                    activeTab === "PICKUP_COMPLETE"
                                                    ? 10
                                                    : 9, className: "py-32 text-center", children: _jsxs("div", { className: "flex flex-col items-center gap-4 text-slate-300", children: [_jsx(Box, { size: 64, strokeWidth: 1 }), _jsxs("div", { className: "space-y-1", children: [_jsx("p", { className: "text-lg font-black text-slate-400", children: "No shipments found" }), _jsx("p", { className: "text-sm font-medium", children: "Try adjusting your filters." })] })] }) }) })) })] }) }), _jsxs("div", { className: "px-6 py-5 bg-slate-50/50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 mt-auto", children: [_jsxs("p", { className: "text-xs font-bold text-slate-500", children: ["Showing", " ", _jsxs("span", { className: "text-slate-900 font-black", children: [finalData.length > 0
                                                ? Math.min(finalData.length, (currentPage - 1) * itemsPerPage + 1)
                                                : 0, "-", Math.min(finalData.length, currentPage * itemsPerPage)] }), " ", "of ", _jsx("span", { className: "text-slate-900 font-black", children: finalData.length }), " shipments"] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("button", { "aria-label": "Previous page", disabled: currentPage === 1, onClick: () => setCurrentPage((prev) => Math.max(1, prev - 1)), className: "p-2.5 border border-slate-200 rounded-xl hover:bg-white disabled:opacity-30 transition-all shadow-sm bg-white text-slate-600", children: _jsx(ChevronLeft, { size: 16 }) }), _jsx("div", { className: "flex items-center gap-1.5", children: (() => {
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
                                                return (_jsx("button", { onClick: () => setCurrentPage(p), className: `w-9 h-9 rounded-xl text-xs font-black transition-all border ${current === p
                                                        ? "bg-slate-900 text-white shadow-lg border-slate-900"
                                                        : "bg-white text-slate-400 border-slate-200 hover:text-slate-900 hover:border-slate-400"}`, "aria-label": `Page ${p}`, children: p }, p));
                                            });
                                        })() }), _jsx("button", { "aria-label": "Next page", disabled: currentPage === totalPages || totalPages === 0, onClick: () => setCurrentPage((prev) => Math.min(totalPages, prev + 1)), className: "p-2.5 border border-slate-200 rounded-xl hover:bg-white disabled:opacity-30 transition-all shadow-sm bg-white text-slate-600", children: _jsx(ChevronRight, { size: 16 }) })] })] })] })] }));
}
