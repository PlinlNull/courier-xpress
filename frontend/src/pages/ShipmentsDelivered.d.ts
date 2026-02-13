import type { User } from "../types";
type DashboardView = "DASHBOARD" | "SHIPMENTS_BOOKED" | "SHIPMENTS_PICKUP" | "SHIPMENTS_IN_TRANSIT" | "SHIPMENTS_DELIVERED" | "SHIPMENTS_RETURN" | "SHIPMENTS_ISSUE" | "SHIPMENT_CREATE" | "AGENT_LIST" | "AGENT_CREATE" | "BILLING" | "CUSTOMERS" | "REPORTS" | "TRACKING" | "NOTIFICATIONS" | "WALLET" | "PROFILE";
export default function ShipmentsDelivered({ user, setView }: {
    user: User;
    setView: (view: DashboardView) => void;
}): import("react/jsx-runtime").JSX.Element;
export {};
