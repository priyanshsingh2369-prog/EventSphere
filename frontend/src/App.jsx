
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";
import VerifyEmail from "./pages/VerifyEmail";
import { AuthProvider } from "./context/AuthContext";
import { useAuth } from "./context/AuthContext";
import ForgotPassword from "./pages/ForgotPassword";

import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminDashboard from "./pages/AdminDashboard";
import OrganiserDashboard from "./pages/OrganiserDashboard";
import ParticipantDashboard from "./pages/ParticipantDashboard";

import ProtectedRoute from "./components/ProtectedRoute";

import "./App.css";

function Unauthorized() {
    return <h1>403 - You are not authorized to access this page.</h1>;
}

function HomeRedirect() {
    const { user } = useAuth();

    if (!user) return <Navigate to="/login" replace />;

    const paths = {
        SUPER_ADMIN: "/admin",
        ORGANISER: "/organiser",
        PARTICIPANT: "/participant"
    };

    return <Navigate to={paths[user.role] || "/login"} replace />;
}

function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<HomeRedirect />} />
            <Route path="/login" element={<Login />} />
<Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/register" element={<Register />} />
	    <Route path="/verify-email" element={<VerifyEmail />} />
            <Route path="/unauthorized" element={<Unauthorized />} />

            <Route element={<ProtectedRoute allowedRoles={["SUPER_ADMIN"]} />}>
                <Route path="/admin" element={<AdminDashboard />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={["ORGANISER"]} />}>
                <Route path="/organiser" element={<OrganiserDashboard />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={["PARTICIPANT"]} />}>
                <Route path="/participant" element={<ParticipantDashboard />} />
            </Route>
        </Routes>
    );
}

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <AppRoutes />
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;
