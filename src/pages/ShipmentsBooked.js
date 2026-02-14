import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from "react";
import { CourierStatus, UserRole } from "../types";
import { Search, Filter, Copy, Clock, MapPin, Calendar, ChevronLeft, ChevronRight, RotateCcw, Box, ClipboardCheck, ChevronDown, Loader2, XCircle, } from "lucide-react";
import { CourierService, ShipmentService, BranchService, VehicleService } from "../services/api";
const bookedTabToStatuses = {
    BOOKED: [CourierStatus.BOOKED],
    ASSIGN_BRANCH: [CourierStatus.BRANCH_ASSIGNED],
    SCHEDULE_PICKUP: [CourierStatus.PICKUP_SCHEDULED, CourierStatus.PICKUP_RESCHEDULED],
};
const getStatusConfig = (status) => {
    switch (status) {
        case CourierStatus.BRANCH_ASSIGNED:
            return { label: "BRANCH ASSIGNED", styles: "bg-blue-50 text-blue-600 border-blue-100" };
        case CourierStatus.BOOKED:
            return { label: "BOOKED", styles: "bg-amber-50 text-amber-600 border-amber-100" };
        case CourierStatus.PICKUP_SCHEDULED:
            return { label: "PICKUP SCHEDULED", styles: "bg-cyan-50 text-cyan-600 border-cyan-100" };
        case CourierStatus.PICKUP_RESCHEDULED:
            return { label: "PICKUP RESCHEDULED", styles: "bg-amber-50 text-amber-700 border-amber-100" };
        case CourierStatus.PRICE_ESTIMATED:
            return { label: "PRICE ESTIMATED", styles: "bg-yellow-50 text-yellow-600 border-yellow-100" };
        default:
            return { label: status, styles: "bg-slate-50 text-slate-600 border-slate-100" };
    }
};
const BookedShipmentDetail = ({ shipment, branches, vehicles, selectedBranchId, setSelectedBranchId, selectedVehicleId, setSelectedVehicleId, onBack, onAssigned, onUpdateShipmentStatus, }) => {
    const trackingId = shipment.trackingId || shipment.id;
    const shipmentId = shipment.id;
    const createdAt = shipment.bookingDate;
    const updatedAt = shipment.updatedAt || shipment.updated_at || null;
    const serviceType = shipment.serviceType || "Standard";
    const sender = shipment.sender || {};
    const receiver = shipment.receiver || {};
    const declaredValue = shipment.declaredValue || shipment.details?.declared_value || null;
    const estimatedDimensions = shipment.product?.dimensions || "—";
    const estimatedWeight = shipment.product?.weight || shipment.actualWeight || "—";
    const currentBranch = branches.find((b) => (b.id || b.branch_id)?.toString() === selectedBranchId?.toString());
    const branchVehicles = currentBranch
        ? vehicles.filter((v) => {
            const type = (v.vehicle_type || v.type || v.vehicleType || "").toString().trim();
            if (!type)
                return false;
            const fleetKeyByType = {
                Motorbike: "motorbike",
                "2.5-ton Truck": "truck_2_5t",
                "3.5-ton Truck": "truck_3_5t",
                "5-ton Truck": "truck_5t",
                "2.0t Truck": "truck_2t",
                "2-ton Truck": "truck_2t",
            };
            const fleetKey = fleetKeyByType[type];
            if (!fleetKey)
                return false;
            const count = Number((currentBranch?.vehicles || {})[fleetKey] ?? 0);
            return count > 0;
        })
        : [];
    const handleConfirm = async () => {
        try {
            if (!selectedBranchId)
                return;
            if (!selectedVehicleId)
                return;
            const candidate = branchVehicles.find((v) => (v.vehicle_id ?? v.id)?.toString() === selectedVehicleId);
            if (!candidate) {
                alert("Selected vehicle is not available for this branch.");
                return;
            }
            const vehicleId = candidate?.vehicle_id ?? candidate?.id;
            if (!vehicleId) {
                alert("Invalid vehicle selection.");
                return;
            }
            // This screen is built on top of /shipments (new workflow).
            // Assigning branch/vehicle should update the Shipment entity via /shipments APIs,
            // not the legacy /courier/{orderId}/assign-vehicle endpoint.
            await ShipmentService.updateStatus(String(shipmentId), {
                status: String(CourierStatus.BRANCH_ASSIGNED),
                payload: {
                    branch_id: selectedBranchId,
                    vehicle_id: Number(vehicleId),
                },
            });
            // reflect in UI - this updates the rows state with new status
            await onUpdateShipmentStatus(String(shipmentId), CourierStatus.BRANCH_ASSIGNED);
            if (onAssigned) {
                onAssigned(String(shipmentId));
            }
            alert("Branch assigned successfully. Moving to Assign Branch tab...");
        }
        catch (e) {
            alert(e?.response?.data?.message || "Failed to save");
        }
    };
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex items-center justify-between gap-4", children: [_jsx("button", { type: "button", onClick: onBack, className: "inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100", children: "\u2190 Back to list" }), _jsx("span", { className: "text-xs font-semibold text-slate-400", children: "Booked Shipment Detail" })] }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-3 gap-4", children: [_jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm", children: [_jsx("div", { className: "flex items-center justify-between mb-3", children: _jsx("span", { className: "text-xs font-bold text-slate-500 tracking-wide", children: "Shipment Summary" }) }), _jsxs("div", { className: "space-y-2", children: [_jsxs("div", { className: "flex items-center justify-between gap-2", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide", children: "Tracking ID" }), _jsx("p", { className: "text-sm font-black text-slate-900", children: trackingId }), _jsxs("p", { className: "text-[10px] font-bold text-slate-400", children: ["ID: ", shipmentId] })] }), _jsx("button", { type: "button", onClick: () => navigator.clipboard.writeText(trackingId), className: "inline-flex items-center px-2 py-1 rounded-lg border border-slate-200 text-[10px] font-semibold text-slate-500 hover:bg-slate-50", children: "Copy" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs text-slate-600 mt-2", children: [_jsxs("div", { children: [_jsx("p", { className: "font-semibold text-slate-400 mb-0.5", children: "Created At" }), _jsx("p", { className: "font-medium", children: createdAt || "—" })] }), _jsxs("div", { children: [_jsx("p", { className: "font-semibold text-slate-400 mb-0.5", children: "Last Update" }), _jsx("p", { className: "font-medium", children: updatedAt || "—" })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs text-slate-600 mt-2", children: [_jsxs("div", { className: "min-w-0", children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide mb-0.5", children: "Service Type" }), _jsx("span", { className: " px-2 py-1 rounded-full text-[11px] font-semibold bg-slate-900 text-white", children: serviceType })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide mb-0.5", children: "Status" }), _jsx("span", { className: "inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-100", children: "Booked" })] })] }), _jsxs("div", { className: "mt-3 grid grid-cols-2 gap-3 text-sm", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Estimated Charge" }), _jsxs("p", { className: "text-base font-black text-slate-900", children: [(shipment.fee / 25000).toFixed(2), " USD"] })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Final Charge" }), _jsx("p", { className: "text-sm font-medium text-slate-400", children: "\u2014" })] })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Sender" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: sender.name || "—" }), _jsx("p", { className: "text-xs text-slate-600", children: sender.phone || "—" }), _jsx("p", { className: "text-xs text-slate-500 mt-1 line-clamp-2", children: sender.address || "—" })] }), _jsxs("div", { className: "border-t border-slate-100 pt-3", children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Receiver" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: receiver.name || "—" }), _jsx("p", { className: "text-xs text-slate-600", children: receiver.phone || "—" }), _jsx("p", { className: "text-xs text-slate-500 mt-1 line-clamp-2", children: receiver.address || "—" })] }), _jsxs("div", { className: "border-t border-slate-100 pt-3 grid grid-cols-2 gap-3 text-xs", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Origin Branch" }), _jsx("p", { className: "font-medium text-slate-500", children: "\u2014" })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Destination Branch" }), _jsx("p", { className: "font-medium text-slate-500", children: "\u2014" })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-3", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Goods Type" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: shipment.details?.type || "Parcel" })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Declared Value" }), _jsx("p", { className: "text-sm font-medium text-slate-900", children: declaredValue != null ? `${declaredValue.toLocaleString()} VND` : "—" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Est. Volume (m\u00B3)" }), _jsx("p", { className: "font-medium text-slate-700", children: "\u2014" })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Actual Volume (m\u00B3)" }), _jsx("p", { className: "font-medium text-slate-500", children: "\u2014" })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Est. Dimensions" }), _jsx("p", { className: "font-medium text-slate-700", children: estimatedDimensions })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Actual Dimensions" }), _jsx("p", { className: "font-medium text-slate-500", children: "\u2014" })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Est. Weight" }), _jsx("p", { className: "font-medium text-slate-700", children: estimatedWeight })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Actual Weight" }), _jsx("p", { className: "font-medium text-slate-500", children: "\u2014" })] })] })] })] }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-2 gap-6 mt-4", children: [_jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm flex flex-col gap-3", children: [_jsxs("div", { className: "flex items-center justify-between mb-2", children: [_jsx("h2", { className: "text-sm font-bold text-slate-900", children: "Select origin branch" }), _jsx("span", { className: "text-[11px] font-semibold text-slate-400", children: "Near Pickup Address" })] }), _jsxs("div", { className: "space-y-2 max-h-[260px] overflow-y-auto pr-1", children: [branches.map((b) => {
                                        const id = (b.id || b.branch_id)?.toString();
                                        const active = selectedBranchId === id;
                                        return (_jsxs("button", { type: "button", onClick: () => {
                                                setSelectedBranchId(id || null);
                                                setSelectedVehicleId(null);
                                            }, className: `w-full flex items-center justify-between px-3 py-2 rounded-2xl border text-sm ${active
                                                ? "border-orange-500 bg-orange-50 text-orange-700"
                                                : "border-slate-200 hover:border-slate-300 text-slate-700"}`, children: [_jsx("span", { className: "font-semibold", children: b.name || b.branch_code }), _jsx("span", { className: "text-[10px] text-slate-400", children: b.city || b.province_code || "" })] }, id));
                                    }), branches.length === 0 && _jsx("p", { className: "text-xs text-slate-400", children: "No branches available." })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm flex flex-col gap-3", children: [_jsxs("div", { className: "flex items-center justify-between mb-2", children: [_jsx("h2", { className: "text-sm font-bold text-slate-900", children: "Select vehicle" }), _jsx("span", { className: "text-[11px] font-semibold text-slate-400", children: "Branch Fleet" })] }), selectedBranchId ? (_jsxs("div", { className: "space-y-2 max-h-[260px] overflow-y-auto pr-1", children: [branchVehicles.map((v) => {
                                        const vid = (v.vehicle_id ?? v.id)?.toString();
                                        if (!vid)
                                            return null;
                                        const active = selectedVehicleId === vid;
                                        const typeLabel = (v.vehicle_type || v.type || v.vehicleType || "Vehicle").toString();
                                        const label = (v.vehicle_code || v.code || v.license_plate || `#${vid}`).toString();
                                        const capacityLabel = v.max_load_kg
                                            ? `${v.max_load_kg} kg`
                                            : v.capacity_kg
                                                ? `${v.capacity_kg} kg`
                                                : "";
                                        return (_jsxs("button", { type: "button", onClick: () => setSelectedVehicleId(vid), className: `w-full flex items-center justify-between px-3 py-2 rounded-2xl border text-sm ${active
                                                ? "border-orange-500 bg-orange-50 text-orange-700"
                                                : "border-slate-200 hover:border-slate-300 text-slate-700"}`, children: [_jsxs("div", { className: "flex flex-col text-left", children: [_jsx("span", { className: "font-semibold", children: label }), _jsx("span", { className: "text-[11px] text-slate-400", children: typeLabel })] }), _jsx("span", { className: "text-[11px] text-slate-400", children: capacityLabel })] }, vid));
                                    }), branchVehicles.length === 0 && (_jsx("p", { className: "text-xs text-slate-400", children: "No vehicles for this branch." }))] })) : (_jsx("p", { className: "text-xs text-slate-400 mt-2", children: "Please select a branch on the left to see available vehicles." })), _jsx("div", { className: "mt-4 flex justify-end", children: _jsx("button", { type: "button", disabled: !selectedBranchId || !selectedVehicleId, onClick: handleConfirm, className: "inline-flex items-center px-4 py-2 rounded-xl text-sm font-semibold bg-orange-500 text-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-orange-600 transition-colors", children: "Confirm branch & vehicle type" }) })] })] })] }));
};
const formatPickupShift = (shift) => {
    switch (shift) {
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
const AssignBranchShipmentDetail = ({ shipment, branches, onBack, onGoToSchedulePickup, onUpdateShipmentStatus }) => {
    const trackingId = shipment.trackingId || shipment.id;
    const shipmentId = shipment.id;
    const createdAt = shipment.bookingDate;
    const updatedAt = shipment.updatedAt || shipment.updated_at || null;
    const serviceType = shipment.serviceType || "Standard";
    const sender = shipment.sender || {};
    const receiver = shipment.receiver || {};
    const declaredValue = shipment.declaredValue || shipment.details?.declared_value || null;
    const estimatedDimensions = shipment.product?.dimensions || "—";
    const estimatedWeight = shipment.product?.weight || shipment.actualWeight || "—";
    const pickupBranchId = shipment.branch_id || shipment.branchId || shipment.branch || null;
    const pickupBranchObj = branches.find((b) => (b.id || b.branch_id)?.toString() === pickupBranchId?.toString());
    const pickupBranchLabel = pickupBranchObj?.name || pickupBranchObj?.branch_code || pickupBranchId || "—";
    const [callStatus, setCallStatus] = useState("CALL_SUCCESS");
    const pickupWindowStart = shipment.pickupWindow?.start || shipment.pickupWindowStart || "";
    const pickupWindowEnd = shipment.pickupWindow?.end || shipment.pickupWindowEnd || "";
    const pickupShift = shipment.pickupShift || "";
    const validatePickupWindow = () => {
        if (!pickupWindowStart || !pickupWindowEnd)
            return "Pickup Window is required.";
        const start = new Date(pickupWindowStart).getTime();
        const end = new Date(pickupWindowEnd).getTime();
        if (Number.isNaN(start) || Number.isNaN(end))
            return "Pickup Window is invalid.";
        if (start > end)
            return "Pickup Window start must be <= end.";
        const nowPlus30 = Date.now() + 30 * 60 * 1000;
        if (start < nowPlus30)
            return "Pickup Window must be at least now + 30 minutes.";
        return null;
    };
    const handleSchedulePickupSuccess = async () => {
        const err = validatePickupWindow();
        if (err)
            return alert(err);
        try {
            await onUpdateShipmentStatus(String(shipmentId), CourierStatus.PICKUP_SCHEDULED, {
                scheduledStart: pickupWindowStart,
                scheduledEnd: pickupWindowEnd,
            });
            alert("Schedule pickup success: Status → PICKUP_SCHEDULED. Moving to Schedule Pickup tab.");
            onGoToSchedulePickup();
        }
        catch (e) {
            alert(e?.response?.data?.message || "Failed to schedule pickup");
        }
    };
    const handleReschedulePickup = async () => {
        const err = validatePickupWindow();
        if (err)
            return alert(err);
        try {
            await onUpdateShipmentStatus(String(shipmentId), CourierStatus.PICKUP_RESCHEDULED, {
                reason: "PICKUP_RESCHEDULE_REQUEST",
                scheduledStart: pickupWindowStart,
                scheduledEnd: pickupWindowEnd,
            });
            alert("Reschedule pickup: Status → PICKUP_RESCHEDULED. Moving to Schedule Pickup tab.");
            onGoToSchedulePickup();
        }
        catch (e) {
            alert(e?.response?.data?.message || "Failed to reschedule pickup");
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
    const callStatusLabel = (() => {
        switch (callStatus) {
            case "CALL_PENDING":
                return "Call Pending";
            case "CALL_SUCCESS":
                return "Call Success";
            case "CALL_FAILED":
                return "Call Failed";
            default:
                return callStatus;
        }
    })();
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex items-center justify-between gap-4", children: [_jsx("button", { type: "button", onClick: onBack, className: "inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100", children: "\u2190 Back to list" }), _jsx("span", { className: "text-xs font-semibold text-slate-400", children: "Assign Branch Detail" })] }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-3 gap-4", children: [_jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm", children: [_jsx("div", { className: "flex items-center justify-between mb-3", children: _jsx("span", { className: "text-xs font-bold text-slate-500 tracking-wide", children: "Shipment Summary" }) }), _jsxs("div", { className: "space-y-2", children: [_jsxs("div", { className: "flex items-center justify-between gap-2", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide", children: "Tracking Id" }), _jsx("p", { className: "text-sm font-black text-slate-900", children: trackingId }), _jsxs("p", { className: "text-[10px] font-bold text-slate-400", children: ["ID: ", shipmentId] })] }), _jsx("button", { type: "button", onClick: () => navigator.clipboard.writeText(trackingId), className: "inline-flex items-center px-2 py-1 rounded-lg border border-slate-200 text-[10px] font-semibold text-slate-500 hover:bg-slate-50", children: "Copy" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs text-slate-600 mt-2", children: [_jsxs("div", { children: [_jsx("p", { className: "font-semibold text-slate-400 mb-0.5", children: "Created At" }), _jsx("p", { className: "font-medium", children: createdAt || "—" })] }), _jsxs("div", { children: [_jsx("p", { className: "font-semibold text-slate-400 mb-0.5", children: "Last Update" }), _jsx("p", { className: "font-medium", children: updatedAt || "—" })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs text-slate-600 mt-2", children: [_jsxs("div", { className: "min-w-0", children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide mb-0.5", children: "Service Type" }), _jsx("span", { className: "px-2 py-1 rounded-full text-[11px] font-semibold bg-slate-900 text-white", children: serviceType })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide mb-0.5", children: "Status" }), _jsx("span", { className: "inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-100", children: "Branch Assigned" })] })] }), _jsxs("div", { className: "mt-3 grid grid-cols-2 gap-3 text-sm", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Estimated Charge" }), _jsx("p", { className: "text-base font-black text-slate-900", children: shipment?.fee ? `${(shipment.fee / 25000).toFixed(2)} USD` : "—" })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Actual Charge" }), _jsx("p", { className: "text-sm font-medium text-slate-400", children: "\u2014" })] })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Sender" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: sender.name || "—" }), _jsx("p", { className: "text-xs text-slate-600", children: sender.phone || "—" }), _jsx("p", { className: "text-xs text-slate-500 mt-1 line-clamp-2", children: sender.address || "—" })] }), _jsxs("div", { className: "border-t border-slate-100 pt-3", children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Receiver" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: receiver.name || "—" }), _jsx("p", { className: "text-xs text-slate-600", children: receiver.phone || "—" }), _jsx("p", { className: "text-xs text-slate-500 mt-1 line-clamp-2", children: receiver.address || "—" })] }), _jsxs("div", { className: "border-t border-slate-100 pt-3 grid grid-cols-2 gap-3 text-xs", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Pickup Branch" }), _jsx("p", { className: "font-medium text-slate-700", children: pickupBranchLabel })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Delivery Branch" }), _jsx("p", { className: "font-medium text-slate-500", children: "\u2014" })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-3", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Goods Type" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: shipment.details?.type || "Parcel" })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Declared Value" }), _jsx("p", { className: "text-sm font-medium text-slate-900", children: declaredValue != null ? `${declaredValue.toLocaleString()} VND` : "—" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Estimated Volume (m\u00B3)" }), _jsx("p", { className: "font-medium text-slate-700", children: "\u2014" })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Actual Volume (m\u00B3)" }), _jsx("p", { className: "font-medium text-slate-500", children: "\u2014" })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Estimated Dimensions" }), _jsx("p", { className: "font-medium text-slate-700", children: estimatedDimensions })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Actual Dimensions" }), _jsx("p", { className: "font-medium text-slate-500", children: "\u2014" })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Estimated Weight" }), _jsx("p", { className: "font-medium text-slate-700", children: estimatedWeight })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Actual Weight" }), _jsx("p", { className: "font-medium text-slate-500", children: "\u2014" })] })] })] })] }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-10 gap-6 mt-4", children: [_jsxs("div", { className: "lg:col-span-12 space-y-6", children: [_jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm", children: [_jsxs("div", { className: "flex items-center justify-between mb-3", children: [_jsx("h2", { className: "text-sm font-bold text-slate-900", children: "Information" }), _jsx("span", { className: "text-[11px] font-semibold text-slate-400", children: "State: Branch Assigned" })] }), _jsxs("div", { className: "space-y-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Sender" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: sender.name || "—" }), _jsx("p", { className: "text-xs text-slate-600", children: sender.phone || "—" }), _jsx("p", { className: "text-xs text-slate-500 mt-1 line-clamp-2", children: sender.address || "—" })] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Pickup Branch" }), _jsx("p", { className: "text-xs font-semibold text-slate-800", children: pickupBranchLabel })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Vehicle Type" }), _jsx("p", { className: "text-xs font-semibold text-slate-800", children: shipment.vehicleType ||
                                                                    shipment.vehicle_type ||
                                                                    shipment.vehicle?.type ||
                                                                    shipment.vehicle?.vehicle_type ||
                                                                    "—" })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Pickup Window" }), _jsx("p", { className: "text-xs font-semibold text-slate-800", children: pickupWindowStart || pickupWindowEnd
                                                                    ? `${formatDateTime(pickupWindowStart || pickupWindowEnd)}`
                                                                    : "—" })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Pickup Shift" }), _jsx("p", { className: "text-xs font-semibold text-slate-800", children: formatPickupShift((pickupShift || null)) })] })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm", children: [_jsxs("div", { className: "flex items-center justify-between mb-3", children: [_jsx("h2", { className: "text-sm font-bold text-slate-900", children: "Call Status" }), _jsx("span", { className: `inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold border ${callStatus === "CALL_SUCCESS"
                                                    ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                                    : callStatus === "CALL_FAILED"
                                                        ? "bg-rose-50 border-rose-200 text-rose-700"
                                                        : "bg-amber-50 border-amber-200 text-amber-700"}`, children: callStatusLabel })] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4 items-end", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { htmlFor: "callStatus", className: "text-xs font-bold text-slate-600", children: "Call Status" }), _jsxs("select", { id: "callStatus", "aria-label": "Call status", value: callStatus, onChange: (e) => setCallStatus(e.target.value), className: "w-full px-3 py-2 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-900 outline-none focus:bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500/40", children: [_jsx("option", { value: "CALL_PENDING", children: "Call Pending" }), _jsx("option", { value: "CALL_SUCCESS", children: "Call Success" }), _jsx("option", { value: "CALL_FAILED", children: "Call Failed" })] })] }), _jsxs("div", { className: "flex flex-wrap gap-3 justify-end", children: [_jsx("button", { type: "button", onClick: handleReschedulePickup, disabled: callStatus === "CALL_SUCCESS", className: "inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold border transition-colors disabled:opacity-40 disabled:cursor-not-allowed bg-amber-500 border-amber-500 text-white hover:bg-amber-600", children: "Reschedule Pickup" }), _jsx("button", { type: "button", onClick: handleSchedulePickupSuccess, disabled: callStatus !== "CALL_SUCCESS", className: "inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold border transition-colors disabled:opacity-40 disabled:cursor-not-allowed bg-emerald-600 border-emerald-600 text-white hover:bg-emerald-700", children: "Schedule Pickup Success" })] })] }), _jsxs("p", { className: "text-xs text-slate-500 mt-4", children: ["Call Pending / Call Failed: ", _jsx("span", { className: "font-semibold", children: "Reschedule Pickup" }), " is active. Call Success: ", _jsx("span", { className: "font-semibold", children: "Schedule Pickup Success" }), " is active."] })] })] }), _jsx("div", { className: "lg:col-span-3" })] })] }));
};
const SchedulePickupShipmentDetail = ({ shipment, branches, onBack, onGoToPickup, onStayInSchedulePickup, onUpdateShipmentStatus }) => {
    const trackingId = shipment.trackingId || shipment.id;
    const shipmentId = shipment.id;
    const createdAt = shipment.bookingDate;
    const updatedAt = shipment.updatedAt || shipment.updated_at || null;
    const serviceType = shipment.serviceType || "Standard";
    const sender = shipment.sender || {};
    const receiver = shipment.receiver || {};
    const declaredValue = shipment.declaredValue || shipment.details?.declared_value || null;
    const estimatedDimensions = shipment.product?.dimensions || "—";
    const estimatedWeight = shipment.product?.weight || shipment.actualWeight || "—";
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
    const [localStatus, setLocalStatus] = useState(shipment.status || CourierStatus.PICKUP_SCHEDULED);
    const isRescheduled = localStatus === "PICKUP_RESCHEDULED";
    const [driverStatus, setDriverStatus] = useState("READY");
    const [callStatus, setCallStatus] = useState("CALL_PENDING");
    const validatePickupWindow = () => {
        const start = latestPickupWindowStart || latestPickupWindowEnd;
        const end = latestPickupWindowEnd || latestPickupWindowStart;
        if (!start || !end)
            return "Pickup Window is required.";
        const startTs = new Date(start).getTime();
        const endTs = new Date(end).getTime();
        if (Number.isNaN(startTs) || Number.isNaN(endTs))
            return "Pickup Window is invalid.";
        if (startTs > endTs)
            return "Pickup Window start must be <= end.";
        return null;
    };
    const formatDateTime = (value) => {
        if (!value)
            return "—";
        const d = new Date(value);
        if (Number.isNaN(d.getTime()))
            return "—";
        return d.toLocaleString();
    };
    const effectiveStatusLabel = isRescheduled ? "Pickup Rescheduled" : "Pickup Scheduled";
    const handleSetOnTheWayPickup = async () => {
        const err = validatePickupWindow();
        if (err)
            return alert(err);
        if (driverStatus !== "READY")
            return;
        try {
            await onUpdateShipmentStatus(String(shipmentId), CourierStatus.ON_THE_WAY_PICKUP);
            alert("Set on the way pickup: Status → ON_THE_WAY_PICKUP. Moving to Pickup page.");
            onGoToPickup();
        }
        catch (e) {
            alert(e?.response?.data?.message || "Failed to set ON_THE_WAY_PICKUP");
        }
    };
    const handleReschedulePickup = async () => {
        const err = validatePickupWindow();
        if (err)
            return alert(err);
        try {
            await onUpdateShipmentStatus(String(shipmentId), CourierStatus.PICKUP_RESCHEDULED, {
                reason: "PICKUP_RESCHEDULE_REQUEST",
                scheduledStart: latestPickupWindowStart || latestPickupWindowEnd,
                scheduledEnd: latestPickupWindowEnd || latestPickupWindowStart,
            });
            alert("Reschedule pickup: Status → PICKUP_RESCHEDULED. Staying in Schedule Pickup tab.");
            setLocalStatus("PICKUP_RESCHEDULED");
            onStayInSchedulePickup();
        }
        catch (e) {
            alert(e?.response?.data?.message || "Failed to reschedule pickup");
        }
    };
    const handleMoveToIssue = async () => {
        try {
            await onUpdateShipmentStatus(String(shipmentId), CourierStatus.PICKUP_RESCHEDULED, {
                reason: "PICKUP_ISSUE",
            });
            alert("Move to issue: Status → PICKUP_RESCHEDULED");
        }
        catch (e) {
            alert(e?.response?.data?.message || "Failed to move to ISSUE");
        }
    };
    const statusPill = isRescheduled
        ? "bg-rose-50 text-rose-700 border-rose-100"
        : "bg-cyan-50 text-cyan-700 border-cyan-100";
    const driverStatusDisabled = isRescheduled && (callStatus === "CALL_PENDING" || callStatus === "CALL_FAILED");
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex items-center justify-between gap-4", children: [_jsx("button", { type: "button", onClick: onBack, className: "inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100", children: "\u2190 Back to list" }), _jsx("span", { className: "text-xs font-semibold text-slate-400", children: "Schedule Pickup Detail" })] }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-3 gap-4", children: [_jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm", children: [_jsx("div", { className: "flex items-center justify-between mb-3", children: _jsx("span", { className: "text-xs font-bold text-slate-500 tracking-wide", children: "Shipment Summary" }) }), _jsxs("div", { className: "space-y-2", children: [_jsxs("div", { className: "flex items-center justify-between gap-2", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide", children: "Tracking Id" }), _jsx("p", { className: "text-sm font-black text-slate-900", children: trackingId }), _jsxs("p", { className: "text-[10px] font-bold text-slate-400", children: ["ID: ", shipmentId] })] }), _jsx("button", { type: "button", onClick: () => navigator.clipboard.writeText(trackingId), className: "inline-flex items-center px-2 py-1 rounded-lg border border-slate-200 text-[10px] font-semibold text-slate-500 hover:bg-slate-50", children: "Copy" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs text-slate-600 mt-2", children: [_jsxs("div", { children: [_jsx("p", { className: "font-semibold text-slate-400 mb-0.5", children: "Created At" }), _jsx("p", { className: "font-medium", children: createdAt || "—" })] }), _jsxs("div", { children: [_jsx("p", { className: "font-semibold text-slate-400 mb-0.5", children: "Last Update" }), _jsx("p", { className: "font-medium", children: updatedAt || "—" })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs text-slate-600 mt-2", children: [_jsxs("div", { className: "min-w-0", children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide mb-0.5", children: "Service Type" }), _jsx("span", { className: "px-2 py-1 rounded-full text-[11px] font-semibold bg-slate-900 text-white", children: serviceType })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 tracking-wide mb-0.5", children: "Status" }), _jsx("span", { className: `inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold border ${statusPill}`, children: effectiveStatusLabel })] })] }), _jsxs("div", { className: "mt-3 grid grid-cols-2 gap-3 text-sm", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Estimated Charge" }), _jsx("p", { className: "text-base font-black text-slate-900", children: shipment?.fee ? `${(shipment.fee / 25000).toFixed(2)} USD` : "—" })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Actual Charge" }), _jsx("p", { className: "text-sm font-medium text-slate-400", children: "\u2014" })] })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Sender" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: sender.name || "—" }), _jsx("p", { className: "text-xs text-slate-600", children: sender.phone || "—" }), _jsx("p", { className: "text-xs text-slate-500 mt-1 line-clamp-2", children: sender.address || "—" })] }), _jsxs("div", { className: "border-t border-slate-100 pt-3", children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Receiver" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: receiver.name || "—" }), _jsx("p", { className: "text-xs text-slate-600", children: receiver.phone || "—" }), _jsx("p", { className: "text-xs text-slate-500 mt-1 line-clamp-2", children: receiver.address || "—" })] }), _jsxs("div", { className: "border-t border-slate-100 pt-3 grid grid-cols-2 gap-3 text-xs", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Pickup Branch" }), _jsx("p", { className: "font-medium text-slate-700", children: pickupBranchLabel })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Delivery Branch" }), _jsx("p", { className: "font-medium text-slate-500", children: "\u2014" })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-3", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Goods Type" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: shipment.details?.type || "Parcel" })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Declared Value" }), _jsx("p", { className: "text-sm font-medium text-slate-900", children: declaredValue != null ? `${declaredValue.toLocaleString()} VND` : "—" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Estimated Volume (m\u00B3)" }), _jsx("p", { className: "font-medium text-slate-700", children: "\u2014" })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Actual Volume (m\u00B3)" }), _jsx("p", { className: "font-medium text-slate-500", children: "\u2014" })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Estimated Dimensions" }), _jsx("p", { className: "font-medium text-slate-700", children: estimatedDimensions })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Actual Dimensions" }), _jsx("p", { className: "font-medium text-slate-500", children: "\u2014" })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3 text-xs", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Estimated Weight" }), _jsx("p", { className: "font-medium text-slate-700", children: estimatedWeight })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Actual Weight" }), _jsx("p", { className: "font-medium text-slate-500", children: "\u2014" })] })] })] })] }), _jsx("div", { className: "grid grid-cols-1 lg:grid-cols-10 gap-6 mt-4", children: _jsxs("div", { className: "lg:col-span-12 space-y-6", children: [_jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm", children: [_jsxs("div", { className: "flex items-center justify-between mb-3", children: [_jsx("h2", { className: "text-sm font-bold text-slate-900", children: "Information" }), _jsxs("span", { className: "text-[11px] font-semibold text-slate-400", children: ["State: ", isRescheduled ? "Pickup Rescheduled" : "Pickup Scheduled"] })] }), _jsxs("div", { className: "space-y-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-1", children: "Sender" }), _jsx("p", { className: "text-sm font-bold text-slate-900", children: sender.name || "—" }), _jsx("p", { className: "text-xs text-slate-600", children: sender.phone || "—" }), _jsx("p", { className: "text-xs text-slate-500 mt-1 line-clamp-2", children: sender.address || "—" })] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Pickup Branch" }), _jsx("p", { className: "text-xs font-semibold text-slate-800", children: pickupBranchLabel })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Vehicle Type" }), _jsx("p", { className: "text-xs font-semibold text-slate-800", children: vehicleType })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Pickup Window" }), _jsx("p", { className: "text-xs font-semibold text-slate-800", children: latestPickupWindowStart || latestPickupWindowEnd
                                                                ? `${formatDateTime(latestPickupWindowStart || latestPickupWindowEnd)}`
                                                                : "—" })] }), _jsxs("div", { children: [_jsx("p", { className: "text-[11px] font-semibold text-slate-400 mb-0.5", children: "Pickup Shift" }), _jsx("p", { className: "text-xs font-semibold text-slate-800", children: formatPickupShift((latestPickupShift || null)) })] })] })] })] }), _jsxs("div", { className: "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm", children: [_jsxs("div", { className: "flex items-center justify-between mb-3", children: [_jsx("h2", { className: "text-sm font-bold text-slate-900", children: "Driver Status" }), _jsx("span", { className: "text-[11px] font-semibold text-slate-400", children: isRescheduled ? "Pickup Rescheduled" : "Pickup Scheduled" })] }), _jsxs("div", { className: "space-y-4", children: [isRescheduled && (_jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: _jsxs("div", { className: "space-y-2", children: [_jsx("label", { htmlFor: "callStatus2", className: "text-xs font-bold text-slate-600", children: "Call Status" }), _jsxs("select", { id: "callStatus2", "aria-label": "Call status", value: callStatus, onChange: (e) => setCallStatus(e.target.value), className: "w-full px-3 py-2 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-900 outline-none focus:bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500/40", children: [_jsx("option", { value: "CALL_PENDING", children: "Call Pending" }), _jsx("option", { value: "CALL_SUCCESS", children: "Call Success" }), _jsx("option", { value: "CALL_FAILED", children: "Call Failed" })] })] }) })), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4 items-end", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { htmlFor: "driverStatusInline", className: "text-xs font-bold text-slate-600", children: "Driver Status" }), _jsxs("select", { id: "driverStatusInline", "aria-label": "Driver status", value: driverStatus, disabled: isRescheduled ? driverStatusDisabled : false, onChange: (e) => setDriverStatus(e.target.value), className: "mt-2 w-full px-3 py-2 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-900 outline-none focus:bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500/40 disabled:opacity-40", children: [_jsx("option", { value: "READY", children: "Ready" }), _jsx("option", { value: "NOT_READY", children: "Not Ready" })] })] }), _jsxs("div", { className: "flex flex-wrap gap-3 justify-end", children: [!isRescheduled && (_jsxs(_Fragment, { children: [_jsx("button", { type: "button", onClick: handleReschedulePickup, disabled: driverStatus === "READY", className: "inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold border transition-colors disabled:opacity-40 disabled:cursor-not-allowed bg-amber-500 border-amber-500 text-white hover:bg-amber-600", children: "Reschedule Pickup" }), _jsx("button", { type: "button", onClick: handleSetOnTheWayPickup, disabled: driverStatus !== "READY", className: "inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold border transition-colors disabled:opacity-40 disabled:cursor-not-allowed bg-slate-900 border-slate-900 text-white hover:bg-slate-800", children: "Set On The Way Pickup" })] })), isRescheduled && (_jsxs(_Fragment, { children: [(callStatus === "CALL_PENDING" || callStatus === "CALL_FAILED") && (_jsx("button", { type: "button", onClick: handleMoveToIssue, className: "inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold border bg-rose-600 border-rose-600 text-white hover:bg-rose-700", children: "Move To Issue" })), callStatus === "CALL_SUCCESS" && (_jsxs(_Fragment, { children: [_jsx("button", { type: "button", onClick: handleSetOnTheWayPickup, disabled: driverStatus !== "READY", className: "inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold border transition-colors disabled:opacity-40 disabled:cursor-not-allowed bg-slate-900 border-slate-900 text-white hover:bg-slate-800", children: "Set On The Way Pickup" }), _jsx("button", { type: "button", onClick: handleMoveToIssue, disabled: driverStatus !== "NOT_READY", className: "inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold border transition-colors disabled:opacity-40 disabled:cursor-not-allowed bg-rose-600 border-rose-600 text-white hover:bg-rose-700", children: "Move To Issue" })] }))] }))] })] }), !isRescheduled ? (_jsxs("p", { className: "text-xs text-slate-500", children: ["Ready \u2192 ", _jsx("span", { className: "font-semibold", children: "Set On The Way Pickup" }), ". Not Ready \u2192", " ", _jsx("span", { className: "font-semibold", children: "Reschedule Pickup" }), "."] })) : (_jsxs("p", { className: "text-xs text-slate-500", children: ["Call Pending/Failed \u2192 ", _jsx("span", { className: "font-semibold", children: "Move To Issue" }), " (Driver Status disabled). Call Success \u2192 Driver Status enabled (Ready \u2192 Set On The Way Pickup, Not Ready \u2192 Move To Issue)."] }))] })] })] }) })] }));
};
export default function ShipmentsBooked({ user, setView }) {
    const isCustomer = user.role === UserRole.CUSTOMER;
    const isAdmin = user.role === UserRole.ADMIN;
    const [activeTab, setActiveTab] = useState("BOOKED");
    const [selectedShipment, setSelectedShipment] = useState(null);
    const [selectedBranchId, setSelectedBranchId] = useState(null);
    const [selectedVehicleId, setSelectedVehicleId] = useState(null);
    useEffect(() => {
        if (!selectedShipment) {
            setSelectedBranchId(null);
            setSelectedVehicleId(null);
        }
    }, [selectedShipment]);
    const [currentPage, setCurrentPage] = useState(1);
    const [showFilters, setShowFilters] = useState(true);
    const [copiedId, setCopiedId] = useState(null);
    const [filters, setFilters] = useState({
        orderId: "",
        serviceType: "",
    });
    const [rows, setRows] = useState([]);
    const [branches, setBranches] = useState([]);
    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const fetchData = async () => {
        setLoading(true);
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
                const transformed = response.data.data.map((courier) => ({
                    id: courier.id,
                    trackingId: courier.trackingId,
                    branch: courier.branchName ||
                        courier.branch_name ||
                        courier.branch?.name ||
                        courier.branch ||
                        courier.branchId ||
                        "N/A",
                    vehicleType: courier.vehicleType || "N/A",
                    sender: courier.sender,
                    receiver: courier.receiver,
                    route: {
                        pickup: courier.sender.address,
                        delivery: courier.receiver.address,
                    },
                    serviceType: courier.serviceType || "Standard",
                    details: courier.details,
                    product: {
                        category: courier.details.type,
                        weight: courier.actualWeight || courier.details.weight || "N/A",
                        dimensions: courier.details.dimensions || "N/A",
                    },
                    fee: courier.pricing?.total || 0,
                    status: courier.status,
                    bookingDate: courier.bookingDate,
                    eta: courier.eta,
                    pickupWindow: courier.pickupWindow,
                    actualWeight: courier.actualWeight,
                    paymentMethod: courier.paymentMethod,
                    paymentStatus: courier.paymentStatus,
                }));
                setRows(transformed);
            }
            else {
                setError("Failed to load shipments");
            }
        }
        catch (e) {
            setError(e?.response?.data?.message || "Failed to load shipments");
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchData();
    }, [user]);
    const handleUpdateShipmentStatus = async (shipmentId, status, payload) => {
        await ShipmentService.updateStatus(shipmentId, { status: String(status), payload });
        setRows((prev) => prev.map((row) => (row.id === shipmentId ? { ...row, status, updatedAt: new Date().toISOString() } : row)));
    };
    useEffect(() => {
        const fetchBranches = async () => {
            try {
                const res = await BranchService.getAll();
                setBranches(res.data.data || res.data);
            }
            catch (e) {
                console.error(e);
            }
        };
        if (isAdmin)
            fetchBranches();
    }, [isAdmin]);
    useEffect(() => {
        const fetchVehicles = async () => {
            try {
                const res = await VehicleService.getAll();
                setVehicles(res.data.data || res.data);
            }
            catch (e) {
                console.error(e);
            }
        };
        fetchVehicles();
    }, []);
    useEffect(() => setCurrentPage(1), [activeTab]);
    useEffect(() => {
        window.refreshShipmentsBooked = async (payload) => {
            await fetchData();
            setActiveTab("BOOKED");
            setCurrentPage(1);
            // ensure newest appears first; if we can identify it by tracking code, move it to the top
            setRows((prev) => {
                const next = [...prev];
                // sort by bookingDate desc when possible
                next.sort((a, b) => {
                    const at = new Date(a.bookingDate || a.createdAt || a.created_at || 0).getTime();
                    const bt = new Date(b.bookingDate || b.createdAt || b.created_at || 0).getTime();
                    return bt - at;
                });
                const key = payload?.trackingCode || (payload?.orderId ? String(payload.orderId) : "");
                if (key) {
                    const idx = next.findIndex((r) => (r.trackingId || r.id) === key || String(r.id) === key);
                    if (idx > 0) {
                        const [item] = next.splice(idx, 1);
                        next.unshift(item);
                    }
                }
                return next;
            });
        };
        // Listen for shipment:updated event from API calls
        const handleShipmentUpdate = () => {
            fetchData();
        };
        window.addEventListener("shipment:updated", handleShipmentUpdate);
        return () => {
            try {
                delete window.refreshShipmentsBooked;
            }
            catch {
                // ignore
            }
            window.removeEventListener("shipment:updated", handleShipmentUpdate);
        };
    }, [fetchData]);
    const handleCopy = (value) => {
        navigator.clipboard.writeText(value);
        setCopiedId(value);
        setTimeout(() => setCopiedId(null), 1500);
    };
    const filtered = useMemo(() => {
        const allowed = bookedTabToStatuses[activeTab];
        return rows.filter((r) => allowed.includes(r.status));
    }, [rows, activeTab]);
    const finalData = useMemo(() => {
        return filtered.filter((item) => {
            return ((item.trackingId || item.id).toLowerCase().includes(filters.orderId.toLowerCase()) &&
                (filters.serviceType === "" || item.serviceType.toLowerCase() === filters.serviceType.toLowerCase()));
        });
    }, [filtered, filters, user, isCustomer]);
    const itemsPerPage = 10;
    const totalPages = Math.max(1, Math.ceil(finalData.length / itemsPerPage));
    const safePage = Math.min(Math.max(1, currentPage), totalPages);
    const paginatedData = finalData.slice((safePage - 1) * itemsPerPage, safePage * itemsPerPage);
    if (activeTab === "BOOKED" && selectedShipment) {
        return (_jsx(BookedShipmentDetail, { shipment: selectedShipment, branches: branches, vehicles: vehicles, selectedBranchId: selectedBranchId, setSelectedBranchId: setSelectedBranchId, selectedVehicleId: selectedVehicleId, setSelectedVehicleId: setSelectedVehicleId, onBack: () => setSelectedShipment(null), onAssigned: () => {
                setSelectedShipment(null);
                setActiveTab("ASSIGN_BRANCH");
            }, onUpdateShipmentStatus: handleUpdateShipmentStatus }));
    }
    if (activeTab === "ASSIGN_BRANCH" && selectedShipment) {
        return (_jsx(AssignBranchShipmentDetail, { shipment: selectedShipment, branches: branches, onBack: () => setSelectedShipment(null), onGoToSchedulePickup: () => {
                setSelectedShipment(null);
                setActiveTab("SCHEDULE_PICKUP");
            }, onUpdateShipmentStatus: handleUpdateShipmentStatus }));
    }
    if (activeTab === "SCHEDULE_PICKUP" && selectedShipment) {
        return (_jsx(SchedulePickupShipmentDetail, { shipment: selectedShipment, branches: branches, onBack: () => setSelectedShipment(null), onGoToPickup: () => {
                if (setView)
                    setView("SHIPMENTS_PICKUP");
            }, onStayInSchedulePickup: () => {
                setSelectedShipment(null);
                setActiveTab("SCHEDULE_PICKUP");
            }, onUpdateShipmentStatus: handleUpdateShipmentStatus }));
    }
    return (_jsxs("div", { className: "space-y-6 animate-in fade-in duration-500", children: [_jsx("div", { className: "flex items-center justify-between", children: _jsx("h1", { className: "text-2xl font-black text-slate-900 tracking-tight", children: "Booked Shipments" }) }), !isCustomer && (_jsx("div", { className: "w-full bg-white border border-slate-200 rounded-3xl shadow-sm p-1", children: _jsx("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-1", children: [
                        { id: "BOOKED", label: "Booked", Icon: Clock },
                        { id: "ASSIGN_BRANCH", label: "Assign branch", Icon: MapPin },
                        { id: "SCHEDULE_PICKUP", label: "Schedule pickup", Icon: Calendar },
                    ].map(({ id, label, Icon }) => {
                        const active = activeTab === id;
                        return (_jsxs("button", { type: "button", onClick: () => setActiveTab(id), className: `w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl transition-all font-bold text-sm ${active
                                ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-sm"
                                : "bg-white text-slate-700 hover:bg-slate-50"}`, children: [_jsx(Icon, { size: 18, className: active ? "text-white" : "text-slate-400" }), _jsx("span", { className: "leading-none", children: label })] }, id));
                    }) }) })), _jsxs("section", { className: "bg-white rounded-[24px] border border-slate-200 shadow-sm overflow-hidden transition-all", children: [_jsxs("div", { className: "p-4 px-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between", children: [_jsxs("div", { className: "flex items-center gap-2 cursor-pointer group", onClick: () => setShowFilters(!showFilters), children: [_jsx(Filter, { size: 16, className: "text-slate-400 group-hover:text-slate-600 transition-colors" }), _jsx("span", { className: "font-bold text-slate-700 text-sm uppercase tracking-wider", children: "Filters" }), _jsx(ChevronDown, { size: 18, className: `text-slate-400 transition-transform duration-300 ${showFilters ? "rotate-180" : ""}` })] }), showFilters && (_jsxs("button", { type: "button", onClick: () => setFilters({ orderId: "", serviceType: "" }), className: "flex items-center gap-2 text-slate-400 hover:text-[#f97316] text-xs font-bold transition-all px-3 py-1.5 hover:bg-orange-50 rounded-lg group", title: "Reset Filters", children: [_jsx(RotateCcw, { size: 14, className: "group-active:rotate-180 transition-transform" }), "Reset All"] }))] }), showFilters && (_jsx("div", { className: "p-6 flex flex-col md:flex-row flex-wrap gap-6 animate-in slide-in-from-top-2 duration-200", children: _jsxs("div", { className: "space-y-2 flex-1 min-w-[280px]", children: [_jsx("label", { className: "text-sm font-bold text-slate-700 ml-1", children: "Tracking ID" }), _jsxs("div", { className: "relative", children: [_jsx(Search, { size: 16, className: "absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" }), _jsx("input", { type: "text", placeholder: "CX-88...", value: filters.orderId, onChange: (e) => {
                                                setFilters({ ...filters, orderId: e.target.value });
                                                setCurrentPage(1);
                                            }, className: "w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500/40 transition-all font-semibold text-slate-900" })] })] }) }))] }), _jsxs("section", { className: "bg-white rounded-[32px] border border-slate-200 shadow-sm overflow-hidden flex flex-col min-h-[600px]", children: [_jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "w-full text-left border-collapse min-w-[1500px]", children: [_jsx("thead", { children: _jsxs("tr", { className: "bg-slate-50/80 border-b border-slate-100", children: [_jsx("th", { className: "px-4 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest", children: "Tracking ID" }), !isCustomer && (_jsx("th", { className: "px-4 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest", children: "Branch" })), !isCustomer && (_jsx("th", { className: "px-4 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest", children: "Fleet" })), _jsx("th", { className: "px-4 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest", children: "Pickup Address" }), _jsx("th", { className: "px-4 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest", children: "Delivery Address" }), _jsx("th", { className: "px-4 py-4 text-xs font-bold text-slate-500 tracking-tight text-center", children: _jsxs("div", { className: "flex items-center justify-center gap-1.5", children: [_jsx(Box, { size: 14 }), "Weight"] }) }), _jsx("th", { className: "px-4 py-4 text-xs font-bold text-slate-500 tracking-tight text-center", children: _jsxs("div", { className: "flex items-center justify-center gap-1.5", children: [_jsx(Box, { size: 14 }), "Dimensions"] }) }), _jsx("th", { className: "px-4 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right", children: "Fee" }), _jsx("th", { className: "px-4 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center", children: "Status" }), !isCustomer &&
                                                (activeTab === "BOOKED" ||
                                                    activeTab === "ASSIGN_BRANCH" ||
                                                    activeTab === "SCHEDULE_PICKUP") && (_jsx("th", { className: "px-4 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right", children: "Action" }))] }) }), _jsx("tbody", { className: "divide-y divide-slate-100", children: loading ? (_jsx("tr", { children: _jsx("td", { colSpan: isCustomer ? 7 : activeTab === "BOOKED" ? 10 : 9, className: "px-6 py-20 text-center", children: _jsxs("div", { className: "flex flex-col items-center justify-center gap-4", children: [_jsx(Loader2, { size: 32, className: "animate-spin text-[#f97316]" }), _jsx("p", { className: "text-sm font-semibold text-slate-500", children: "Loading shipments..." })] }) }) })) : error ? (_jsx("tr", { children: _jsx("td", { colSpan: isCustomer ? 7 : activeTab === "BOOKED" ? 10 : 9, className: "px-6 py-20 text-center", children: _jsxs("div", { className: "flex flex-col items-center justify-center gap-4", children: [_jsx(XCircle, { size: 32, className: "text-rose-500" }), _jsx("p", { className: "text-sm font-semibold text-slate-700", children: error }), _jsx("button", { type: "button", onClick: () => window.location.reload(), className: "px-4 py-2 bg-[#f97316] text-white rounded-lg font-bold text-sm hover:bg-[#ea580c] transition-all", children: "Retry" })] }) }) })) : paginatedData.length > 0 ? (paginatedData.map((row) => {
                                        const statusInfo = getStatusConfig(row.status);
                                        return (_jsxs("tr", { className: "hover:bg-slate-50/50 transition-colors group", children: [_jsx("td", { className: "px-4 py-5", children: _jsxs("div", { className: "flex items-center gap-2", children: [_jsxs("div", { className: "flex flex-col min-w-0", children: [_jsx("span", { className: "text-sm font-black text-slate-900 leading-none truncate", children: row.trackingId || row.id }), _jsxs("span", { className: "text-[10px] font-bold text-slate-400", children: ["ID: ", row.id] })] }), _jsx("button", { type: "button", onClick: () => handleCopy(row.trackingId || row.id), className: "p-1.5 text-slate-300 hover:text-orange-600 transition-all hover:bg-orange-50 rounded-lg", title: "Copy ID", "aria-label": "Copy shipment id", children: copiedId === (row.trackingId || row.id) ? (_jsx(ClipboardCheck, { size: 14, className: "text-emerald-500" })) : (_jsx(Copy, { size: 14 })) })] }) }), !isCustomer && (_jsx("td", { className: "px-4 py-5", children: _jsx("p", { className: "text-sm font-bold text-slate-900 leading-none whitespace-nowrap", children: row.branch }) })), !isCustomer && (_jsx("td", { className: "px-4 py-5", children: _jsx("p", { className: "text-xs font-semibold text-slate-400 whitespace-nowrap", children: row.vehicleType }) })), _jsx("td", { className: "px-4 py-5 max-w-[200px]", children: _jsx("p", { className: "text-xs font-bold text-slate-900 truncate", title: row.route.pickup, children: row.route.pickup }) }), _jsx("td", { className: "px-4 py-5 max-w-[200px]", children: _jsx("p", { className: "text-xs font-bold text-slate-900 truncate", title: row.route.delivery, children: row.route.delivery }) }), _jsx("td", { className: "px-4 py-5 text-center", children: _jsx("p", { className: "text-sm font-bold text-slate-900 whitespace-nowrap", children: row.actualWeight || row.product.weight }) }), _jsx("td", { className: "px-4 py-5 text-center", children: _jsx("p", { className: "text-[10px] text-slate-400 font-medium whitespace-nowrap", children: row.product.dimensions }) }), _jsxs("td", { className: "px-4 py-5 text-right", children: [_jsxs("p", { className: "text-sm font-black text-slate-900 whitespace-nowrap", children: ["$", (row.fee / 25000).toFixed(2)] }), row.paymentMethod && (_jsx("p", { className: "text-[10px] text-slate-400 font-medium", children: row.paymentMethod }))] }), _jsx("td", { className: "px-4 py-5 text-center", children: _jsx("span", { className: `inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold border whitespace-nowrap ${statusInfo.styles}`, children: statusInfo.label }) }), !isCustomer &&
                                                    (activeTab === "BOOKED" ||
                                                        activeTab === "ASSIGN_BRANCH" ||
                                                        activeTab === "SCHEDULE_PICKUP") && (_jsx("td", { className: "px-4 py-5 text-right", children: _jsx("button", { type: "button", onClick: () => setSelectedShipment(row), className: "inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors", children: "View detail" }) }))] }, row.id));
                                    })) : (_jsx("tr", { children: _jsx("td", { colSpan: isCustomer ? 7 : activeTab === "BOOKED" ? 10 : 9, className: "py-32 text-center", children: _jsxs("div", { className: "flex flex-col items-center gap-4 text-slate-300", children: [_jsx(Box, { size: 64, strokeWidth: 1 }), _jsxs("div", { className: "space-y-1", children: [_jsx("p", { className: "text-lg font-black text-slate-400", children: "No shipments found" }), _jsx("p", { className: "text-sm font-medium", children: "Try adjusting your filters." })] })] }) }) })) })] }) }), _jsxs("div", { className: "px-6 py-5 bg-slate-50/50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 mt-auto", children: [_jsxs("p", { className: "text-xs font-bold text-slate-500", children: ["Showing", " ", _jsxs("span", { className: "text-slate-900 font-black", children: [finalData.length > 0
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
                                                // Always show first page
                                                pages.push(1);
                                                // Gap after first
                                                if (left > 2)
                                                    pages.push(-1);
                                                // Middle range
                                                pushRange(Math.max(2, left), Math.min(total - 1, right));
                                                // Gap before last
                                                if (right < total - 1)
                                                    pages.push(-1);
                                                // Always show last page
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
