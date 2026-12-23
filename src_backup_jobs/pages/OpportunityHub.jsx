import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, MapPin, Plane, Briefcase } from "lucide-react";
import "./OpportunityHub.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const isIndia = (job) => String(job.country || "").trim().toLowerCase() === "india";

function OpportunityHub() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("international");
  const [jobs, setJobs] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    fetch(`${API}/api/jobs`)
      .then((r) => { if (!r.ok) throw new Error("Failed to fetch jobs"); return r.json(); })
      .then((result) => { setJobs(result.data || []); setStatus("ready"); })
      .catch(() => setStatus("error"));
  }, []);

  const home = tab === "domestic";
  const list = jobs.filter((job) => isIndia(job) === home).slice(0, 6);
  const Icon = home ? MapPin : Plane;

  const uploadResume = () => {
    const loggedIn =
      localStorage.getItem("ragasUserLoggedIn") === "true" ||
      sessionStorage.getItem("ragasUserLoggedIn") === "true";
    navigate(loggedIn ? "/upload-resume" : "/user-registration");
  };

  return (
    <div className="hub">
      <p className="hub-tag">OPEN ROLES</p><h2>Current <span>Opportunities.</span></h2>
      <p>Overseas roles and openings from MNCs, Startups &amp; Government Projects.</p>
      <div className="hub-bar">
        <div className="hub-tabs">
          <button type="button" className={home ? "" : "on"} onClick={() => setTab("international")}>International</button>
          <button type="button" className={home ? "on" : ""} onClick={() => setTab("domestic")}>Domestic</button>
        </div>
        <button type="button" className="hub-all" onClick={() => navigate("/current-openings")}>View All Jobs <ArrowRight size={16} /></button>
      </div>

      {status === "loading" && <div className="hub-empty">Loading jobs...</div>}
      {status === "error" && <div className="hub-empty">Jobs could not be loaded. Please try again later.</div>}
      {status === "ready" && list.length === 0 && (
        <div className="hub-empty">
          <Icon size={38} />
          <h3>New openings coming soon</h3>
          <p>Share your resume so it is ready for the next opportunity.</p>
          <button type="button" className="hub-main" onClick={uploadResume}>Upload Resume</button>
        </div>
      )}
      {status === "ready" && list.length > 0 && (
        <div className="hub-grid">
          {list.map((job) => (
            <article key={job._id}>
              <Briefcase size={22} />
              <h3>{job.jobTitle}</h3>
              <p>{job.category || "General"}</p>
              <p><MapPin size={14} /> {job.location}{job.country ? `, ${job.country}` : ""}</p>
              <strong>{home ? job.jobType || "Full Time" : job.salary || "Salary not disclosed"}</strong>
              <button type="button" className="hub-main" onClick={() => navigate(`/apply/${job._id}`)}>Apply <ArrowRight size={14} /></button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default OpportunityHub;
