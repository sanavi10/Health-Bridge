import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import API from "../api/api";

const RELATIONS = ["Self", "Spouse", "Child", "Parent", "Sibling", "Other"];

const FamilyHealthPassport = () => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState({
    full_name: "",
    relation: "Self",
    date_of_birth: "",
    blood_type: "",
    allergies: "",
    medical_conditions: "",
    last_checkup_date: "",
    notes: "",
  });

  const fetchMembers = async () => {
    try {
      const { data } = await API.get("/family/members");
      setMembers(data);
    } catch (err) {
      setError(err?.response?.data?.detail || "Failed to load family members");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      await API.post("/family/members", {
        full_name: form.full_name.trim(),
        relation: form.relation,
        date_of_birth: form.date_of_birth || null,
        blood_type: form.blood_type.trim() || null,
        allergies: form.allergies.trim() || null,
        medical_conditions: form.medical_conditions.trim() || null,
        last_checkup_date: form.last_checkup_date || null,
        notes: form.notes.trim() || null,
      });
      setSuccess("Family member added successfully.");
      setForm({
        full_name: "",
        relation: "Self",
        date_of_birth: "",
        blood_type: "",
        allergies: "",
        medical_conditions: "",
        last_checkup_date: "",
        notes: "",
      });
      fetchMembers();
    } catch (err) {
      setError(err?.response?.data?.detail || "Failed to add member");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Remove this family member from the passport?")) return;
    try {
      await API.delete(`/family/members/${id}`);
      setMembers((prev) => prev.filter((m) => m.id !== id));
      setSuccess("Member removed.");
    } catch (err) {
      setError(err?.response?.data?.detail || "Failed to delete");
    }
  };

  const formatDate = (d) => {
    if (!d) return "—";
    return new Date(d).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="passport-page">
      <section className="page-header passport-header">
        <Link to="/dashboard" className="back-link">
          ← Dashboard
        </Link>
        <span className="page-kicker">Family Health Passport</span>
        <h1 className="page-title">
          Manage your <span className="hero-highlight">family health</span> records
        </h1>
        <p className="page-subtitle">
          Add yourself or family members and view all details in one place.
        </p>
      </section>

      <div className="passport-layout">
        <motion.section
          className="passport-form-section"
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
        >
          <h2 className="section-title">Add patient or family member</h2>
          <form onSubmit={handleSubmit} className="passport-form">
            <div className="field-grid">
              <label className="field-label" htmlFor="full_name">
                Full name *
              </label>
              <input
                id="full_name"
                name="full_name"
                type="text"
                className="field-input"
                placeholder="e.g. Priya Sharma"
                value={form.full_name}
                onChange={handleChange}
                required
              />
              <label className="field-label" htmlFor="relation">
                Relation
              </label>
              <select
                id="relation"
                name="relation"
                className="field-input"
                value={form.relation}
                onChange={handleChange}
              >
                {RELATIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
              <label className="field-label" htmlFor="date_of_birth">
                Date of birth
              </label>
              <input
                id="date_of_birth"
                name="date_of_birth"
                type="date"
                className="field-input"
                value={form.date_of_birth}
                onChange={handleChange}
              />
              <label className="field-label" htmlFor="blood_type">
                Blood type
              </label>
              <input
                id="blood_type"
                name="blood_type"
                type="text"
                className="field-input"
                placeholder="e.g. O+"
                value={form.blood_type}
                onChange={handleChange}
              />
              <label className="field-label" htmlFor="allergies">
                Allergies
              </label>
              <textarea
                id="allergies"
                name="allergies"
                className="field-input field-textarea"
                placeholder="List any allergies"
                value={form.allergies}
                onChange={handleChange}
                rows={2}
              />
              <label className="field-label" htmlFor="medical_conditions">
                Medical conditions
              </label>
              <textarea
                id="medical_conditions"
                name="medical_conditions"
                className="field-input field-textarea"
                placeholder="Known conditions"
                value={form.medical_conditions}
                onChange={handleChange}
                rows={2}
              />
              <label className="field-label" htmlFor="last_checkup_date">
                Last checkup date
              </label>
              <input
                id="last_checkup_date"
                name="last_checkup_date"
                type="date"
                className="field-input"
                value={form.last_checkup_date}
                onChange={handleChange}
              />
              <label className="field-label" htmlFor="notes">
                Notes
              </label>
              <textarea
                id="notes"
                name="notes"
                className="field-input field-textarea"
                placeholder="Additional notes"
                value={form.notes}
                onChange={handleChange}
                rows={2}
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Add to passport
            </button>
            {error && <p className="auth-error">{error}</p>}
            {success && <p className="auth-success">{success}</p>}
          </form>
        </motion.section>

        <section className="passport-cards-section">
          <h2 className="section-title">Family members</h2>
          {loading ? (
            <p className="passport-muted">Loading…</p>
          ) : members.length === 0 ? (
            <p className="passport-muted">
              No family members yet. Add one using the form.
            </p>
          ) : (
            <div className="family-cards">
              <AnimatePresence mode="popLayout">
                {members.map((member, i) => (
                  <motion.div
                    key={member.id}
                    className="family-card"
                    layout
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.3, delay: i * 0.05 }}
                  >
                    <div className="family-card-header">
                      <span className="family-card-relation">{member.relation}</span>
                      <button
                        type="button"
                        className="family-card-delete"
                        onClick={() => handleDelete(member.id)}
                        aria-label="Remove"
                      >
                        ×
                      </button>
                    </div>
                    <h3 className="family-card-name">{member.full_name}</h3>
                    <dl className="family-card-details">
                      <div>
                        <dt>Blood type</dt>
                        <dd>{member.blood_type || "—"}</dd>
                      </div>
                      <div>
                        <dt>DOB</dt>
                        <dd>{formatDate(member.date_of_birth)}</dd>
                      </div>
                      <div>
                        <dt>Last checkup</dt>
                        <dd>{formatDate(member.last_checkup_date)}</dd>
                      </div>
                      {member.allergies && (
                        <div className="family-card-full">
                          <dt>Allergies</dt>
                          <dd>{member.allergies}</dd>
                        </div>
                      )}
                      {member.medical_conditions && (
                        <div className="family-card-full">
                          <dt>Conditions</dt>
                          <dd>{member.medical_conditions}</dd>
                        </div>
                      )}
                      {member.notes && (
                        <div className="family-card-full">
                          <dt>Notes</dt>
                          <dd>{member.notes}</dd>
                        </div>
                      )}
                    </dl>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default FamilyHealthPassport;
