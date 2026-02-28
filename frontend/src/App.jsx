import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import FamilyHealthPassport from "./pages/FamilyHealthPassport";
import CreditSystem from "./pages/CreditSystem";
import FacilityFinder from "./pages/FacilityFinder";

const ChatPage = () => {
  return (
    <div style={{ padding: "40px" }}>
      <h1>AI Chatbot</h1>
      <p>This is your AI assistant.</p>
    </div>
  );
};

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/chat" element={<ChatPage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/family-passport"
          element={
            <ProtectedRoute>
              <FamilyHealthPassport />
            </ProtectedRoute>
          }
        />
        <Route
          path="/credit-system"
          element={
            <ProtectedRoute>
              <CreditSystem />
            </ProtectedRoute>
          }
        />
        <Route path="/facility-finder" element={<FacilityFinder />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

export default App;