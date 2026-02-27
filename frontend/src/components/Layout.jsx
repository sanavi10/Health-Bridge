import Navbar from "./Navbar";

const Layout = ({ children }) => {
  return (
    <div className="app-shell">
      <div className="app-bg" />
      <Navbar />
      <main className="app-main">
        {children}
      </main>
    </div>
  );
};

export default Layout;