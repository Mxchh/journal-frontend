import { API_BASE_URL } from "../lib/api";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Auth.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      const response = await fetch(`${API_BASE_URL}/api/login`, {
        method: "POST",
        headers: {
          "Content-type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });
      const data = await response.json();
      console.log(data);

      if (response.ok) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("userId", String(data.user.id));
        localStorage.setItem("username", data.user.username);
        localStorage.setItem("userId", String(data.user.id));
        localStorage.setItem("role", data.user.role);
        const token = localStorage.getItem("token");
        console.log("Token:", token);
        alert("Login successfully!");
        navigate(data.user.role === "admin" ? "/admin-dashboard" : "/home");
      } else {
        alert(data.message || "Login failed");
      }
    } catch (error) {
      console.error("Something went wrong:", error);
    }
  };
  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="login-title">
        <p className="auth-eyebrow">WELCOME BACK</p>
        <h1 id="login-title">Sign in to your journal</h1>
        <p className="auth-description">A little space for everything on your mind.</p>

        <form className="auth-form" onSubmit={handleLogin}>
          <div className="auth-field">
            <label htmlFor="login-email">Email address</label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="auth-field">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button className="auth-submit" type="submit">Sign in</button>
        </form>

        <p className="auth-switch-link">
          New to Journal? <Link to="/register">Create an account</Link>
        </p>
        <p className="auth-switch-link">
          Forgot your password? <Link to="/forgot-password">Reset it</Link>
        </p>
      </section>
    </main>
  );
}


