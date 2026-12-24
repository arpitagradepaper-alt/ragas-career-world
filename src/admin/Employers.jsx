import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Search, RefreshCw, Eye, Download, Plus } from "lucide-react";
import "./Applications.css";

const API = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/employees`;
const PER_PAGE = 10;
const statusOf = (a) => a.status || "Active";
const agentId = (a) => `EMP-${String(a._id || "").slice(-4).toUpperCase()}`;
const isNew = (a) => new Date(a.createdAt).toDateString().slice(4, 7) + new Date(a.createdAt).getFullYear() === new Date().toDateString().slice(4, 7) + new Date().getFullYear();
const match = (a, v) => v === "All" || (v === "New" ? isNew(a) : statusOf(a) === v);

export default function Employers() {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [view, setView] = useState("All");
  const [dept, setDept] = useState("All");
  const [role, setRole] = useState("All");
  const [sort, setSort] = useState("new");
  const [page, setPage] = useState(1);

  const load = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await fetch(API, { headers: { Authorization: `Bearer ${localStorage.getItem("ragasAdminToken") || ""}` } });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) throw new Error(json?.message || "Unable to load agents.");
      setRows(json.data || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  const set = (fn) => (value) => { fn(value); setPage(1); };
  const options = (key) => [...new Set(rows.map((a) => a[key]).filter(Boolean))].sort();
  const text = q.toLowerCase().trim();
  const base = rows.filter((a) => (dept === "All" || a.department === dept) && (role === "All" || a.designation === role) && (!text || [a.name, a.email, a.phone, agentId(a)].some((v) => String(v || "").toLowerCase().includes(text))));
  const count = (v) => base.filter((a) => match(a, v)).length;
  const list = base.filter((a) => match(a, view)).sort((a, b) => (sort === "new" ? -1 : 1) * (new Date(a.createdAt || 0) - new Date(b.createdAt || 0)));
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const current = Math.min(page, pages);

  const exportCsv = () => {
    const cell = (v) => `"${String(v ?? "").replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
    const lines = [["ID", "Name", "Email", "Phone", "Department", "Designation", "Status"], ...list.map((a) => [agentId(a), a.name, a.email, a.phone, a.department, a.designation, statusOf(a)])];
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob(["\ufeff" + lines.map((l) => l.map(cell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" }));
    link.download = "agents.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <div className="ax">
      <header className="ax-hero">
        <div><h2>Agents</h2><p>Create, manage and monitor agent accounts.</p></div>
        <div className="ax-actions">
          <button type="button" onClick={load} disabled={loading}><RefreshCw size={16} className={loading ? "ax-spin" : ""} /> Refresh</button>
          <button type="button" onClick={exportCsv} disabled={!list.length}><Download size={16} /> Export CSV</button>
          <button type="button" onClick={() => navigate("/admin/employers/add")}><Plus size={16} /> Add Agent</button>
        </div>
      </header>

      <div className="ax-stats">
        {[["Total", "All"], ["New This Month", "New"], ["Active", "Active"], ["Inactive", "Inactive"]].map(([label, v], i) => (
          <button type="button" key={v} className="ax-stat" style={{ "--i": i }} onClick={() => set(setView)(v)}>
            <strong>{count(v)}</strong><span>{label}</span>
          </button>
        ))}
      </div>

      <div className="ax-bar">
        <label><Search size={17} /><input value={q} onChange={(e) => set(setQ)(e.target.value)} placeholder="Search name, email, phone or ID" /></label>
        <select value={dept} onChange={(e) => set(setDept)(e.target.value)} aria-label="Department">
          <option value="All">All departments</option>
          {options("department").map((o) => <option key={o}>{o}</option>)}
        </select>
        <select value={role} onChange={(e) => set(setRole)(e.target.value)} aria-label="Designation">
          <option value="All">All designations</option>
          {options("designation").map((o) => <option key={o}>{o}</option>)}
        </select>
        <select value={sort} onChange={(e) => set(setSort)(e.target.value)} aria-label="Sort">
          <option value="new">Newest first</option>
          <option value="old">Oldest first</option>
        </select>
      </div>

      <div className="ax-tabs">
        {["All", "Active", "Inactive"].map((v) => <button type="button" key={v} className={view === v ? "on" : ""} onClick={() => set(setView)(v)}>{v} <b>{count(v)}</b></button>)}
      </div>

      {error && <div className="ax-error">{error}</div>}

      {loading ? [1, 2, 3, 4].map((i) => <div key={i} className="ax-skeleton" />) : !list.length ? <div className="ax-empty">No agents found.</div> : (
        <table className="ax-table">
          <thead><tr>{["Agent", "Contact", "Department", "Designation", "Status", ""].map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>
            {list.slice((current - 1) * PER_PAGE, current * PER_PAGE).map((a, i) => (
              <tr key={a._id} style={{ "--i": i }}>
                <td data-label="Agent"><div className="ax-person"><i>{(a.name || "?")[0].toUpperCase()}</i><div><b>{a.name || "-"}</b><small>{agentId(a)}</small></div></div></td>
                <td data-label="Contact"><div>{a.email || "-"}<small>{a.phone || "-"}</small></div></td>
                <td data-label="Department">{a.department || "-"}</td>
                <td data-label="Designation">{a.designation || "-"}</td>
                <td data-label="Status"><span className={`ax-badge ${statusOf(a) === "Active" ? "selected" : "rejected"}`}>{statusOf(a)}</span></td>
                <td><NavLink to={`/admin/employees/${a._id}`}><Eye size={15} /> View</NavLink></td>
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