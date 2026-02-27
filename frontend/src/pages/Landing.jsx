import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const Landing = () => {
  return (
    <div>
      <section className="page-header">
        <span className="page-kicker">Care orchestration engine</span>
        <h1 className="page-title">
          Bridge patients to{" "}
          <span className="hero-highlight">the right care</span>{" "}
          in real‑time.
        </h1>
        <p className="page-subtitle">
          Health-Bridge coordinates patients, doctors, and community health
          workers through intelligent triage, live facility maps, and
          role-aware workflows.
        </p>
      </section>

      <section className="hero-grid">
        <motion.div
          className="hero-card"
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          <div className="hero-pulse" />

          <div className="hero-orbit-chip">
            <span className="hero-orbit-dot" />
            Live facility signal
          </div>

          <h2 className="hero-title">
            One workspace for{" "}
            <span className="hero-highlight">every health worker.</span>
          </h2>

          <p className="hero-body">
            From first symptom to referral, Health-Bridge gives your team a
            shared, map-driven command center. Track demand, route patients to
            open beds, and coordinate community visits in minutes.
          </p>

          <div className="hero-cta-row">
            <Link to="/signup" className="btn btn-primary">
              Launch workspace
            </Link>
            <Link to="/facility-finder" className="btn btn-outline">
              View live care map
            </Link>
          </div>

          <div className="hero-meta-row">
            <div className="hero-metric">
              <span className="hero-metric-label">triaged safely</span>
              <span className="hero-metric-value">+32% more patients</span>
            </div>
            <div className="hero-metric">
              <span className="hero-metric-label">avg. routing time</span>
              <span className="hero-metric-value">↓ 41% faster</span>
            </div>
            <div className="hero-metric">
              <span className="hero-metric-label">downtime visibility</span>
              <span className="hero-metric-value">Real-time map view</span>
            </div>
          </div>
        </motion.div>

        <motion.aside
          className="hero-right-panel"
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut", delay: 0.08 }}
        >
          <h3 className="hero-right-title">Live care routing snapshot</h3>
          <p className="hero-right-caption">
            Watch patients move from rural triage to the nearest equipped
            facility, mapped in real-time.
          </p>

          <div className="hero-timeline">
            <div className="hero-timeline-item">
              <div className="hero-timeline-icon">PT</div>
              <p className="hero-timeline-copy">
                Patient reports symptoms in the field — a community health
                worker logs the case on mobile.
              </p>
            </div>
            <div className="hero-timeline-item">
              <div className="hero-timeline-icon">AI</div>
              <p className="hero-timeline-copy">
                Triage engine scores severity and suggests the closest facility
                with beds, oxygen, and staff.
              </p>
            </div>
            <div className="hero-timeline-item">
              <div className="hero-timeline-icon">MAP</div>
              <p className="hero-timeline-copy">
                You see the route on the live map, monitor ETA, and update the
                receiving team instantly.
              </p>
            </div>
          </div>
        </motion.aside>
      </section>
    </div>
  );
};

export default Landing;