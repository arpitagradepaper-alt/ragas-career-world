import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { Search, RefreshCw, Eye, Download, Mail } from "lucide-react";
import "./Applications.css";

const API = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/contact`;
const PER_PAGE = 10;
const DAY = 86400000;
const clamp = { display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", maxWidth: 320 };
const date = (d) => d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "-";
const match = (m, v) => {
  const d = new Date(m.createdAt || 0);
  const now = new Date();
  if (v === "Today") return d.toDateString() === now.toDateString();
  if (v === "Week") return now - d <= 7 * DAY;
  if (v === "Month") return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  return true;
};

export default function ContactMessages() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [view, setView] = useState("All");
  const [sort, setSort] = useState("new");
  const [page, setPage] = useState(1);

  const load = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await fetch(API, { headers: { Authorization: `Bearer ${localStorage.getItem("ragasAdminToken") || ""}` } });
      if (!res.ok) throw new Error();
      const json = await res.json();
      setRows(json.data || []);
    } catch {
      setError("Unable to load contact messages.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  const set = (fn) => (value) => { fn(value); setPage(1); };
  const text = q.toLowerCase().trim();
  const base = rows.filter((m) => !text || [m.name, m.email, m.phone, m.company, m.message].some((v) => String(v || "").toLowerCase().includes(text)));
  const list = base.filter((m) => match(m, view)).sort((a, b) => (sort === "new" ? -1 : 1) * (new Date(a.createdAt || 0) - new Date(b.createdAt || 0)));
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const current = Math.min(page, pages);

  const exportCsv = () => {
    const cell = (v) => `"${String(v ?? "").replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
    const lines = [["Name", "Email", "Phone", "Company", "Message", "Received"], ...list.map((m) => [m.name, m.email, m.phone, m.company, m.message, date(m.createdAt)])];
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob(["\ufeff" + lines.map((l) => l.map(cell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" }));
    link.download = "contact-messages.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <div className="ax">
      <header className="ax-hero">
        <div><h2>Contact Messages</h2><p>Review and reply to website enquiries.</p></div>
        <div className="ax-actions">
          <button type="button" onClick={load} disabled={loading}><RefreshCw size={16} className={loading ? "ax-spin" : ""} /> Refresh</button>
          <button type="button" onClick={exportCsv} disabled={!list.length}><Download size={16} /> Export CSV</button>
        </div>
      </header>

      <div className="ax-stats">
        {[["Total", "All"], ["Today", "Today"], ["Last 7 Days", "Week"], ["This Month", "Month"]].map(([label, v], i) => (
          <button type="button" key={v} className="ax-stat" style={{ "--i": i, outline: view === v ? "2px solid #17805a" : "none" }} onClick={() => set(setView)(v)}>
            <strong>{base.filter((m) => match(m, v)).length}</strong><span>{label}</span>
          </button>
        ))}
      </div>

      <div className="ax-bar">
        <label><Search size={17} /><input value={q} onChange={(e) => set(setQ)(e.target.value)} placeholder="Search name, email, phone, company or message" /></label>
        <select value={sort} onChange={(e) => set(setSort)(e.target.value)} aria-label="Sort">
          <option value="new">Newest first</option>
          <option value="old">Oldest first</option>
        </select>
      </div>

      {error && <div className="ax-error" style={{ marginTop: 12 }}>{error}</div>}

      {loading ? [1, 2, 3, 4].map((i) => <div key={i} className="ax-skeleton" />) : !list.length ? <div className="ax-empty">No messages found.</div> : (
        <table className="ax-table">
          <thead><tr>{["Sender", "Contact", "Message", "Received", ""].map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>
            {list.slice((current - 1) * PER_PAGE, current * PER_PAGE).map((m, i) => (
              <tr key={m._id} style={{ "--i": i }}>
                <td data-label="Sender"><div className="ax-person"><i>{(m.name || "V")[0].toUpperCase()}</i><div><b>{m.name || "Visitor"}</b><small>{m.company || "-"}</small></div></div></td>
                <td data-label="Contact"><div>{m.email || "-"}<small>{m.phone || "-"}</small></div></td>
                <td data-label="Message"><div style={clamp}>{m.message || "-"}</div></td>
                <td data-label="Received">{date(m.createdAt)}</td>
                <td>
                  <div style={{ display: "inline-flex", gap: 6 }}>
                    {m.email && <a href={`mailto:${m.email}`} title="Reply by email"><Mail size={15} /> Reply</a>}
                    <NavLink to={`/admin/contact-messages/${m._id}`}><Eye size={15} /> View</NavLink>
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