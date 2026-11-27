import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { API_BASE_URL } from "../lib/api";
import "./Auth.css";
import "./ForgotPassword.css";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const token = searchParams.get("token") ?? "";
  const email = searchParams.get("email") ?? "";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");
    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/reset-password`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          token,
          password,
          password_confirmation: passwordConfirmation,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        const validationMessage = Object.values(data.errors ?? {})
          .flat()
          .find((value): value is string => typeof value === "string");
        throw new Error(validationMessage || data.message || "We couldn't reset your password.");
      }

      setMessage(data.message || "Your password has been reset. You can now sign in.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card forgot-password-card" aria-labelledby="reset-password-title">
        <p className="auth-eyebrow">ACCOUNT RECOVERY</p>
        <h1 id="reset-password-title">Choose a new password</h1>
        {!token || !email ? (
          <p className="forgot-password-feedback forgot-password-error" role="alert">
            This reset link is missing information. Request a new one and try again.
          </p>
        ) : (
          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-field">
              <label htmlFor="new-password">New password</label>
              <input id="new-password" type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
            </div>
            <div className="auth-field">
              <label htmlFor="confirm-password">Confirm new password</label>
              <input id="confirm-password" type="password" autoComplete="new-password" value={passwordConfirmation} onChange={(event) => setPasswordConfirmation(event.target.value)} required />
            </div>
            <button className="auth-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Updating password..." : "Update password"}
            </button>
          </form>
        )}
        {message && <p className="forgot-password-feedback" role="status">{message}</p>}
        {error && <p className="forgot-password-feedback forgot-password-error" role="alert">{error}</p>}
        <p className="auth-switch-link forgot-password-back">
          <Link to="/login">Back to sign in</Link>
        </p>
      </section>
    </main>
  );
}
