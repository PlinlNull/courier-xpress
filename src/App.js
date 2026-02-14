import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useCallback, useMemo } from "react";
import { UserRole } from "./types";
import { useAuth } from "./context/AuthContext";
// Layout & Pages
import DashboardLayout from "./components/DashboardLayout";
import LandingPage from "./pages/LandingPage";
import AuthPage from "./pages/AuthPage";
import AdminDashboard from "./pages/AdminDashboard";
import AgentDashboard from "./pages/AgentDashboard";
import TrackingPage from "./pages/TrackingPage";
import AgentList from "./pages/AgentList";
import AgentCreate from "./pages/AgentCreate";
import BillingManagement from "./pages/BillingManagement";
import CustomerManagement from "./pages/CustomerManagement";
import ReportsPage from "./pages/ReportsPage";
import NotificationsPage from "./pages/NotificationsPage";
import ProfilePage from "./pages/ProfilePage";
import { CreateShipment } from "./pages/CreateShipment";
import ShipmentsBooked from "./pages/ShipmentsBooked";
import ShipmentsPickup from "./pages/ShipmentsPickup";
import ShipmentsInTransit from "./pages/ShipmentsInTransit";
import ShipmentsDelivered from "./pages/ShipmentsDelivered";
import ShipmentsReturn from "./pages/ShipmentsReturn";
import ShipmentsIssue from "./pages/ShipmentsIssue";
const App = () => {
    const { user, loading, logout } = useAuth();
    const [currentView, setCurrentView] = useState("LANDING");
    const [authMode, setAuthMode] = useState("login");
    // Xử lý chuyển view tập trung, dùng bất kỳ giá trị string nào để tránh lỗi mismatch type 2322
    const handleSetView = useCallback((view) => {
        setCurrentView(view);
    }, []);
    // Điều hướng sau khi Login
    const handleAuthSuccess = useCallback(() => {
        if (user?.role === UserRole.CUSTOMER) {
            setCurrentView("SHIPMENTS_BOOKED");
        }
        else {
            setCurrentView("DASHBOARD");
        }
    }, [user]);
    const handleLogout = useCallback(async () => {
        await logout();
        setCurrentView("LANDING");
    }, [logout]);
    const navigateToAuth = (mode) => {
        setAuthMode(mode);
        setCurrentView("AUTH");
    };
    /**
     * Derived State: Xác định view thực tế dựa trên Auth State.
     * Kỹ thuật này giúp tránh re-render lặp (Cascading updates) và lỗi ESLint.
     */
    const activeView = useMemo(() => {
        if (user && (currentView === "LANDING" || currentView === "AUTH")) {
            return user.role === UserRole.CUSTOMER ? "SHIPMENTS_BOOKED" : "DASHBOARD";
        }
        return currentView;
    }, [user, currentView]);
    if (loading) {
        return (_jsx("div", { className: "min-h-screen flex items-center justify-center bg-white", children: _jsxs("div", { className: "flex flex-col items-center gap-3", children: [_jsx("div", { className: "w-10 h-10 border-4 border-orange-100 border-t-orange-600 rounded-full animate-spin" }), _jsx("span", { className: "text-slate-500 font-medium", children: "Initializing..." })] }) }));
    }
    // --- RENDERING STRATEGY ---
    // 1. Giao diện cho Guest
    if (!user) {
        if (activeView === "TRACKING") {
            return (_jsxs("div", { className: "min-h-screen bg-slate-50", children: [_jsx("button", { onClick: () => setCurrentView("LANDING"), className: "m-4 text-orange-600 font-bold hover:underline", children: "\u2190 Back" }), _jsx(TrackingPage, {})] }));
        }
        if (activeView === "AUTH") {
            return (_jsx(AuthPage, { initialMode: authMode, onLogin: handleAuthSuccess, onBack: () => setCurrentView("LANDING") }));
        }
        return (_jsx(LandingPage, { onStart: () => navigateToAuth("login"), onSignUp: () => navigateToAuth("signup"), onTrack: () => setCurrentView("TRACKING") }));
    }
    // 2. Giao diện sau đăng nhập
    return (_jsxs(DashboardLayout, { user: user, onLogout: handleLogout, currentView: activeView, setView: handleSetView, children: [activeView === "DASHBOARD" && (user.role === UserRole.ADMIN ? _jsx(AdminDashboard, {}) : _jsx(AgentDashboard, { user: user })), activeView === "SHIPMENTS_BOOKED" && _jsx(ShipmentsBooked, { user: user, setView: handleSetView }), activeView === "SHIPMENTS_PICKUP" && _jsx(ShipmentsPickup, { user: user }), activeView === "SHIPMENTS_IN_TRANSIT" && _jsx(ShipmentsInTransit, { user: user, setView: handleSetView }), activeView === "SHIPMENTS_DELIVERED" && _jsx(ShipmentsDelivered, { user: user, setView: handleSetView }), activeView === "SHIPMENTS_RETURN" && _jsx(ShipmentsReturn, { user: user, setView: handleSetView }), activeView === "SHIPMENTS_ISSUE" && _jsx(ShipmentsIssue, { user: user, setView: handleSetView }), activeView === "SHIPMENT_CREATE" && _jsx(CreateShipment, { user: user, setView: handleSetView }), activeView === "AGENT_LIST" && _jsx(AgentList, {}, activeView), activeView === "AGENT_CREATE" && _jsx(AgentCreate, { setView: handleSetView }), activeView === "BILLING" && _jsx(BillingManagement, { user: user }), activeView === "CUSTOMERS" && _jsx(CustomerManagement, {}), activeView === "REPORTS" && _jsx(ReportsPage, { user: user }), activeView === "TRACKING" && _jsx(TrackingPage, {}), activeView === "NOTIFICATIONS" && _jsx(NotificationsPage, {}), activeView === "PROFILE" && _jsx(ProfilePage, { user: user })] }));
};
export default App;
