import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { Search, RefreshCw, Eye, Download } from "lucide-react";
import "./Applications.css";

const API = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/applications`;
const STATUSES = ["Applied", "Under Review", "Shortlisted", "Interview", "Selected", "Rejected"];
const PER_PAGE = 10;
const company = (a) => a.companyName || a.company || a.employerName || a.jobCompanyName || a.job?.companyName || a.job?.company || a.job?.employerName || "RAGAS CAREER WORLD";
const statusOf = (a) => a.status || "Applied";
const date = (d) => d && !isNaN(new Date(d)) ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "-";
const monthOf = (d) => d ? new Date(d).toLocaleString("en", { month: "long", year: "numeric" }) : "";

export default function Applications() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("All");
  const [month, setMonth] = useState("All");
  const [sort, setSort] = useState("new");
  const [page, setPage] = useState(1);

  const load = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await fetch(API, { headers: { Authorization: `Bearer ${localStorage.getItem("ragasAdminToken") || ""}` } });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) throw new Error(json?.message || "Unable to fetch applications.");
      setRows(json.data || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  const months = [...new Set([...rows].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)).map((a) => monthOf(a.createdAt)).filter(Boolean))];
  const text = q.toLowerCase().trim();
  const base = rows.filter((a) => (month === "All" || monthOf(a.createdAt) === month) && (!text || [a.fullName, a.email, a.phone, a.jobTitle, a.jobId, company(a)].some((v) => String(v || "").toLowerCase().includes(text))));
  const count = (s) => s === "All" ? base.length : base.filter((a) => statusOf(a) === s).length;
  const list = base.filter((a) => status === "All" || statusOf(a) === status).sort((a, b) => (sort === "new" ? -1 : 1) * (new Date(a.createdAt || 0) - new Date(b.createdAt || 0)));
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const current = Math.min(page, pages);
  const set = (fn) => (value) => { fn(value); setPage(1); };

  const exportCsv = () => {
    const cell = (v) => `"${String(v ?? "").replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
    const lines = [["Name", "Email", "Phone", "Job", "Job ID", "Company", "Location", "Experience", "Applied On", "Status"], ...list.map((a) => [a.fullName, a.email, a.phone, a.jobTitle, a.jobId, company(a), a.currentLocation, a.totalExperience, date(a.createdAt), statusOf(a)])];
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob(["\ufeff" + lines.map((l) => l.map(cell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" }));
    link.download = "applications.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <div className="ax">
      <header className="ax-hero">
        <div><h2>Applications</h2><p>Review and manage every job application.</p></div>
        <div className="ax-actions">
          <button type="button" onClick={load} disabled={loading}><RefreshCw size={16} className={loading ? "ax-spin" : ""} /> Refresh</button>
          <button type="button" onClick={exportCsv} disabled={!list.length}><Download size={16} /> Export CSV</button>
        </div>
      </header>

      <div className="ax-stats">
        {[["Total", "All"], ["New", "Applied"], ["Shortlisted", "Shortlisted"], ["Selected", "Selected"]].map(([label, s], i) => (
          <button type="button" key={s} className="ax-stat" style={{ "--i": i }} onClick={() => set(setStatus)(s)}>
            <strong>{count(s)}</strong><span>{label}</span>
          </button>
        ))}
      </div>

      <div className="ax-bar">
        <label><Search size={17} /><input value={q} onChange={(e) => set(setQ)(e.target.value)} placeholder="Search name, email, phone, job or company" /></label>
        <select value={month} onChange={(e) => set(setMonth)(e.target.value)} aria-label="Month">
          <option value="All">All months</option>
          {months.map((m) => <option key={m}>{m}</option>)}
        </select>
        <select value={sort} onChange={(e) => set(setSort)(e.target.value)} aria-label="Sort">
          <option value="new">Newest first</option>
          <option value="old">Oldest first</option>
        </select>
      </div>

      <div className="ax-tabs">
        {["All", ...STATUSES].map((s) => <button type="button" key={s} className={status === s ? "on" : ""} onClick={() => set(setStatus)(s)}>{s} <b>{count(s)}</b></button>)}
      </div>

      {error && <div className="ax-error">{error}</div>}

      {loading ? [1, 2, 3, 4].map((i) => <div key={i} className="ax-skeleton" />) : !list.length ? <div className="ax-empty">No applications found.</div> : (
        <table className="ax-table">
          <thead><tr>{["Candidate", "Job", "Company", "Location", "Experience", "Applied on", "Status", ""].map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody key={`${status}${month}${sort}${current}`}>
            {list.slice((current - 1) * PER_PAGE, current * PER_PAGE).map((a, i) => (
              <tr key={a._id} style={{ "--i": i }}>
                <td data-label="Candidate"><div className="ax-person"><i>{(a.fullName || "?")[0].toUpperCase()}</i><div><b>{a.fullName || "-"}</b><small>{a.email || "-"}</small></div></div></td>
                <td data-label="Job"><div><b>{a.jobTitle || "-"}</b><small>{a.jobId || "-"}</small></div></td>
                <td data-label="Company">{company(a)}</td>
                <td data-label="Location">{a.currentLocation || "-"}</td>
                <td data-label="Experience">{a.totalExperience || "-"}</td>
                <td data-label="Applied on">{date(a.createdAt)}</td>
                <td data-label="Status"><span className={`ax-badge ${statusOf(a).toLowerCase().replace(/\s+/g, "-")}`}>{statusOf(a)}</span></td>
                <td><NavLink to={`/admin/applications/${a._id}`}><Eye size={15} /> View</NavLink></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {pages > 1 && !loading && (
        <div className="ax-pages">
          <button type="button" disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</button>
          <span>Page {current} of {pages}</span>
          <button type="button" disabled={current === pages} onClick={() => setPage(current + 1)}>Next</button>
        </div>
      )}
    </div>
  );
}