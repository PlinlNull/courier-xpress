import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight, Eye, FileText, Filter, Hash, RotateCcw, Search, User as UserIcon, Loader2, XCircle, } from 'lucide-react';
import { UserRole } from '../types';
import { BillingService } from '../services/api';
const BillingManagement = ({ user }) => {
    const [showFilters, setShowFilters] = useState(true);
    const [filters, setFilters] = useState({
        trackingId: '',
        billId: '',
        date: '',
        customerName: ''
    });
    const [transactions, setTransactions] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;
    const isCustomer = user.role === UserRole.CUSTOMER;
    const canSearchCustomer = user.role === UserRole.ADMIN || user.role === UserRole.AGENT;
    // Modal state
    const [selectedBill, setSelectedBill] = useState(null);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const openDetailModal = (bill) => {
        setSelectedBill(bill);
        setShowDetailModal(true);
    };
    const closeDetailModal = () => {
        setShowDetailModal(false);
        setSelectedBill(null);
    };
    useEffect(() => {
        fetchBills();
        setCurrentPage(1);
    }, [filters]);
    const fetchBills = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const params = {};
            if (filters.trackingId)
                params.tracking_id = filters.trackingId;
            if (filters.billId)
                params.bill_id = filters.billId;
            if (filters.date)
                params.date = filters.date;
            if (filters.customerName)
                params.customer_name = filters.customerName;
            const response = await BillingService.getAll(params);
            if (response.data.success) {
                const transformedData = response.data.data.map((bill) => ({
                    id: bill.id || bill.bill_id || `BILL-${bill.id}`,
                    billId: bill.bill_id || bill.billId || bill.id,
                    trackingId: bill.tracking_id || bill.trackingId || 'N/A',
                    amount: bill.amount || bill.total_amount || 0,
                    date: bill.date || bill.created_at || 'N/A',
                    created_at: bill.created_at || bill.date || 'N/A',
                    customer: bill.customer_name || bill.customer || 'N/A',
                    ...bill
                }));
                setTransactions(transformedData);
            }
            else {
                setError('Failed to load bills');
            }
        }
        catch (err) {
            console.error('Error fetching bills:', err);
            setError(err.response?.data?.message || 'Failed to load bills');
        }
        finally {
            setIsLoading(false);
        }
    };
    // Logic to prevent numbers and allow only letters/spaces
    const handleNameChange = (e) => {
        const value = e.target.value;
        // Regex allows letters (including Vietnamese accents) and spaces, but removes digits
        const cleanValue = value.replace(/[0-9]/g, '');
        setFilters({ ...filters, customerName: cleanValue });
    };
    const resetFilters = (e) => {
        e?.stopPropagation();
        setFilters({ trackingId: '', billId: '', date: '', customerName: '' });
    };
    const totalPages = Math.max(1, Math.ceil(transactions.length / itemsPerPage));
    const safePage = Math.min(Math.max(1, currentPage), totalPages);
    const paginatedData = transactions.slice((safePage - 1) * itemsPerPage, safePage * itemsPerPage);
    return (_jsxs("div", { className: "space-y-6 animate-in fade-in duration-500", children: [_jsxs("section", { className: "bg-white rounded-[24px] border border-slate-200 shadow-sm overflow-hidden transition-all", children: [_jsxs("div", { className: "p-4 px-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between", children: [_jsxs("div", { className: "flex items-center gap-2 cursor-pointer group", onClick: () => setShowFilters(!showFilters), children: [_jsx(Filter, { size: 16, className: "text-slate-400 group-hover:text-slate-600 transition-colors" }), _jsx("span", { className: "font-bold text-slate-700 text-sm uppercase tracking-wider", children: "Filters" }), _jsx(ChevronDown, { size: 18, className: `text-slate-400 transition-transform duration-300 ${showFilters ? 'rotate-180' : ''}` })] }), showFilters && (_jsxs("button", { type: "button", onClick: resetFilters, className: "flex items-center gap-2 text-slate-400 hover:text-[#f97316] text-xs font-bold transition-all px-3 py-1.5 hover:bg-orange-50 rounded-lg group", children: [_jsx(RotateCcw, { size: 14, className: "group-active:rotate-180 transition-transform" }), "Reset All"] }))] }), showFilters && (_jsxs("div", { className: "p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-in slide-in-from-top-2 duration-200", children: [canSearchCustomer && (_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-bold text-slate-700 ml-1", children: "Customer Name" }), _jsxs("div", { className: "relative", children: [_jsx(UserIcon, { size: 16, className: "absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" }), _jsx("input", { type: "text", placeholder: "Letters only (e.g. V\u0169)...", value: filters.customerName, onChange: handleNameChange, className: "w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500/40 transition-all font-semibold text-slate-900" })] })] })), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-bold text-slate-700 ml-1", children: "Bill ID" }), _jsxs("div", { className: "relative", children: [_jsx(Hash, { size: 16, className: "absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" }), _jsx("input", { type: "text", placeholder: "BILL-...", value: filters.billId, onChange: (e) => setFilters({ ...filters, billId: e.target.value }), className: "w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500/40 transition-all font-semibold text-slate-900" })] })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-bold text-slate-700 ml-1", children: "Tracking ID" }), _jsxs("div", { className: "relative", children: [_jsx(Search, { size: 16, className: "absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" }), _jsx("input", { type: "text", placeholder: "CX-...", value: filters.trackingId, onChange: (e) => setFilters({ ...filters, trackingId: e.target.value }), className: "w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500/40 transition-all font-semibold text-slate-900" })] })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-sm font-bold text-slate-700 ml-1", children: "Date" }), _jsxs("div", { className: "relative", children: [_jsx(Calendar, { size: 16, className: "absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" }), _jsx("input", { type: "date", value: filters.date, onChange: (e) => setFilters({ ...filters, date: e.target.value }), className: "w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm outline-none focus:bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500/40 transition-all font-semibold text-slate-900" })] })] })] }))] }), _jsxs("section", { className: "bg-white rounded-[32px] border border-slate-200 shadow-sm overflow-hidden flex flex-col", children: [_jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "w-full text-left border-collapse min-w-[1000px]", children: [_jsx("thead", { children: _jsxs("tr", { className: "bg-slate-50/80 border-b border-slate-100", children: [_jsx("th", { className: "px-6 py-5 text-xs font-bold text-slate-500 tracking-tight", children: _jsxs("div", { className: "flex items-center gap-1.5", children: [_jsx(Hash, { size: 14 }), "Bill ID"] }) }), _jsx("th", { className: "px-6 py-5 text-xs font-bold text-slate-500 tracking-tight", children: _jsxs("div", { className: "flex items-center gap-1.5", children: [_jsx(UserIcon, { size: 14 }), "Customer Name"] }) }), _jsx("th", { className: "px-6 py-5 text-xs font-bold text-slate-500 tracking-tight", children: _jsxs("div", { className: "flex items-center gap-1.5", children: [_jsx(FileText, { size: 14 }), "Tracking ID"] }) }), _jsx("th", { className: "px-6 py-5 text-xs font-bold text-slate-500 tracking-tight", children: _jsxs("div", { className: "flex items-center gap-1.5", children: [_jsx(Calendar, { size: 14 }), "Creation Date"] }) }), _jsx("th", { className: "pr-8 py-5 text-xs font-bold text-slate-500 tracking-tight text-right", children: "Total Amount" }), _jsx("th", { className: "px-6 py-5 text-xs font-bold text-slate-500 tracking-tight text-right", children: "Action" })] }) }), _jsx("tbody", { className: "divide-y divide-slate-100", children: isLoading ? (_jsx("tr", { children: _jsx("td", { colSpan: 6, className: "px-6 py-20 text-center", children: _jsxs("div", { className: "flex flex-col items-center justify-center gap-4", children: [_jsx(Loader2, { size: 32, className: "animate-spin text-[#f97316]" }), _jsx("p", { className: "text-sm font-semibold text-slate-500", children: "Loading bills..." })] }) }) })) : error ? (_jsx("tr", { children: _jsx("td", { colSpan: 6, className: "px-6 py-20 text-center", children: _jsxs("div", { className: "flex flex-col items-center justify-center gap-4", children: [_jsx(XCircle, { size: 32, className: "text-rose-500" }), _jsx("p", { className: "text-sm font-semibold text-slate-700", children: error }), _jsx("button", { onClick: fetchBills, className: "px-4 py-2 bg-[#f97316] text-white rounded-lg font-bold text-sm", children: "Retry" })] }) }) })) : transactions.length === 0 ? (_jsx("tr", { children: _jsx("td", { colSpan: 6, className: "px-6 py-20 text-center", children: _jsx("p", { className: "text-sm font-semibold text-slate-500", children: "No bills found matching your search." }) }) })) : (paginatedData.map((tx) => (_jsxs("tr", { className: "hover:bg-slate-50/50 transition-colors", children: [_jsx("td", { className: "px-6 py-5", children: _jsx("span", { className: "text-sm font-black text-slate-900 leading-none", children: tx.id }) }), _jsx("td", { className: "px-6 py-5", children: _jsx("p", { className: "text-sm font-bold text-slate-600 leading-none whitespace-nowrap", children: isCustomer ? user.name : tx.customer }) }), _jsx("td", { className: "px-6 py-5", children: _jsx("span", { className: "text-xs font-black text-orange-600 bg-orange-50 px-2.5 py-1.5 rounded-xl border border-orange-100/50", children: tx.trackingId }) }), _jsx("td", { className: "px-6 py-5", children: _jsx("p", { className: "text-sm font-semibold text-slate-500", children: tx.date }) }), _jsx("td", { className: "pr-8 py-5 text-right", children: _jsxs("p", { className: "text-sm font-black text-slate-900", children: ["$", (tx.amount / 25000).toLocaleString(undefined, { minimumFractionDigits: 2 })] }) }), _jsx("td", { className: "px-6 py-5 text-right", children: _jsx("button", { className: "p-2 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-full transition-all", onClick: () => openDetailModal(tx), children: _jsx(Eye, { size: 18 }) }) })] }, tx.id)))) })] }) }), _jsxs("div", { className: "px-8 py-5 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between mt-auto", children: [_jsxs("p", { className: "text-xs font-bold text-slate-500", children: ["Showing ", _jsxs("span", { className: "text-slate-900 font-black", children: [transactions.length > 0 ? (safePage - 1) * itemsPerPage + 1 : 0, "-", Math.min(transactions.length, safePage * itemsPerPage)] }), " of ", _jsx("span", { className: "text-slate-900 font-black", children: transactions.length }), " bills"] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("button", { disabled: safePage === 1, onClick: () => setCurrentPage(prev => prev - 1), className: "p-2.5 border border-slate-200 rounded-xl hover:bg-white disabled:opacity-30 bg-white", children: _jsx(ChevronLeft, { size: 16 }) }), _jsxs("span", { className: "text-xs font-black text-slate-900 px-3", children: ["Page ", safePage, " of ", totalPages] }), _jsx("button", { disabled: safePage === totalPages, onClick: () => setCurrentPage(prev => prev + 1), className: "p-2.5 border border-slate-200 rounded-xl hover:bg-white disabled:opacity-30 bg-white", children: _jsx(ChevronRight, { size: 16 }) })] })] })] }), showDetailModal && selectedBill && (_jsx("div", { className: "fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm p-4", children: _jsxs("div", { className: "bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-in zoom-in duration-200", children: [_jsxs("div", { className: "flex items-center justify-between px-8 py-6 border-b border-orange-100 bg-gradient-to-r from-orange-50 to-white sticky top-0 z-10", children: [_jsxs("h2", { className: "text-xl font-black text-orange-600 flex items-center gap-2", children: [_jsx(FileText, { size: 24 }), " Order Details"] }), _jsx("button", { onClick: closeDetailModal, className: "p-2 hover:bg-orange-100 rounded-full text-slate-400 hover:text-orange-600 transition-all", children: _jsx(XCircle, { size: 24 }) })] }), _jsxs("div", { className: "p-8 space-y-8", children: [_jsxs("div", { className: "grid grid-cols-2 gap-8", children: [_jsxs("div", { className: "space-y-4", children: [_jsx(DetailItem, { label: "Tracking ID", value: selectedBill.trackingId, bold: true }), _jsx(DetailItem, { label: "Internal Bill ID", value: selectedBill.id, color: "text-orange-600" }), _jsx(DetailItem, { label: "Creation Date", value: selectedBill.created_at })] }), _jsxs("div", { className: "space-y-4", children: [_jsx(DetailItem, { label: "Customer Name", value: selectedBill.customer, bold: true }), _jsx(DetailItem, { label: "Current Status", value: selectedBill.status, uppercase: true, color: "text-emerald-600" })] })] }), _jsxs("div", { className: "pt-6 border-t border-slate-100 flex flex-col items-end", children: [_jsx("span", { className: "text-sm font-bold text-slate-500", children: "Total Amount Charged" }), _jsxs("span", { className: "text-3xl font-black text-emerald-600", children: ["$", (selectedBill.amount / 25000).toLocaleString(undefined, { minimumFractionDigits: 2 })] })] })] })] }) }))] }));
};
const DetailItem = ({ label, value, bold, color, uppercase }) => (_jsxs("div", { className: "flex flex-col gap-1", children: [_jsx("span", { className: "text-[10px] font-black text-slate-400 uppercase tracking-wider", children: label }), _jsx("span", { className: `text-sm ${bold ? 'font-black' : 'font-bold'} ${color || 'text-slate-900'} ${uppercase ? 'uppercase' : ''}`, children: value || '-' })] }));
export default BillingManagement;
