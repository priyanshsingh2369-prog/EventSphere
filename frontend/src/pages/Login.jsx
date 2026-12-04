
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
    Mail,
    LockKeyhole,
    Eye,
    EyeOff,
    CalendarDays,
    ArrowRight,
    Sparkles
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const user = await login(email, password);

            switch (user.role) {
                case "SUPER_ADMIN":
                    navigate("/admin");
                    break;

                case "ORGANISER":
                    navigate("/organiser");
                    break;

                case "PARTICIPANT":
                    navigate("/participant");
                    break;

                default:
                    setError("Unknown user role.");
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Login failed. Please check your email and password."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="auth-page">
            <div className="auth-glow auth-glow-one" />
            <div className="auth-glow auth-glow-two" />

            <section className="auth-shell">

                {/* Left Showcase Section */}
                <aside className="auth-showcase">

                    <div className="brand">
                        <div className="brand-mark">
                            <CalendarDays size={22} />
                        </div>
                        <span>
                            Event<span className="brand-accent">Sphere</span>
                        </span>
                    </div>

                    <div className="showcase-copy">
                        <div className="eyebrow">
                            <Sparkles size={14} />
                            YOUR EVENTS, ONE PLACE
                        </div>

                        <h2>
                            Make every<br />
                            <span>moment</span> count.
                        </h2>

                        <p>
                            Discover experiences, bring people together,
                            and make event planning feel effortless.
                        </p>
                    </div>

                    <div className="showcase-bottom">
                        <div className="mini-stat">
                            <span className="stat-dot" />
                            <div>
                                <strong>One simple platform</strong>
                                <small>Plan · Connect · Experience</small>
                            </div>
                        </div>

                        <span className="showcase-note">
                            EVENT MANAGEMENT, REIMAGINED
                        </span>
                    </div>

                    <div className="showcase-orbit orbit-one" />
                    <div className="showcase-orbit orbit-two" />

                </aside>

                {/* Right Login Section */}
                <section className="auth-panel">

                    <div className="mobile-brand">
                        <div className="brand-mark">
                            <CalendarDays size={20} />
                        </div>
                        <span>
                            Event<span className="brand-accent">Sphere</span>
                        </span>
                    </div>

                    <div className="auth-heading">
                        <span className="auth-kicker">WELCOME BACK</span>
                        <h1>Sign in to your account</h1>
                        <p>Enter your details below to continue.</p>
                    </div>

                    {error && (
                        <div className="auth-alert" role="alert">
                            {error}
                        </div>
                    )}

                    <form className="auth-form" onSubmit={handleSubmit}>

                        {/* Email Field */}
                        <div className="field-group">
                            <label htmlFor="login-email">
                                Email address
                            </label>

                            <div className="input-wrap">
                                <Mail size={18} />

                                <input
                                    id="login-email"
                                    type="email"
                                    placeholder="you@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    autoComplete="email"
                                    required
                                />
                            </div>
                        </div>

                        {/* Password Field */}
                        <div className="field-group">
                            <label htmlFor="login-password">
                                Password
                            </label>

                            <div className="input-wrap">
                                <LockKeyhole size={18} />

                                <input
                                    id="login-password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    autoComplete="current-password"
                                    required
                                />

                                <button
                                    className="password-toggle"
                                    type="button"
                                    onClick={() =>
                                        setShowPassword(v => !v)
                                    }
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                >
                                    {showPassword
                                        ? <EyeOff size={17} />
                                        : <Eye size={17} />
                                    }
                                </button>
                            </div>
                        </div>

                        {/* Forgot Password Link */}
                        <div
                            style={{
                                display: "flex",
                                justifyContent: "flex-end",
                                marginTop: "-8px"
                            }}
                        >
                            <Link
                                to="/forgot-password"
                                style={{
                                    color: "var(--primary-color, #8b5cf6)",
                                    fontSize: "13px",
                                    textDecoration: "none",
                                    fontWeight: 600
                                }}
                            >
                                Forgot password?
                            </Link>
                        </div>

                        {/* Login Button */}
                        <button
                            className="auth-submit"
                            type="submit"
                            disabled={loading}
                        >
                            <span>
                                {loading ? "Signing in..." : "Sign in"}
                            </span>

                            {!loading && <ArrowRight size={18} />}
                        </button>

                    </form>

                    <p className="auth-switch">
                        Don't have an account?{" "}
                        <Link to="/register">
                            Create one <span>→</span>
                        </Link>
                    </p>

                    <div className="auth-footer">
                        <span>
                            © {new Date().getFullYear()} EventSphere
                        </span>
                        <span>
                            Made for memorable experiences
                        </span>
                    </div>

                </section>
            </section>
        </main>
    );
}

export default Login;
