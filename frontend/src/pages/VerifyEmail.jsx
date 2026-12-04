
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Mail, ArrowRight, CalendarDays } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function VerifyEmail() {
    const { verifyEmail, resendVerificationCode } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const [email, setEmail] = useState(location.state?.email || "");
    const [code, setCode] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);

    const handleVerify = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");
        setLoading(true);

        try {
            const result = await verifyEmail(email, code);
            setMessage(result.message || "Email verified successfully!");

            setTimeout(() => navigate("/login", {
                state: { email }
            }), 1200);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Verification failed. Please check your code."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        setError("");
        setMessage("");
        setResending(true);

        try {
            const result = await resendVerificationCode(email);
            setMessage(result.message || "A new verification code has been sent.");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to resend the verification code."
            );
        } finally {
            setResending(false);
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
                            <Mail size={14} />
                            ONE LAST STEP
                        </div>
                        <h2>
                            Verify your<br />
                            <span>email address.</span>
                        </h2>
                        <p>
                            A verified email helps keep your EventSphere
                            account secure.
                        </p>
                    </div>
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
                        <span className="auth-kicker">EMAIL VERIFICATION</span>
                        <h1>Verify your email</h1>
                        <p>Enter the 6-digit code sent to your email address.</p>
                    </div>

                    {error && (
                        <div className="auth-alert" role="alert">
                            {error}
                        </div>
                    )}

                    {message && (
                        <div className="auth-success" role="status">
                            {message}
                        </div>
                    )}

                    <form className="auth-form" onSubmit={handleVerify}>
                        <div className="field-group">
                            <label htmlFor="verify-email">Email address</label>
                            <div className="input-wrap">
                                <Mail size={18} />
                                <input
                                    id="verify-email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="field-group">
                            <label htmlFor="verification-code">
                                Verification code
                            </label>
                            <input
                                id="verification-code"
                                className="auth-otp-input"
                                type="text"
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                placeholder="Enter 6-digit code"
                                maxLength={6}
                                pattern="[0-9]{6}"
                                value={code}
                                onChange={(e) =>
                                    setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                                }
                                required
                            />
                            <small className="field-hint">
                                Your code expires after 10 minutes.
                            </small>
                        </div>

                        <button
                            className="auth-submit"
                            type="submit"
                            disabled={loading || code.length !== 6}
                        >
                            <span>
                                {loading ? "Verifying..." : "Verify email"}
                            </span>
                            {!loading && <ArrowRight size={18} />}
                        </button>
                    </form>

                    <button
                        type="button"
                        className="auth-resend-button"
                        onClick={handleResend}
                        disabled={resending || !email}
                    >
                        {resending ? "Sending..." : "Resend verification code"}
                    </button>

                    <p className="auth-switch">
                        Already verified? <Link to="/login">Sign in →</Link>
                    </p>
                </section>
            </section>
        </main>
    );
}

export default VerifyEmail;
