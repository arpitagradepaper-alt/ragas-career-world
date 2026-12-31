import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import JobExplorer from "./JobExplorer";
import "./ServicesOne.css";
import "./CareerJobs.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const tabs = ["All Jobs", "India", "International"];
const clean = (value) => String(value || "").trim().toLowerCase();

const getEmail = () => {
  try {
    const user = JSON.parse(localStorage.getItem("ragasUser") || sessionStorage.getItem("ragasUser"));
    return clean(user?.email || user?.Email);
  } catch {
    return "";
  }
};

const getLocation = (job) => [job.location, job.country].filter(Boolean).join(", ") || "Location not specified";
const getCategory = (job) => job.category || "General";
const getSalary = (job) => job.salary || "Salary not disclosed";
const getType = (job) => job.jobType || job.type || "Full-time";

function CareerJobs() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [jobs, setJobs] = useState([]);
  const [status, setStatus] = useState("loading");
  const [tab, setTab] = useState("All Jobs");
  const [query, setQuery] = useState("");
  const [appliedIds, setAppliedIds] = useState([]);

  useEffect(() => {
    window.scrollTo(0, 0);
    setTab(pathname === "/domestic-jobs" ? "India" : pathname === "/international-jobs" ? "International" : "All Jobs");
  }, [pathname]);

  useEffect(() => {
    fetch(`${API}/api/jobs`)
      .then((r) => { if (!r.ok) throw new Error("Failed to fetch jobs"); return r.json(); })
      .then((result) => { setJobs(result.data || []); setStatus("ready"); })
      .catch(() => setStatus("error"));

    const email = getEmail();
    if (!email) return;
    fetch(`${API}/api/applications/candidate?email=${encodeURIComponent(email)}`)
      .then((r) => r.json())
      .then((result) => setAppliedIds((result.data || []).map((a) => String(a.jobId).trim())))
      .catch(() => setAppliedIds([]));
  }, []);

  const list = jobs.filter((job) => {
    const india = clean(job.country) === "india";
    if (tab === "India" && !india) return false;
    if (tab === "International" && india) return false;
    return clean(`${job.jobTitle} ${job.companyName} ${job.category} ${job.location} ${job.country}`).includes(clean(query));
  });

  const apply = (id) => {
    if (!getEmail()) {
      alert("Please login as a candidate before applying.");
      navigate("/user-login");
      return;
    }
    navigate(`/apply/${id}`);
  };

  return (
    <main className="sp">
      <header className="sp-hero">
        <p className="sp-tag">CAREER OPPORTUNITIES</p>
        <h1>Find Your <span>Job</span></h1>
        <p>Openings across India and abroad, all in one place.</p>
      </header>

      <div className="sp-wrap jp-wrap">
        <div className="jp-bar">
          <label><Search size={18} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by title, category or location" /></label>
          <div className="jp-tabs">
            {tabs.map((name) => <button key={name} type="button" className={tab === name ? "on" : ""} onClick={() => setTab(name)}>{name}</button>)}
          </div>
        </div>

        {status === "loading" && <p className="jp-empty">Loading jobs...</p>}
        {status === "error" && <p className="jp-empty">Jobs could not be loaded. Please try again later.</p>}
        {status === "ready" && list.length === 0 && <p className="jp-empty">No matching openings right now. Please check back soon.</p>}

        {list.length > 0 && (
          <>
            <p className="jp-count">{list.length} {list.length === 1 ? "job" : "jobs"} found</p>
            <JobExplorer jobs={list} appliedIds={appliedIds} onApply={apply} getLocation={getLocation} getCategory={getCategory} getSalary={getSalary} getType={getType} />
          </>
        )}
      </div>
    </main>
  );
}

export default CareerJobs;
