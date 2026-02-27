function Dashboard() {
  const role = localStorage.getItem("role") || "user";

  return (
    <div>
      <section className="page-header">
        <span className="page-kicker">Command center</span>
        <h1 className="page-title">Care routing dashboard</h1>
        <p className="page-subtitle">
          This is your hub for monitoring patients, tracking facility load, and
          switching between map and role-based tools.
        </p>
      </section>

      <section className="hero-grid">
        <div className="hero-card">
          <h2 className="hero-title">
            Welcome,{" "}
            <span className="hero-highlight">
              {role ? role.toUpperCase() : "USER"}
            </span>
          </h2>
          <p className="hero-body">
            As a {role || "user"}, you&apos;ll see tools tailored to your role
            across Health-Bridge — from triage queues to facility insights and
            visit logs.
          </p>

          <div className="hero-meta-row">
            <div className="hero-metric">
              <span className="hero-metric-label">live panels</span>
              <span className="hero-metric-value">Coming soon</span>
            </div>
            <div className="hero-metric">
              <span className="hero-metric-label">map view</span>
              <span className="hero-metric-value">Use Live Map tab</span>
            </div>
          </div>
        </div>

        <div className="hero-right-panel">
          <h3 className="hero-right-title">What you can do next</h3>
          <p className="hero-right-caption">
            We’ll plug more backend-powered widgets here, but for now you can
            explore the live map and auth flows.
          </p>

          <ul className="hero-timeline">
            <li className="hero-timeline-item">
              <div className="hero-timeline-icon">MAP</div>
              <p className="hero-timeline-copy">
                Open the Live Map from the navbar to see facilities rendered on
                top of OpenStreetMap tiles.
              </p>
            </li>
            <li className="hero-timeline-item">
              <div className="hero-timeline-icon">AUTH</div>
              <p className="hero-timeline-copy">
                Try logging out by clearing storage, then sign up or log in
                again to test the flows.
              </p>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;