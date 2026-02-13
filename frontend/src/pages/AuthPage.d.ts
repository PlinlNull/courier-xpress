import React from "react";
import { User } from "../types";
interface Props {
    onLogin: (user: User) => void;
    onBack: () => void;
    initialMode?: "login" | "signup";
    showLogoutNotice?: boolean;
    onLogoutNoticeClose?: () => void;
}
declare const AuthPage: React.FC<Props>;
export default AuthPage;
