import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import API from "../api/api";

const ROLES = [
  { value: "patient", label: "Patient" },
  { value: "doctor", label: "Doctor" },
  { value: "chw", label: "Community Health Worker" },
  { value: "admin", label: "Admin" },
];

function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("patient");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsLoading(true);

    try {
      const response = await API.post("/auth/register", {
        email,
        password,
        role,
      });

      if (response?.status >= 200 && response?.status < 300) {
        setSuccess("Account created. You can log in now.");
        setTimeout(() => {
          navigate("/login");
        }, 700);
      } else {
        setError("Signup failed. This email may already be registered.");
      }
    } catch (err) {
      console.error(err);
      const backendDetail =
        err?.response?.data?.detail ||
        err?.message ||
        "Something went wrong while creating your account.";
      setError(String(backendDetail));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <section className="page-header">
        <span className="page-kicker">Create workspace</span>
        <h1 className="page-title">Sign up for Health-Bridge</h1>
        <p className="page-subtitle">
          Spin up a secure workspace for your team. You can invite doctors,
          field workers, and admins later.
        </p>
      </section>

      <section className="auth-layout">
        <div>
          <div className="auth-tag">
            <span className="auth-dot" />
            Designed for distributed health teams
          </div>
          <p className="auth-side-copy">
            Use any email that your backend accepts. We’ll route you straight
            into login after this step.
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
              <h2 className="auth-title">Create your account</h2>
              <p className="auth-subtitle">
                A lightweight account that unlocks the live map and dashboards.
              </p>
            </div>
            <div className="auth-switch">
              Already have one?{" "}
              <Link to="/login">
                Log in
              </Link>
            </div>
          </div>

          <form onSubmit={handleSignup}>
            <div className="field-grid">
              <label className="field-label" htmlFor="signup-email">
                Email
              </label>
              <input
                id="signup-email"
                type="email"
                autoComplete="email"
                className="field-input"
                placeholder="you@hospital.org"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <label className="field-label" htmlFor="signup-password">
                Password
              </label>
              <input
                id="signup-password"
                type="password"
                autoComplete="new-password"
                className="field-input"
                placeholder="Create a strong password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <label className="field-label" htmlFor="signup-role">
                Role
              </label>
              <select
                id="signup-role"
                className="field-input"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                {ROLES.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="auth-footer">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isLoading}
              >
                {isLoading ? "Creating…" : "Create account"}
              </button>
              <p className="auth-hint">
                Your credentials stay on this backend. No external services.
              </p>
            </div>

            {error && <p className="auth-error">{error}</p>}
            {success && <p className="auth-success">{success}</p>}
          </form>
        </motion.div>
      </section>
    </div>
  );
}

export default Signup;