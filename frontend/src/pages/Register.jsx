
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    UserRound, Mail, LockKeyhole, Eye, EyeOff,
    CalendarDays, ArrowRight, Sparkles, Building2, Phone
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

function Register() {
    const { register } = useAuth();
    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [accountType, setAccountType] = useState("PARTICIPANT");

    const [organisationName, setOrganisationName] = useState("");
    const [organisationContactNumber, setOrganisationContactNumber] = useState("");
    const [organisationType, setOrganisationType] = useState("College");

    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        const registrationData = {
            name,
            email,
            password,
            accountType
        };

        if (accountType === "ORGANISER") {
            registrationData.organisationName = organisationName;
            registrationData.organisationContactNumber = organisationContactNumber;
            registrationData.organisationType = organisationType;
        }

        try {
            await register(registrationData);

            navigate("/verify-email", {
                state: { email }
            });
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Registration failed. Please try again."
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
                            FIND YOUR NEXT EXPERIENCE
                        </div>

                        <h2>
                            Good things<br />
                            happen when<br />
                            <span>we gather.</span>
                        </h2>

                        <p>
                            Create your account and start exploring
                            events worth remembering.
                        </p>
                    </div>

                    <div className="showcase-bottom">
                        <div className="mini-stat">
                            <span className="stat-dot" />
                            <div>
                                <strong>Your next experience awaits</strong>
                                <small>Discover · Participate · Enjoy</small>
                            </div>
                        </div>

                        <span className="showcase-note">
                            EVENT MANAGEMENT, REIMAGINED
                        </span>
                    </div>

                    <div className="showcase-orbit orbit-one" />
                    <div className="showcase-orbit orbit-two" />
                </aside>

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
                        <span className="auth-kicker">GET STARTED</span>
                        <h1>Create your account</h1>
                        <p>Join EventSphere and discover what's happening.</p>
                    </div>

                    {error && (
                        <div className="auth-alert" role="alert">
                            {error}
                        </div>
                    )}

                    <form className="auth-form" onSubmit={handleSubmit}>
                        <div className="field-group">
                            <label htmlFor="register-name">Full name</label>
                            <div className="input-wrap">
                                <UserRound size={18} />
                                <input
                                    id="register-name"
                                    type="text"
                                    placeholder="Enter your full name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    autoComplete="name"
                                    required
                                />
                            </div>
                        </div>

                        <div className="field-group">
                            <label htmlFor="register-email">Email address</label>
                            <div className="input-wrap">
                                <Mail size={18} />
                                <input
                                    id="register-email"
                                    type="email"
                                    placeholder="you@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    autoComplete="email"
                                    required
                                />
                            </div>
                        </div>

                        <div className="field-group">
                            <label htmlFor="account-type">Account type</label>
                            <select
                                id="account-type"
                                className="auth-select"
                                value={accountType}
                                onChange={(e) => setAccountType(e.target.value)}
                            >
                                <option value="PARTICIPANT">Participant</option>
                                <option value="ORGANISER">Event Organiser</option>
                            </select>
                        </div>

                        {accountType === "ORGANISER" && (
                            <>
                                <div className="field-group">
                                    <label htmlFor="organisation-name">
                                        Organisation name
                                    </label>
                                    <div className="input-wrap">
                                        <Building2 size={18} />
                                        <input
                                            id="organisation-name"
                                            type="text"
                                            placeholder="College or organisation name"
                                            value={organisationName}
                                            onChange={(e) => setOrganisationName(e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="field-group">
                                    <label htmlFor="organisation-contact">
                                        Contact number
                                    </label>
                                    <div className="input-wrap">
                                        <Phone size={18} />
                                        <input
                                            id="organisation-contact"
                                            type="tel"
                                            placeholder="Organisation contact number"
                                            value={organisationContactNumber}
                                            onChange={(e) => setOrganisationContactNumber(e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="field-group">
                                    <label htmlFor="organisation-type">
                                        Organisation type
                                    </label>
                                    <select
                                        id="organisation-type"
                                        className="auth-select"
                                        value={organisationType}
                                        onChange={(e) => setOrganisationType(e.target.value)}
                                    >
                                        <option value="College">College</option>
                                        <option value="Company">Company</option>
                                        <option value="Community">Community</option>
                                        <option value="Individual">Individual</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                            </>
                        )}

                        <div className="field-group">
                            <label htmlFor="register-password">Password</label>
                            <div className="input-wrap">
                                <LockKeyhole size={18} />
                                <input
                                    id="register-password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Create a password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    minLength={8}
                                    autoComplete="new-password"
                                    required
                                />
                                <button
                                    className="password-toggle"
                                    type="button"
                                    onClick={() => setShowPassword(v => !v)}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword
                                        ? <EyeOff size={17} />
                                        : <Eye size={17} />
                                    }
                                </button>
                            </div>
                            <small className="field-hint">
                                Use at least 8 characters.
                            </small>
                        </div>

                        <button
                            className="auth-submit"
                            type="submit"
                            disabled={loading}
                        >
                            <span>
                                {loading ? "Creating account..." : "Create account"}
                            </span>
                            {!loading && <ArrowRight size={18} />}
                        </button>
                    </form>

                    <p className="auth-switch">
                        Already have an account?{" "}
                        <Link to="/login">Sign in <span>→</span></Link>
                    </p>

                    <div className="auth-footer">
                        <span>© {new Date().getFullYear()} EventSphere</span>
                        <span>Made for memorable experiences</span>
                    </div>
                </section>
            </section>
        </main>
    );
}

export default Register;
