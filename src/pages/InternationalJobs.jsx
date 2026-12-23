import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, MapPin } from "lucide-react";
import "./ServicesOne.css";
import "./JobsNew.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const regions = {
  "Gulf / Middle East": ["uae", "united arab emirates", "dubai", "abu dhabi", "qatar", "doha", "saudi arabia", "ksa", "riyadh", "kuwait", "bahrain", "oman", "muscat"],
  Europe: ["uk", "united kingdom", "england", "germany", "france", "italy", "spain", "netherlands", "ireland", "switzerland", "sweden", "norway", "denmark", "belgium", "portugal", "poland"],
  Canada: ["canada", "toronto", "vancouver", "ontario", "alberta", "british columbia"],
  Australia: ["australia", "sydney", "melbourne", "brisbane", "perth", "adelaide"],
  Asia: ["singapore", "japan", "china", "hong kong", "malaysia", "indonesia", "thailand", "south korea", "philippines", "vietnam"],
};
const clean = (value) => String(value || "").trim().toLowerCase();

function InternationalJobs() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [status, setStatus] = useState("loading");
  const [region, setRegion] = useState("");

  useEffect(() => {
    fetch(`${API}/api/jobs`)
      .then((r) => { if (!r.ok) throw new Error("Failed to fetch jobs"); return r.json(); })
      .then((result) => { setJobs((result.data || []).filter((job) => clean(job.country) !== "india")); setStatus("ready"); })
      .catch(() => setStatus("error"));
  }, []);

  const inRegion = (name) => jobs.filter((job) => regions[name].includes(clean(job.country)));
  const list = region ? inRegion(region) : jobs;

  return (
    <main className="sp">
      <header className="sp-hero">
        <p className="sp-tag">OVERSEAS CAREERS</p>
        <h1>International <span>Jobs</span></h1>
        <p>Choose a region and apply for roles abroad.</p>
      </header>

      <div className="sp-wrap">
        <div className="jb-regions">
          {Object.keys(regions).map((name) => (
            <button key={name} type="button" className={region === name ? "on" : ""} onClick={() => setRegion(region === name ? "" : name)}>
              <MapPin size={22} />
              <strong>{name}</strong>
              <small>{status === "ready" ? `${inRegion(name).length} open roles` : "-"}</small>
            </button>
          ))}
        </div>

        <h2 className="jb-title">{region || "All"} <span>Openings</span></h2>

        {status === "loading" && <p className="jb-empty">Loading jobs...</p>}
        {status === "error" && <p className="jb-empty">Jobs could not be loaded. Please try again later.</p>}
        {status === "ready" && list.length === 0 && <p className="jb-empty">No openings here right now. Please check back soon.</p>}

        <div className="jb-grid">
          {list.map((job) => (
            <article key={job._id}>
              <small>{job.category || "General"}</small>
              <h3>{job.jobTitle}</h3>
              <p><MapPin size={15} /> {job.location}{job.country ? `, ${job.country}` : ""}</p>
              <strong>{job.salary || "Salary not disclosed"}</strong>
              <button type="button" onClick={() => navigate(`/apply/${job._id}`)}>Apply <ArrowRight size={15} /></button>
            </article>
          ))}
        </div>

        <div className="sp-cta">
          <h2>Want to work abroad?</h2>
          <button type="button" onClick={() => navigate("/current-openings")}>View All Jobs <ArrowRight size={16} /></button>
        </div>
      </div>
    </main>
  );
}

export default InternationalJobs;
