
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

    // Register a new Participant or Organiser.
    const register = async (registrationData) => {
        const response = await api.post(
            "/api/auth/register",
            registrationData
        );

        return response.data;
    };

    // Verify the 6-digit email OTP.
    const verifyEmail = async (email, code) => {
        const response = await api.post(
            "/api/auth/verify-email",
            { email, code }
        );

        return response.data;
    };

    // Request another OTP.
    const resendVerificationCode = async (email) => {
        const response = await api.post(
            "/api/auth/resend-code",
            { email }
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
