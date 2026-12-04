
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    Mail,
    LockKeyhole,
    CalendarDays,
    ArrowRight,
    ArrowLeft,
    ShieldCheck,
    KeyRound
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

function ForgotPassword() {
    const {
        requestPasswordReset,
        verifyPasswordResetCode,
        resetPassword
    } = useAuth();

    const navigate = useNavigate();

    const [step, setStep] = useState(1);
    const [email, setEmail] = useState("");
    const [code, setCode] = useState("");
    const [resetToken, setResetToken] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleRequestCode = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");
        setLoading(true);

        try {
            await requestPasswordReset(email.trim());

            setStep(2);
            setMessage(
                "If an account exists with this email, a reset code has been sent."
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to send the reset code. Please try again later."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyCode = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");
        setLoading(true);

        try {
            const result = await verifyPasswordResetCode(
                email.trim(),
                code.trim()
            );

            if (!result.resetToken) {
                throw new Error("Reset token was not returned by the server.");
            }

            setResetToken(result.resetToken);
            setStep(3);
            setMessage("Email verified. You can now create a new password.");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Invalid or expired verification code."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");

        if (newPassword.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (newPassword.length > 72) {
            setError("Password cannot exceed 72 characters.");
            return;
        }

        if (newPassword !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            await resetPassword(resetToken, newPassword);

            setResetToken("");
            setNewPassword("");
            setConfirmPassword("");

            navigate("/login", {
                replace: true,
                state: {
                    message: "Password changed successfully. Please log in."
                }
            });
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to reset your password. Please try again."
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
                            <ShieldCheck size={14} />
                            ACCOUNT SECURITY
                        </div>

                        <h2>
                            Your account,
                            <br />
                            <span>your control.</span>
                        </h2>

                        <p>
                            Recover your account securely and get back to
                            discovering memorable experiences.
                        </p>
                    </div>

                    <div className="showcase-bottom">
                        <div className="mini-stat">
                            <span className="stat-dot" />
                            <div>
                                <strong>Secure password recovery</strong>
                                <small>Verify · Reset · Continue</small>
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
                        <span className="auth-kicker">
                            {step === 1 && "ACCOUNT RECOVERY"}
                            {step === 2 && "EMAIL VERIFICATION"}
                            {step === 3 && "CREATE NEW PASSWORD"}
                        </span>

                        <h1>
                            {step === 1 && "Forgot password?"}
                            {step === 2 && "Verify your email"}
                            {step === 3 && "Reset your password"}
                        </h1>

                        <p>
                            {step === 1 &&
                                "Enter your registered email to receive a reset code."}
                            {step === 2 &&
                                `Enter the six-digit code sent to ${email}.`}
                            {step === 3 &&
                                "Choose a strong password for your account."}
                        </p>
                    </div>

                    {error && (
                        <div className="auth-alert" role="alert">
                            {error}
                        </div>
                    )}

                    {message && (
                        <div className="auth-alert" role="status">
                            {message}
                        </div>
                    )}

                    {step === 1 && (
                        <form
                            className="auth-form"
                            onSubmit={handleRequestCode}
                        >
                            <div className="field-group">
                                <label htmlFor="reset-email">
                                    Email address
                                </label>

                                <div className="input-wrap">
                                    <Mail size={18} />
                                    <input
                                        id="reset-email"
                                        type="email"
                                        placeholder="you@example.com"
                                        value={email}
                                        onChange={(e) =>
                                            setEmail(e.target.value)
                                        }
                                        autoComplete="email"
                                        required
                                    />
                                </div>
                            </div>

                            <button
                                className="auth-submit"
                                type="submit"
                                disabled={loading}
                            >
                                <span>
                                    {loading ? "Sending code..." : "Send reset code"}
                                </span>
                                {!loading && <ArrowRight size={18} />}
                            </button>
                        </form>
                    )}

                    {step === 2 && (
                        <form
                            className="auth-form"
                            onSubmit={handleVerifyCode}
                        >
                            <div className="field-group">
                                <label htmlFor="reset-code">
                                    Six-digit verification code
                                </label>

                                <div className="input-wrap">
                                    <KeyRound size={18} />
                                    <input
                                        id="reset-code"
                                        type="text"
                                        inputMode="numeric"
                                        placeholder="Enter 6-digit code"
                                        value={code}
                                        onChange={(e) =>
                                            setCode(
                                                e.target.value
                                                    .replace(/\D/g, "")
                                                    .slice(0, 6)
                                            )
                                        }
                                        maxLength={6}
                                        autoComplete="one-time-code"
                                        required
                                    />
                                </div>
                            </div>

                            <button
                                className="auth-submit"
                                type="submit"
                                disabled={loading || code.length !== 6}
                            >
                                <span>
                                    {loading ? "Verifying..." : "Verify code"}
                                </span>
                                {!loading && <ArrowRight size={18} />}
                            </button>

                            <button
                                className="auth-back-button"
                                type="button"
                                onClick={() => {
                                    setStep(1);
                                    setCode("");
                                    setError("");
                                    setMessage("");
                                }}
                            >
                                <ArrowLeft size={16} />
                                Change email address
                            </button>
                        </form>
                    )}

                    {step === 3 && (
                        <form
                            className="auth-form"
                            onSubmit={handleResetPassword}
                        >
                            <div className="field-group">
                                <label htmlFor="new-password">
                                    New password
                                </label>

                                <div className="input-wrap">
                                    <LockKeyhole size={18} />
                                    <input
                                        id="new-password"
                                        type="password"
                                        placeholder="Enter new password"
                                        value={newPassword}
                                        onChange={(e) =>
                                            setNewPassword(e.target.value)
                                        }
                                        autoComplete="new-password"
                                        minLength={8}
                                        maxLength={72}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="field-group">
                                <label htmlFor="confirm-password">
                                    Confirm new password
                                </label>

                                <div className="input-wrap">
                                    <LockKeyhole size={18} />
                                    <input
                                        id="confirm-password"
                                        type="password"
                                        placeholder="Confirm new password"
                                        value={confirmPassword}
                                        onChange={(e) =>
                                            setConfirmPassword(e.target.value)
                                        }
                                        autoComplete="new-password"
                                        minLength={8}
                                        maxLength={72}
                                        required
                                    />
                                </div>
                            </div>

                            <button
                                className="auth-submit"
                                type="submit"
                                disabled={loading}
                            >
                                <span>
                                    {loading ? "Resetting password..." : "Reset password"}
                                </span>
                                {!loading && <ArrowRight size={18} />}
                            </button>
                        </form>
                    )}

                    <p className="auth-switch">
                        <Link to="/login">
                            <ArrowLeft size={15} /> Back to login
                        </Link>
                    </p>

                    <div className="auth-footer">
                        <span>
                            © {new Date().getFullYear()} EventSphere
                        </span>
                        <span>Made for memorable experiences</span>
                    </div>
                </section>
            </section>
        </main>
    );
}

export default ForgotPassword;
