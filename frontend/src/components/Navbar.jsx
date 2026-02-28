import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const navLinks = (isLoggedIn) => [
  { to: "/", label: "Overview" },
  { to: "/facility-finder", label: "Live Map" },
  ...(isLoggedIn
    ? [
        { to: "/dashboard", label: "Dashboard" },
        { to: "/family-passport", label: "Family Passport" },
        { to: "/credit-system", label: "Credits" },
      ]
    : []),
];

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    setIsLoggedIn(!!localStorage.getItem("token"));
  }, [location]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("email");
    setIsLoggedIn(false);
    navigate("/login");
  };

  return (
    <header className="navbar-shell">
      <motion.div
        className="navbar-inner"
        initial={{ y: -32, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <div className="navbar-left">
          <motion.div
            className="navbar-logo-mark"
            animate={{ rotate: [0, 3, -3, 0] }}
            transition={{
              repeat: Infinity,
              repeatDelay: 6,
              duration: 2.6,
              ease: "easeInOut",
            }}
          >
            <div className="navbar-logo-inner">HB</div>
          </motion.div>

          <div className="navbar-title">
            <span className="navbar-brand">Health-Bridge</span>
            <span className="navbar-subtitle">
              Intelligent triage & facility routing
            </span>
          </div>
        </div>

        <nav className="navbar-links" aria-label="Primary">
          {navLinks(isLoggedIn).map((link) => {
            const isActive = location.pathname === link.to;
            return (
              <motion.div
                key={link.to}
                whileHover={{ y: -1 }}
                transition={{ duration: 0.15 }}
              >
                <Link
                  to={link.to}
                  className={
                    "navbar-link" + (isActive ? " navbar-link--active" : "")
                  }
                >
                  {link.label}
                </Link>
              </motion.div>
            );
          })}
        </nav>

        <div className="navbar-cta">
          {isLoggedIn ? (
            <button onClick={handleLogout} className="btn btn-ghost">
              Logout
            </button>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost">
                Login
              </Link>
              <Link to="/signup" className="btn btn-primary">
                Get started
              </Link>
            </>
          )}
        </div>
      </motion.div>
    </header>
  );
};

export default Navbar;