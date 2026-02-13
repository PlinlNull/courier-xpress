import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import { Search, MapPin, Package, Truck, CheckCircle, Clock, Loader2, XCircle } from 'lucide-react';
import { CourierService } from '../services/api';
const TrackingPage = () => {
    const [trackingId, setTrackingId] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [result, setResult] = useState(null);
    const handleSearch = async (e) => {
        e.preventDefault();
        if (!trackingId.trim())
            return;
        setIsSearching(true);
        setResult(null);
        try {
            const response = await CourierService.track(trackingId.trim());
            if (response.data.success) {
                const courier = response.data.data;
                // Format result for display
                const formattedResult = {
                    id: courier.trackingId,
                    status: courier.status,
                    origin: courier.sender.address,
                    destination: courier.receiver.address,
                    bookedOn: new Date(courier.bookingDate).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                    }),
                    estDelivery: courier.eta ? new Date(courier.eta).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                    }) : 'TBD',
                    history: [
                        {
                            time: new Date(courier.bookingDate).toLocaleString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                hour: 'numeric',
                                minute: '2-digit'
                            }),
                            location: 'Online',
                            desc: 'Shipment info received - Label Generated'
                        },
                        // Add more history based on status
                        ...(courier.status !== 'BOOKED' ? [{
                                time: new Date(courier.bookingDate).toLocaleString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                    hour: 'numeric',
                                    minute: '2-digit'
                                }),
                                location: courier.sender.address.split(',')[0] || 'Pickup Location',
                                desc: 'Picked up by courier agent'
                            }] : []),
                        ...(courier.status === 'IN_TRANSIT' || courier.status === 'OUT_FOR_DELIVERY' || courier.status === 'DELIVERED' ? [{
                                time: new Date().toLocaleString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                    hour: 'numeric',
                                    minute: '2-digit'
                                }),
                                location: 'In Transit',
                                desc: 'Package is on the way to destination'
                            }] : []),
                        ...(courier.status === 'DELIVERED' ? [{
                                time: courier.eta ? new Date(courier.eta).toLocaleString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                    hour: 'numeric',
                                    minute: '2-digit'
                                }) : new Date().toLocaleString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                    hour: 'numeric',
                                    minute: '2-digit'
                                }),
                                location: courier.receiver.address.split(',')[0] || 'Delivery Location',
                                desc: 'Package delivered successfully'
                            }] : [])
                    ],
                    courier: courier
                };
                setResult(formattedResult);
            }
        }
        catch (error) {
            console.error('Tracking error:', error);
            setResult({
                error: true,
                message: error.response?.data?.message || 'Tracking ID not found. Please check and try again.'
            });
        }
        finally {
            setIsSearching(false);
        }
    };
    return (_jsxs("div", { className: "max-w-4xl mx-auto px-6 py-12 space-y-12", children: [_jsxs("div", { className: "text-center space-y-4", children: [_jsx("h1", { className: "text-4xl font-black text-slate-900 tracking-tight", children: "Real-Time Tracking" }), _jsx("p", { className: "text-slate-500 max-w-lg mx-auto font-medium", children: "Enter your unique tracking number below to see exactly where your parcel is and when it will arrive." })] }), _jsxs("div", { className: "bg-white p-8 rounded-[40px] shadow-2xl border border-slate-100", children: [_jsxs("form", { onSubmit: handleSearch, className: "flex flex-col md:flex-row gap-4", children: [_jsxs("div", { className: "relative flex-1", children: [_jsx(Search, { className: "absolute left-5 top-1/2 -translate-y-1/2 text-orange-400", size: 24 }), _jsx("input", { type: "text", placeholder: "e.g. CX-88921-USA", className: "w-full pl-14 pr-6 py-5 bg-orange-50/30 border-2 border-orange-100 rounded-3xl text-lg font-bold text-slate-900 focus:border-orange-500 focus:bg-white transition-all outline-none placeholder:text-orange-200", value: trackingId, onChange: (e) => setTrackingId(e.target.value) })] }), _jsx("button", { type: "submit", disabled: isSearching || !trackingId.trim(), className: "bg-orange-600 text-white px-10 py-5 rounded-3xl font-black text-lg shadow-xl hover:bg-orange-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed", children: isSearching ? (_jsxs(_Fragment, { children: [_jsx(Loader2, { size: 20, className: "animate-spin" }), "Locating..."] })) : ('Find My Parcel') })] }), result && result.error && (_jsxs("div", { className: "mt-12 p-8 bg-rose-50 border-2 border-rose-200 rounded-3xl text-center space-y-4", children: [_jsx(XCircle, { size: 48, className: "text-rose-500 mx-auto" }), _jsx("p", { className: "text-lg font-bold text-rose-700", children: result.message })] })), result && !result.error && (_jsxs("div", { className: "mt-12 space-y-10 animate-in slide-in-from-bottom-4 duration-500", children: [_jsxs("div", { className: "grid md:grid-cols-3 gap-6", children: [_jsxs("div", { className: "bg-slate-50 p-6 rounded-3xl border border-slate-100", children: [_jsx("p", { className: "text-xs font-black text-slate-400 uppercase tracking-widest mb-1", children: "Status" }), _jsxs("div", { className: "flex items-center text-orange-600 font-black text-xl", children: [_jsx(Truck, { className: "mr-2", size: 24 }), " ", result.status] })] }), _jsxs("div", { className: "bg-slate-50 p-6 rounded-3xl border border-slate-100", children: [_jsx("p", { className: "text-xs font-black text-slate-400 uppercase tracking-widest mb-1", children: "Current Location" }), _jsxs("div", { className: "flex items-center text-slate-900 font-black text-lg", children: [_jsx(MapPin, { className: "mr-2 text-rose-500", size: 20 }), " Frankfurt, DE"] })] }), _jsxs("div", { className: "bg-slate-50 p-6 rounded-3xl border border-slate-100", children: [_jsx("p", { className: "text-xs font-black text-slate-400 uppercase tracking-widest mb-1", children: "Est. Arrival" }), _jsxs("div", { className: "flex items-center text-emerald-600 font-black text-lg", children: [_jsx(Clock, { className: "mr-2", size: 20 }), " ", result.estDelivery] })] })] }), _jsxs("div", { className: "px-4", children: [_jsx("h3", { className: "text-xl font-black text-slate-900 mb-8", children: "Shipment Progress" }), _jsxs("div", { className: "relative space-y-12", children: [_jsx("div", { className: "absolute left-[27px] top-2 bottom-2 w-1 bg-gradient-to-b from-orange-500 via-orange-200 to-slate-100 rounded-full" }), result.history.map((step, i) => (_jsxs("div", { className: "relative flex items-start gap-8 group", children: [_jsx("div", { className: `z-10 w-14 h-14 rounded-full flex items-center justify-center border-4 border-white shadow-lg transition-transform group-hover:scale-110 ${i === 0 ? 'bg-orange-600 text-white animate-pulse' : 'bg-white text-slate-300'}`, children: i === 0 ? _jsx(Truck, { size: 24 }) : i === result.history.length - 1 ? _jsx(Package, { size: 24 }) : _jsx(CheckCircle, { size: 24 }) }), _jsxs("div", { className: "flex-1 pt-2", children: [_jsxs("div", { className: "flex items-center justify-between mb-1", children: [_jsx("p", { className: `font-black text-lg ${i === 0 ? 'text-orange-600' : 'text-slate-900'}`, children: step.location }), _jsx("span", { className: "text-sm font-bold text-slate-400", children: step.time })] }), _jsx("p", { className: "text-slate-500 font-medium", children: step.desc })] })] }, i)))] })] }), _jsxs("div", { className: "pt-8 border-t border-slate-100 flex justify-between items-center", children: [_jsxs("div", { className: "flex items-center gap-4", children: [_jsx("img", { src: "https://picsum.photos/seed/truck/100/100", className: "w-16 h-16 rounded-2xl" }), _jsxs("div", { children: [_jsx("p", { className: "font-bold text-slate-900", children: "Courier Partner" }), _jsx("p", { className: "text-sm text-slate-500", children: "CX Global Express (Air)" })] })] }), _jsx("button", { className: "px-6 py-3 border-2 border-slate-200 rounded-2xl font-black text-slate-600 hover:bg-slate-50 transition-colors", children: "Print Details" })] })] })), !result && !isSearching && (_jsxs("div", { className: "mt-16 text-center space-y-6", children: [_jsx("div", { className: "w-24 h-24 bg-orange-50 rounded-full flex items-center justify-center text-orange-200 mx-auto", children: _jsx(Package, { size: 48 }) }), _jsx("p", { className: "text-slate-400 font-medium italic", children: "Track multiple parcels by entering IDs separated by commas" })] }))] })] }));
};
export default TrackingPage;
