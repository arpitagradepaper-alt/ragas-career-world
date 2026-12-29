import { useEffect, useState } from "react";
import { NavLink, useParams } from "react-router-dom";
import { ArrowLeft, ExternalLink, Download, FileText } from "lucide-react";
import "./Applications.css";

const BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";
const date = (d) => d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" }) : "-";
const card = { background: "#fff", border: "1px solid #CFE5E6", borderRadius: 16, padding: 20, marginTop: 16 };
const grid = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12, marginTop: 14 };
const item = { background: "#EAF5F5", borderRadius: 12, padding: "12px 14px", overflowWrap: "anywhere" };
const link = { display: "inline-flex", alignItems: "center", gap: 8, padding: "10px 16px", borderRadius: 10, background: "#0E2755", color: "#fff", fontWeight: 600, textDecoration: "none" };

function Section({ title, rows }) {
  return (
    <section style={card}>
      <h3 style={{ margin: 0, color: "#0E2755" }}>{title}</h3>
      <div style={grid}>
        {rows.map(([label, value]) => (
          <div key={label} style={item}>
            <small style={{ display: "block", color: "#5B6B84", marginBottom: 4 }}>{label}</small>
            <b>{value || value === 0 ? value : "-"}</b>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function ResumeDetails() {
  const { id } = useParams();
  const [r, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${BASE}/api/resume/${id}`, { headers: { Authorization: `Bearer ${localStorage.getItem("ragasAdminToken") || ""}` } });
        const json = await res.json();
        if (!res.ok || !json.success) throw new Error(json.message || "Unable to load resume.");
        setResume(json.data);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const file = r?.resumeFile ? `${BASE}/api/resume/file/${encodeURIComponent(r.resumeFile)}` : null;

  return (
    <div className="ax">
      <header className="ax-hero">
        <div><h2>{r?.name || "Resume Details"}</h2><p>{r?.email || "Candidate information and resume file."}</p></div>
        <div className="ax-actions">
          <NavLink to="/admin/resumes" style={{ ...link, background: "#EAF5F5", color: "#0E2755" }}><ArrowLeft size={16} /> Back to Resumes</NavLink>
        </div>
      </header>

      {loading ? [1, 2, 3].map((i) => <div key={i} className="ax-skeleton" />) : !r ? <div className="ax-error" style={{ marginTop: 12 }}>{error || "Resume not found."}</div> : (
        <>
          <Section title="Personal Information" rows={[["Full Name", r.name], ["Email", r.email], ["Phone", r.phone], ["Current Location", r.currentLocation]]} />
          <Section title="Professional Information" rows={[["Preferred Industry", r.preferredIndustry], ["Preferred Country", r.preferredCountry], ["Experience", r.experience || r.experience === 0 ? `${r.experience} Years` : ""], ["Skills", r.skills]]} />
          <section style={{ ...card, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
              <FileText size={28} color="#08797F" />
              <div style={{ overflowWrap: "anywhere" }}><b>{r.originalFileName || r.resumeFile || "No file uploaded"}</b><small style={{ display: "block", color: "#5B6B84" }}>Uploaded on {date(r.createdAt)}</small></div>
            </div>
            {file && (
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <a href={file} target="_blank" rel="noreferrer" style={link}><ExternalLink size={16} /> Open Resume</a>
                <a href={file} download style={{ ...link, background: "#08797F" }}><Download size={16} /> Download</a>
              </div>
            )}
          </section>
          <Section title="Record" rows={[["Resume ID", r._id], ["Uploaded", date(r.createdAt)], ["Last Updated", date(r.updatedAt)]]} />
        </>
      )}
    </div>
  );
}
