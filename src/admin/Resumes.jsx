import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { Search, RefreshCw, Eye, Download, FileText } from "lucide-react";
import "./Applications.css";

const BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";
const PER_PAGE = 10;
const DAY = 86400000;
const date = (d) => d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "-";
const match = (r, v) => {
  const now = new Date();
  const d = new Date(r.createdAt || 0);
  if (v === "Month") return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  if (v === "Week") return now - d <= 7 * DAY;
  if (v === "Updated") return now - new Date(r.updatedAt || 0) <= 30 * DAY;
  return true;
};

export default function Resumes() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [view, setView] = useState("All");
  const [industry, setIndustry] = useState("All");
  const [page, setPage] = useState(1);

  const load = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await fetch(`${BASE}/api/resume`, { headers: { Authorization: `Bearer ${localStorage.getItem("ragasAdminToken") || ""}` } });
      if (!res.ok) throw new Error();
      const json = await res.json();
      setRows(json.data || []);
    } catch {
      setError("Unable to load resumes.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  const set = (fn) => (value) => { fn(value); setPage(1); };
  const text = q.toLowerCase().trim();
  const base = rows.filter((r) => (industry === "All" || r.preferredIndustry === industry) && (!text || [r.name, r.email, r.phone, r.skills, r.originalFileName, r._id].some((v) => String(v || "").toLowerCase().includes(text))));
  const list = base.filter((r) => match(r, view)).sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const current = Math.min(page, pages);
  const industries = [...new Set(rows.map((r) => r.preferredIndustry).filter(Boolean))];

  const exportCsv = () => {
    const cell = (v) => `"${String(v ?? "").replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
    const lines = [["Name", "Email", "Phone", "Industry", "Skills", "Experience", "Location", "Uploaded"], ...list.map((r) => [r.name, r.email, r.phone, r.preferredIndustry, r.skills, r.experience, r.currentLocation, date(r.createdAt)])];
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob(["\ufeff" + lines.map((l) => l.map(cell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" }));
    link.download = "resumes.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <div className="ax">
      <header className="ax-hero">
        <div><h2>Resumes</h2><p>Search and review candidate resumes.</p></div>
        <div className="ax-actions">
          <button type="button" onClick={load} disabled={loading}><RefreshCw size={16} className={loading ? "ax-spin" : ""} /> Refresh</button>
          <button type="button" onClick={exportCsv} disabled={!list.length}><Download size={16} /> Export CSV</button>
        </div>
      </header>

      <div className="ax-stats">
        {[["Total", "All"], ["This Month", "Month"], ["Last 7 Days", "Week"], ["Updated in 30 Days", "Updated"]].map(([label, v], i) => (
          <button type="button" key={v} className="ax-stat" style={{ "--i": i, outline: view === v ? "2px solid #113069" : "none" }} onClick={() => set(setView)(v)}>
            <strong>{base.filter((r) => match(r, v)).length}</strong><span>{label}</span>
          </button>
        ))}
      </div>

      <div className="ax-bar">
        <label><Search size={17} /><input value={q} onChange={(e) => set(setQ)(e.target.value)} placeholder="Search name, email, phone, skill or resume ID" /></label>
        <select value={industry} onChange={(e) => set(setIndustry)(e.target.value)} aria-label="Industry">
          <option value="All">All industries</option>
          {industries.map((i) => <option key={i} value={i}>{i}</option>)}
        </select>
      </div>

      {error && <div className="ax-error" style={{ marginTop: 12 }}>{error}</div>}

      {loading ? [1, 2, 3, 4].map((i) => <div key={i} className="ax-skeleton" />) : !list.length ? <div className="ax-empty">No resumes found.</div> : (
        <table className="ax-table">
          <thead><tr>{["Candidate", "Contact", "Skills", "Experience", "Uploaded", ""].map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>
            {list.slice((current - 1) * PER_PAGE, current * PER_PAGE).map((r, i) => (
              <tr key={r._id} style={{ "--i": i }}>
                <td data-label="Candidate"><div className="ax-person"><i>{(r.name || "C")[0].toUpperCase()}</i><div><b>{r.name || "Candidate"}</b><small>{r.currentLocation || "-"}</small></div></div></td>
                <td data-label="Contact"><div>{r.email || "-"}<small>{r.phone || "-"}</small></div></td>
                <td data-label="Skills">{r.skills || "-"}</td>
                <td data-label="Experience">{r.experience || r.experience === 0 ? `${r.experience} Years` : "-"}</td>
                <td data-label="Uploaded">{date(r.createdAt)}</td>
                <td>
                  <div style={{ display: "inline-flex", gap: 6 }}>
                    {r.resumeFile && <a href={`${BASE}/api/resume/file/${encodeURIComponent(r.resumeFile)}`} target="_blank" rel="noreferrer"><FileText size={15} /> File</a>}
                    <NavLink to={`/admin/resumes/${r._id}`}><Eye size={15} /> View</NavLink>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {!loading && list.length > 0 && (
        <div className="ax-pages">
          <button type="button" disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</button>
          <span>Page {current} of {pages}</span>
          <button type="button" disabled={current === pages} onClick={() => setPage(current + 1)}>Next</button>
        </div>
      )}
    </div>
  );
}
