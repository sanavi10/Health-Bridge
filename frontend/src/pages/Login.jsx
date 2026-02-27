import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import API from "../api/api";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsLoading(true);

    try {
      const formData = new URLSearchParams();
      formData.append("username", email);
      formData.append("password", password);

      const response = await API.post("/auth/login", formData, {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      });

      localStorage.setItem("token", response.data.access_token);
      localStorage.setItem("role", response.data.role);
      localStorage.setItem("email", response.data.email);
      setSuccess("Welcome back. Routing you to your dashboard…");
      setTimeout(() => {
        navigate("/dashboard");
      }, 700);
    } catch (err) {
      const backendDetail =
        err?.response?.data?.detail ||
        err?.message ||
        "We couldn’t log you in. Check your email and password.";
      setError(String(backendDetail));
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <section className="page-header">
        <span className="page-kicker">Secure access</span>
        <h1 className="page-title">Log into Health-Bridge</h1>
        <p className="page-subtitle">
          Continue coordinating care, tracking facilities, and triaging patients
          from a single command center.
        </p>
      </section>

      <section className="auth-layout">
        <div>
          <div className="auth-tag">
            <span className="auth-dot" />
            SSO & token-based login
          </div>
          <p className="auth-side-copy">
            Use your credentials to unlock live maps, role-based dashboards,
            and patient routing data. Tokens are stored securely in your
            browser.
          </p>
        </div>

        <motion.div
          className="auth-card"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
        >
          <div className="auth-title-row">
            <div>
              <h2 className="auth-title">Login</h2>
              <p className="auth-subtitle">
                Enter your registered email and password to access your
                workspace.
              </p>
            </div>
            <div className="auth-switch">
              New here?{" "}
              <Link to="/signup">
                Create account
              </Link>
            </div>
          </div>

          <form onSubmit={handleLogin}>
            <div className="field-grid">
              <label className="field-label" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                className="field-input"
                placeholder="you@clinic.org"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <label className="field-label" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                className="field-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="auth-footer">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isLoading}
              >
                {isLoading ? "Verifying…" : "Log in"}
              </button>
              <p className="auth-hint">
                Tip: use the same account you registered with on this server.
              </p>
            </div>

            {error && <p className="auth-error">{error}</p>}
            {success && <p className="auth-success">{success}</p>}
          </form>
        </motion.div>
      </section>
    </div>
  );
};

export default Login;