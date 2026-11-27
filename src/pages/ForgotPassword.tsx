import { API_BASE_URL } from "../lib/api";
import { useState, type FormEvent } from "react";
import "./Auth.css";
import "./ForgotPassword.css";
import { Link } from "react-router-dom";

export default function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setMessage("");
    setError("");
    setIsSubmitting(true);
        try {

            const response = await fetch(`${API_BASE_URL}/api/forgot-password`, {
                method: "POST",
                headers: {
                    Accept: "application/json",
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ email }),
            });
            const data = await response.json();

            if (!response.ok) {
                const validationMessage = data.errors?.email?.[0];
                throw new Error(validationMessage||data.message||"We couldn't send a reset link. Please try again");
            }
            setMessage(data.message || "If an account exists for that email, a reset link has been sent.");
        }catch(requestError) {
            setError(requestError instanceof Error ? requestError.message: "Something went wrong. Please try again.");
        }finally {
            setIsSubmitting(false);
        }
};

return (
    <main className="auth-page">
         <section className="auth-card forgot-password-card" aria-labelledby="forgot-password-title">
            <p className="auth-eyebrow">ACCOUNT RECOVERY</p>
            <h1 id="forgot-password-title">Reset your password</h1>
            <p className="auth-description">
                Enter the email address connected to your journal and we'll send you a link to get back in.
            </p>
            <form className="auth-form" onSubmit={handleSubmit}>
                <div className="auth-field">
                    <label htmlFor="forgot-password-email">Email address</label>
                    <input type="email" id="forgot-password-email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e)=>setEmail(e.target.value)} required />
                </div>
                <button className="auth-submit" type="submit" disabled={isSubmitting}>{isSubmitting?"Sending link...": "Send reset link"}</button>
            </form>

        {message && <p className="forgot-password-feedback" role="status">{message}</p>}
        {error && <p className="forgot-password-feedback forgot-password-error" role="alert">{error}</p>}

        <p className="auth-switch-link forgot-password-back">
          Remembered your password? <Link to="/login">Back to sign in</Link>
        </p>
         </section>
    </main>
)
}


