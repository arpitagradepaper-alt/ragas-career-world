import { useEffect, useState } from "react";
import { Search, RefreshCw, Eye, Download, Plus, ArrowLeft, Check, X } from "lucide-react";
import AddPartnerModal from "./AddPartnerModal";
import "./Partners.css";
import "./Applications.css";

const API = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/partners`;
const PER_PAGE = 10;
const statusOf = (p) => p.status || "Pending";
const badge = (p) => ({ Verified: "selected", Rejected: "rejected" })[statusOf(p)] || "under-review";
const date = (d) => d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "-";
const auth = () => ({ Authorization: `Bearer ${localStorage.getItem("ragasAdminToken") || ""}` });
const card = { marginTop: 16, padding: 20, border: "1px solid #cfe6da", borderRadius: 16, background: "#fff" };
const grid = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12, marginTop: 10 };
const box = { padding: "12px 14px", borderRadius: 12, background: "#eaf5ef", overflowWrap: "anywhere" };

export default function Partners() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [type, setType] = useState("All");
  const [status, setStatus] = useState("All");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState("");
  const [adding, setAdding] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await fetch(API, { headers: auth() });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "Unable to fetch partners.");
      setRows(json.partners || json.data || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  const change = async (p, action, next) => {
    if (!window.confirm(`Are you sure you want to ${action} ${p.companyName}?`)) return;
    try {
      setBusy(p._id);
      setError("");
      const res = await fetch(`${API}/${p._id}/${action}`, { method: "PATCH", headers: auth() });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || `Unable to ${action} partner.`);
      setRows((all) => all.map((x) => (x._id === p._id ? { ...x, status: next } : x)));
      setSelected((x) => (x?._id === p._id ? { ...x, status: next } : x));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy("");
    }
  };

  const actions = (p) => (
    <>
      {statusOf(p) !== "Verified" && <button type="button" disabled={busy === p._id} onClick={() => change(p, "approve", "Verified")}><Check size={15} /> Approve</button>}
      {statusOf(p) !== "Rejected" && <button type="button" disabled={busy === p._id} onClick={() => change(p, "reject", "Rejected")}><X size={15} /> Reject</button>}
    </>
  );

  const set = (fn) => (value) => { fn(value); setPage(1); };
  const types = [...new Set(rows.map((p) => p.partnerType).filter(Boolean))].sort();
  const text = q.toLowerCase().trim();
  const base = rows.filter((p) => (type === "All" || p.partnerType === type) && (!text || [p.companyName, p.contactPerson, p.email].some((v) => String(v || "").toLowerCase().includes(text))));
  const count = (s) => (s === "All" ? base.length : base.filter((p) => statusOf(p) === s).length);
  const list = base.filter((p) => status === "All" || statusOf(p) === status);
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const current = Math.min(page, pages);

  const exportCsv = () => {
    const cell = (v) => `"${String(v ?? "").replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
    const lines = [["Company", "Type", "Contact Person", "Email", "Phone", "Status", "Registered"], ...list.map((p) => [p.companyName, p.partnerType, p.contactPerson, p.email, p.phone || p.contactNumber, statusOf(p), date(p.createdAt)])];
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob(["\ufeff" + lines.map((l) => l.map(cell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" }));
    link.download = "partners.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  };

  if (selected) {
    const p = selected;
    const sections = [
      ["Company", [["Partner Type", p.partnerType], ["Specialization", p.specialization], ["Geography", p.geography], ["Website", p.website], ["Registered", date(p.createdAt)]]],
      ["Contact", [["Contact Person", p.contactPerson], ["Email", p.email], ["Phone", p.phone || p.contactNumber], ["Alternate Phone", p.alternatePhone]]],
      ["Address", [["Address", p.address], ["City", p.city], ["State", p.state], ["Country", p.country], ["Pincode", p.pincode || p.postalCode]]],
      ["About", [["Description", p.description || p.about || p.message]]],
    ];
    return (
      <div className="ax">
        <header className="ax-hero">
          <div><h2>{p.companyName || "Unknown Company"}</h2><p>PT-{p._id?.slice(-6).toUpperCase()} <span className={`ax-badge ${badge(p)}`}>{statusOf(p)}</span></p></div>
          <div className="ax-actions"><button type="button" onClick={() => setSelected(null)}><ArrowLeft size={16} /> Back to Partners</button></div>
        </header>
        {error && <div className="ax-error" style={{ marginTop: 12 }}>{error}</div>}
        {sections.map(([title, fields]) => (
          <section key={title} style={card}>
            <b>{title}</b>
            <div style={grid}>
              {fields.map(([label, value]) => <div key={label} style={box}><small style={{ color: "#6b7c75" }}>{label}</small><div><b>{value || "-"}</b></div></div>)}
            </div>
          </section>
        ))}
        <div className="ax-actions" style={{ justifyContent: "flex-end", marginTop: 16 }}>{actions(p)}</div>
      </div>
    );
  }

  return (
    <div className="ax">
      <header className="ax-hero">
        <div><h2>Partners</h2><p>Review and manage recruitment partners.</p></div>
        <div className="ax-actions">
          <button type="button" onClick={load} disabled={loading}><RefreshCw size={16} className={loading ? "ax-spin" : ""} /> Refresh</button>
          <button type="button" onClick={exportCsv} disabled={!list.length}><Download size={16} /> Export CSV</button>
          <button type="button" onClick={() => setAdding(true)}><Plus size={16} /> Add Partner</button>
        </div>
      </header>

      <div className="ax-stats">
        {[["Total", "All"], ["Verified", "Verified"], ["Pending", "Pending"], ["Rejected", "Rejected"]].map(([label, s], i) => (
          <button type="button" key={s} className="ax-stat" style={{ "--i": i, outline: status === s ? "2px solid #17805a" : "none" }} onClick={() => set(setStatus)(s)}>
            <strong>{count(s)}</strong><span>{label}</span>
          </button>
        ))}
      </div>

      <div className="ax-bar">
        <label><Search size={17} /><input value={q} onChange={(e) => set(setQ)(e.target.value)} placeholder="Search company, contact person or email" /></label>
        <select value={type} onChange={(e) => set(setType)(e.target.value)} aria-label="Partner type">
          <option value="All">All partner types</option>
          {types.map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>

      {error && <div className="ax-error" style={{ marginTop: 12 }}>{error}</div>}

      {loading ? [1, 2, 3, 4].map((i) => <div key={i} className="ax-skeleton" />) : !list.length ? <div className="ax-empty">No partners found.</div> : (
        <table className="ax-table">
          <thead><tr>{["Company", "Contact", "Type", "Registered", "Status", ""].map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>
            {list.slice((current - 1) * PER_PAGE, current * PER_PAGE).map((p, i) => (
              <tr key={p._id} style={{ "--i": i }}>
                <td data-label="Company"><div className="ax-person"><i>{(p.companyName || "?")[0].toUpperCase()}</i><div><b>{p.companyName || "-"}</b><small>{p.contactPerson || "-"}</small></div></div></td>
                <td data-label="Contact"><div>{p.email || "-"}<small>{p.phone || p.contactNumber || "-"}</small></div></td>
                <td data-label="Type">{p.partnerType || "-"}</td>
                <td data-label="Registered">{date(p.createdAt)}</td>
                <td data-label="Status"><span className={`ax-badge ${badge(p)}`}>{statusOf(p)}</span></td>
                <td><div className="ax-actions" style={{ justifyContent: "flex-end", flexWrap: "nowrap" }}><button type="button" onClick={() => setSelected(p)}><Eye size={15} /> View</button>{actions(p)}</div></td>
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

      <AddPartnerModal
        isOpen={adding}
        onClose={() => setAdding(false)}
        onPartnerCreated={(created) => {
          if (created) setRows((all) => [created, ...all]);
          else load();
          setAdding(false);
        }}
      />
    </div>
  );
}