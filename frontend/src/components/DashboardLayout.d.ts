import React from 'react';
import { User } from '../types';
import { View } from '../App';
interface Props {
    user: User;
    onLogout: () => void;
    children: React.ReactNode;
    currentView: View;
    setView: (view: View) => void;
}
declare const DashboardLayout: React.FC<Props>;
export default DashboardLayout;
