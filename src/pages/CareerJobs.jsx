import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Briefcase, MapPin, Search } from "lucide-react";
import "./ServicesOne.css";
import "./CareerJobs.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const tabs = ["All Jobs", "India", "International"];
const clean = (value) => String(value || "").trim().toLowerCase();

function CareerJobs() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [status, setStatus] = useState("loading");
  const [tab, setTab] = useState("All Jobs");
  const [query, setQuery] = useState("");

  useEffect(() => {
    window.scrollTo(0, 0);
    fetch(`${API}/api/jobs`)
      .then((r) => { if (!r.ok) throw new Error("Failed to fetch jobs"); return r.json(); })
      .then((result) => { setJobs(result.data || []); setStatus("ready"); })
      .catch(() => setStatus("error"));
  }, []);

  const list = jobs.filter((job) => {
    const india = clean(job.country) === "india";
    if (tab === "India" && !india) return false;
    if (tab === "International" && india) return false;
    return clean(`${job.jobTitle} ${job.category} ${job.location} ${job.country}`).includes(clean(query));
  });

  return (
    <main className="sp">
      <header className="sp-hero">
        <p className="sp-tag">CAREER OPPORTUNITIES</p>
        <h1>Find Your <span>Job</span></h1>
        <p>Openings across India and abroad, all in one place.</p>
      </header>

      <div className="sp-wrap">
        <div className="jp-bar">
          <label><Search size={18} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by title, category or location" /></label>
          <div className="jp-tabs">
            {tabs.map((name) => <button key={name} type="button" className={tab === name ? "on" : ""} onClick={() => setTab(name)}>{name}</button>)}
          </div>
        </div>

        {status === "loading" && <p className="jp-empty">Loading jobs...</p>}
        {status === "error" && <p className="jp-empty">Jobs could not be loaded. Please try again later.</p>}
        {status === "ready" && list.length === 0 && <p className="jp-empty">No matching openings right now. Please check back soon.</p>}

        <div className="sp-grid">
          {list.map((job) => (
            <article key={job._id} className="jp-card">
              <i><Briefcase size={24} /></i>
              <h3>{job.jobTitle}</h3>
              <p>{job.category || "General"}</p>
              <p><MapPin size={15} /> {job.location}{job.country ? `, ${job.country}` : ""}</p>
              <strong>{job.salary || "Salary not disclosed"}</strong>
              <button type="button" onClick={() => navigate(`/apply/${job._id}`)}>Apply <ArrowRight size={15} /></button>
            </article>
          ))}
        </div>

        <div className="sp-cta">
          <h2>Track your applications</h2>
          <Link to="/current-openings">Current Openings <ArrowRight size={16} /></Link>
        </div>
      </div>
    </main>
  );
}

export default CareerJobs;
