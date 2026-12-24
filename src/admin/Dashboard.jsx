import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FileText, Users, Briefcase, Building2, Mail, Handshake, FileUp, Clock, ArrowRight } from "lucide-react";
import "./Dashboard.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const SOURCES = { applications: "applications", candidates: "candidates", jobs: "jobs/admin/all", agents: "employees", contacts: "contact", partners: "partners", resumes: "resume" };
const monthKey = (d) => `${d.getFullYear()}-${d.getMonth()}`;

function Count({ value }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let frame, start;
    const tick = (t) => {
      start ??= t;
      const p = Math.min((t - start) / 900, 1);
      setN(Math.round(value * (1 - (1 - p) ** 3)));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return n;
}

export default function Dashboard() {
  const go = useNavigate();
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState([]);
  const [month, setMonth] = useState("all");

  useEffect(() => {
    const headers = { Authorization: `Bearer ${localStorage.getItem("ragasAdminToken")}` };
    const bad = [];
    Promise.all(Object.entries(SOURCES).map(async ([key, path]) => {
      try {
        const res = await fetch(`${API}/api/${path}`, { headers });
        if (!res.ok) throw new Error(res.status);
        const j = await res.json();
        const list = Array.isArray(j) ? j : j.data || j[key] || j.employees || j.jobs || [];
        return [key, list];
      } catch {
        bad.push(key);
        return [key, []];
      }
    })).then((pairs) => {
      setData(Object.fromEntries(pairs));
      setFailed(bad);
      setLoading(false);
    });
  }, []);

  const now = new Date();
  const months = Array.from({ length: 12 }, (_, i) => new Date(now.getFullYear(), now.getMonth() - i, 1));
  const picked = months.find((m) => monthKey(m) === month);
  const all = (key) => data[key] || [];
  const list = (key) => picked ? all(key).filter((x) => x.createdAt && monthKey(new Date(x.createdAt)) === month) : all(key);

  const buckets = picked
    ? Array.from({ length: new Date(picked.getFullYear(), picked.getMonth() + 1, 0).getDate() }, (_, i) => ({ label: i + 1, value: list("applications").filter((a) => new Date(a.createdAt).getDate() === i + 1).length }))
    : months.slice(0, 6).reverse().map((m) => ({ label: m.toLocaleString("en", { month: "short" }), value: all("applications").filter((a) => a.createdAt && monthKey(new Date(a.createdAt)) === monthKey(m)).length }));
  const max = Math.max(1, ...buckets.map((b) => b.value));

  const cards = [
    ["Applications", list("applications").length, FileText, "applications"],
    ["Candidates", list("candidates").length, Users, "candidates"],
    ["Approved Jobs", list("jobs").filter((j) => j.status === "Approved").length, Briefcase, "jobs"],
    ["Agents", list("agents").length, Building2, "employers"],
  ];
  const waiting = list("jobs").filter((j) => j.status === "Pending").length; const summary = [["Contact Messages", "contacts", Mail], ["Partners", "partners", Handshake], ["Resumes", "resumes", FileUp]];
  const pending = all("jobs").filter((j) => j.status === "Pending").length;

  return (
    <div className="dx">
      <header className="dx-hero">
        <div>
          <p>{now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
          <h2>{now.getHours() < 12 ? "Good morning" : now.getHours() < 17 ? "Good afternoon" : "Good evening"}, Admin</h2>
          <button type="button" onClick={() => go("/admin/jobs")}>Manage Jobs <ArrowRight size={16} /></button>
        </div>
        <select value={month} onChange={(e) => setMonth(e.target.value)} aria-label="Select month">
          <option value="all">All time</option>
          {months.map((m) => <option key={monthKey(m)} value={monthKey(m)}>{m.toLocaleString("en", { month: "long", year: "numeric" })}</option>)}
        </select>
      </header>

      {failed.length > 0 && <div className="dx-error">Could not load: {failed.join(", ")}</div>}

      {loading ? <div className="dx-stats">{[1, 2, 3, 4].map((i) => <div key={i} className="dx-skeleton" />)}</div> : (
        <div key={month}>
          <div className="dx-stats">
            {cards.map(([label, value, Icon, path], i) => (
              <button type="button" key={label} className="dx-card dx-stat" style={{ "--i": i }} onClick={() => go(`/admin/${path}`)}>
                <span className="dx-icon"><Icon size={22} /></span>
                <strong><Count value={value} /></strong>
                <small>{label}</small><span className="dx-more">View details <ArrowRight size={14} /></span>
              </button>
            ))}
          </div>

          <div className="dx-action" style={{ "--i": 4 }}>
            <Clock size={20} />
            <span><b>{pending}</b> job(s) waiting for approval</span>
            <button type="button" onClick={() => go("/admin/jobs")}>Review</button>
          </div>

          <div className="dx-grid">
            <section className="dx-card" style={{ "--i": 5 }}>
              <h3>{picked ? "Daily applications" : "Applications: last 6 months"}</h3>
              <div className="dx-chart">
                {buckets.map((b, i) => (
                  <div key={b.label} className="dx-col" title={`${b.label}: ${b.value}`}>
                    <em>{b.value || ""}</em><div className="dx-track"><div className="dx-bar" style={{ height: `${(b.value / max) * 100}%`, "--i": i }} /></div>
                    <small>{!picked || i % 5 === 0 ? b.label : ""}</small>
                  </div>
                ))}
              </div>
            </section>
            <section className="dx-card" style={{ "--i": 6 }}>
              <h3>Job status</h3>
              <div className="dx-donut" style={{ "--p": `${(cards[2][1] / Math.max(1, cards[2][1] + waiting)) * 100}%`, "--rest": cards[2][1] + waiting ? "#d9b56a" : "#dcece3" }}>
                <div><strong><Count value={cards[2][1]} /></strong><small>Approved</small></div>
              </div>
              <p className="dx-legend"><i /> Approved {cards[2][1]} <i className="gold" /> Pending {waiting}</p>
            </section>
            <section className="dx-card" style={{ "--i": 7 }}>
              <h3>Quick summary</h3>
              {summary.map(([label, key, Icon]) => (
                <div key={key} className="dx-row"><Icon size={18} /><span>{label}</span><b><Count value={list(key).length} /></b></div>
              ))}
            </section>
          </div>
        </div>
      )}
    </div>
  );
}