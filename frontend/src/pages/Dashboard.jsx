import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const Dashboard = () => {
  const email = localStorage.getItem("email") || "";
  const role = localStorage.getItem("role") || "user";

  return (
    <div className="dashboard-hub">
      <section className="page-header">
        <span className="page-kicker">Your health hub</span>
        <h1 className="page-title">
          Welcome back,{" "}
          <span className="hero-highlight">{email.split("@")[0] || role}</span>
        </h1>
        <p className="page-subtitle">
          Choose a section below to manage your family health records or track
          your health credits and rewards.
        </p>
      </section>

      <section className="hub-cards">
        <motion.div
          className="hub-card hub-card--passport"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          whileHover={{ y: -4, transition: { duration: 0.2 } }}
        >
          <div className="hub-card-glow" />
          <div className="hub-card-icon hub-card-icon--passport">📋</div>
          <h2 className="hub-card-title">Family Health Passport</h2>
          <p className="hub-card-desc">
            Add and view health details for yourself and family members. Keep
            records, allergies, conditions, and checkup dates in one place.
          </p>
          <Link to="/family-passport" className="btn btn-primary hub-card-btn">
            Open passport
          </Link>
        </motion.div>

        <motion.div
          className="hub-card hub-card--credits"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut", delay: 0.08 }}
          whileHover={{ y: -4, transition: { duration: 0.2 } }}
        >
          <div className="hub-card-glow hub-card-glow--green" />
          <div className="hub-card-icon hub-card-icon--credits">🪙</div>
          <h2 className="hub-card-title">Credit System</h2>
          <p className="hub-card-desc">
            Earn credits for healthy habits, regular checkups, and preventive
            care. Redeem them later for rewards and benefits.
          </p>
          <Link to="/credit-system" className="btn btn-primary hub-card-btn">
            View credits
          </Link>
        </motion.div>

        <motion.div
          className="hub-card hub-card--qrcode"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut", delay: 0.16 }}
          whileHover={{ y: -4, transition: { duration: 0.2 } }}
        >
          <div className="hub-card-glow hub-card-glow--blue" />
          <div className="hub-card-icon hub-card-icon--qrcode">📱</div>
          <h2 className="hub-card-title">HealthBridge QR</h2>
          <p className="hub-card-desc">
            Securely transfer patient records between devices using encrypted QR
            codes. No internet connection required.
          </p>
          <button
            type="button"
            className="btn btn-primary hub-card-btn"
            onClick={() => window.open("/QRcode.html", "_blank")}
          >
            Open QR Transfer
          </button>
        </motion.div>
      </section>
    </div>
  );
};

export default Dashboard;
