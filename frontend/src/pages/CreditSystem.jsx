import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import API from "../api/api";

const EARN_OPTIONS = [
  { reason: "regular_checkup", label: "Regular checkup", credits: 15, icon: "🩺" },
  { reason: "healthy_lifestyle", label: "Healthy lifestyle", credits: 10, icon: "🥗" },
  { reason: "vaccination", label: "Vaccination", credits: 20, icon: "💉" },
  { reason: "annual_physical", label: "Annual physical", credits: 25, icon: "📋" },
  { reason: "preventive_screening", label: "Preventive screening", credits: 20, icon: "🔬" },
  { reason: "fitness_goal", label: "Fitness goal", credits: 10, icon: "🏃" },
  { reason: "mental_wellness", label: "Mental wellness", credits: 10, icon: "🧘" },
  { reason: "nutrition_tracking", label: "Nutrition tracking", credits: 5, icon: "🥑" },
];

const CreditSystem = () => {
  const [balance, setBalance] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [redeemMessage, setRedeemMessage] = useState("");
  const [error, setError] = useState("");

  const fetchBalance = async () => {
    try {
      const { data } = await API.get("/credits/balance");
      setBalance(data.total_credits);
    } catch (err) {
      setError(err?.response?.data?.detail || "Failed to load balance");
    }
  };

  const fetchTransactions = async () => {
    try {
      const { data } = await API.get("/credits/transactions");
      setTransactions(data);
    } catch (_) {
      setTransactions([]);
    }
  };

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      await Promise.all([fetchBalance(), fetchTransactions()]);
      setLoading(false);
    };
    load();
  }, []);

  const handleAddCredits = async (reason) => {
    setError("");
    try {
      await API.post("/credits/add", { reason });
      await fetchBalance();
      await fetchTransactions();
    } catch (err) {
      setError(err?.response?.data?.detail || "Failed to add credits");
    }
  };

  const handleRedeem = async (reason) => {
    setRedeemMessage("");
    setError("");
    try {
      const { data } = await API.post("/credits/redeem", { reason });
      setRedeemMessage(
        `Redeemed ${data.amount ?? ""} credits for ${reason.replace(/_/g, " ")}.`
      );
      await fetchBalance();
      await fetchTransactions();
    } catch (err) {
      setError(err?.response?.data?.detail || "Failed to redeem");
    }
  };

  const formatDate = (d) => {
    if (!d) return "—";
    return new Date(d).toLocaleString("en-IN", {
      dateStyle: "short",
      timeStyle: "short",
    });
  };

  return (
    <div className="credit-page">
      <section className="page-header credit-header">
        <Link to="/dashboard" className="back-link">
          ← Dashboard
        </Link>
        <span className="page-kicker">Health Credit System</span>
        <h1 className="page-title">
          Earn & use <span className="hero-highlight">health credits</span>
        </h1>
        <p className="page-subtitle">
          Maintain a healthy lifestyle and get regular checkups to earn credits.
          Redeem them for rewards later.
        </p>
      </section>

      {loading ? (
        <p className="credit-muted">Loading…</p>
      ) : (
        <>
          <motion.div
            className="credit-balance-card"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="credit-balance-label">Your balance</div>
            <div className="credit-balance-value">{balance ?? 0} credits</div>
          </motion.div>

          <section className="credit-earn-section">
            <h2 className="section-title">Earn credits</h2>
            <p className="credit-earn-desc">
              Tap an activity when you complete it to add credits to your
              balance.
            </p>
            <div className="credit-earn-grid">
              {EARN_OPTIONS.map((opt, i) => (
                <motion.button
                  key={opt.reason}
                  type="button"
                  className="credit-earn-btn"
                  onClick={() => handleAddCredits(opt.reason)}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 * i }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <span className="credit-earn-icon">{opt.icon}</span>
                  <span className="credit-earn-label">{opt.label}</span>
                  <span className="credit-earn-amount">+{opt.credits}</span>
                </motion.button>
              ))}
            </div>
            {error && <p className="auth-error">{error}</p>}
          </section>

          <section className="credit-transactions-section">
            <h2 className="section-title">Recent activity</h2>
            {transactions.length === 0 ? (
              <p className="credit-muted">No transactions yet. Earn credits above.</p>
            ) : (
              <ul className="credit-transaction-list">
                {transactions.map((tx) => (
                  <li key={tx.id} className="credit-transaction-item">
                    <span className={`credit-txn-amount credit-txn-amount--${tx.amount >= 0 ? "plus" : "minus"}`}>
                      {tx.amount >= 0 ? "+" : ""}{tx.amount}
                    </span>
                    <span className="credit-txn-reason">{tx.reason.replace(/_/g, " ")}</span>
                    <span className="credit-txn-date">{formatDate(tx.created_at)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <motion.section
            className="credit-redeem-section"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <h2 className="section-title">Redeem credits</h2>
            <p className="credit-redeem-desc">
              Use your credits for discounts, health products, or partner rewards.
            </p>
            <div className="credit-earn-grid credit-redeem-grid">
              {EARN_OPTIONS.map((opt, i) => (
                <motion.button
                  key={`redeem-${opt.reason}`}
                  type="button"
                  className="credit-earn-btn credit-redeem-option"
                  onClick={() => handleRedeem(opt.reason)}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.04 * i }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <span className="credit-earn-icon">{opt.icon}</span>
                  <span className="credit-earn-label">{opt.label}</span>
                  <span className="credit-redeem-amount">-{opt.credits}</span>
                </motion.button>
              ))}
            </div>
            {redeemMessage && (
              <p className="auth-success credit-redeem-msg">{redeemMessage}</p>
            )}
          </motion.section>
        </>
      )}
    </div>
  );
};

export default CreditSystem;
