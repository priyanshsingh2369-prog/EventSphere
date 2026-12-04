
import {
    createContext,
    useContext,
    useState
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        const savedUser = sessionStorage.getItem("user");
        return savedUser ? JSON.parse(savedUser) : null;
    });

    const login = async (email, password) => {
        const response = await api.post("/api/auth/login", {
            email,
            password
        });

        const userData = response.data;

        sessionStorage.setItem("token", userData.token);
        sessionStorage.setItem("user", JSON.stringify(userData));

        setUser(userData);
        return userData;
    };

    const register = async (registrationData) => {
        const response = await api.post(
            "/api/auth/register",
            registrationData
        );

        return response.data;
    };

    const verifyEmail = async (email, code) => {
        const response = await api.post(
            "/api/auth/verify-email",
            { email, code }
        );

        return response.data;
    };

    const resendVerificationCode = async (email) => {
        const response = await api.post(
            "/api/auth/resend-code",
            { email }
        );

        return response.data;
    };

    // Request a password-reset OTP.
    const requestPasswordReset = async (email) => {
        const response = await api.post(
            "/api/auth/forgot-password",
            { email }
        );

        return response.data;
    };

    // Verify the password-reset OTP.
    const verifyPasswordResetCode = async (email, code) => {
        const response = await api.post(
            "/api/auth/verify-reset-code",
            { email, code }
        );

        return response.data;
    };

    // Submit the reset token and new password.
    const resetPassword = async (resetToken, newPassword) => {
        const response = await api.post(
            "/api/auth/reset-password",
            { resetToken, newPassword }
        );

        return response.data;
    };

    const logout = () => {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("user");
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                login,
                register,
                verifyEmail,
                resendVerificationCode,
                requestPasswordReset,
                verifyPasswordResetCode,
                resetPassword,
                logout,
                isAuthenticated: !!user
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
