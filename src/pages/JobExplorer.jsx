import { useRef, useState } from "react";
import { Briefcase, MapPin } from "lucide-react";
import "./JobExplorer.css";

export default function JobExplorer({ jobs, appliedIds, onApply, getLocation, getCategory, getSalary, getType }) {
  const [selected, setSelected] = useState("");
  const items = useRef([]);
  const detail = useRef(null);

  if (!jobs.length) return null;

  const found = jobs.findIndex((job) => String(job._id) === selected);
  const index = found < 0 ? 0 : found;
  const job = jobs[index];
  const id = String(job._id);
  const applied = appliedIds.includes(id);

  const money = (item) => {
    const value = getSalary(item);
    return Number(value) ? "\u20B9" + Number(value).toLocaleString("en-IN") : value;
  };

  const choose = (i) => {
    setSelected(String(jobs[i]._id));
    if (window.innerWidth <= 900) detail.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  const onKeyDown = (e) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const next = Math.max(0, Math.min(jobs.length - 1, index + (e.key === "ArrowDown" ? 1 : -1)));
    setSelected(String(jobs[next]._id));
    items.current[next].focus();
  };

  const facts = [
    ["Salary", money(job)],
    ["Job type", getType(job)],
    ["Work mode", job.workMode],
    ["Experience", job.experience],
    ["Qualification", job.qualification],
    ["Openings", job.openings],
    ["Apply before", job.deadline && new Date(job.deadline).toLocaleDateString("en-IN")],
  ].filter(([, value]) => value);

  const sections = [
    ["About the job", job.description],
    ["Responsibilities", job.responsibilities],
    ["Requirements", job.requirements],
    ["Skills", job.skills],
  ].filter(([, value]) => value);

  return (
    <div className="jx">
      <div className="jx-list" onKeyDown={onKeyDown}>
        {jobs.map((item, i) => (
          <button
            key={item._id}
            type="button"
            ref={(el) => { items.current[i] = el; }}
            className={i === index ? "jx-item is-active" : "jx-item"}
            aria-pressed={i === index}
            onClick={() => choose(i)}
          >
            <strong>{item.jobTitle || "Untitled Job"}</strong>
            <span>{item.companyName}</span>
            <span><MapPin size={13} /> {getLocation(item)}</span>
            <b>{money(item)}</b>
            {appliedIds.includes(String(item._id)) && <em>Applied</em>}
          </button>
        ))}
      </div>

      <article className="jx-detail" ref={detail} key={id}>
        <header>
          <i><Briefcase size={22} /></i>
          <div>
            <h3>{job.jobTitle || "Untitled Job"}</h3>
            <p>{[job.companyName, getCategory(job), getLocation(job)].filter(Boolean).join(", ")}</p>
          </div>
          <button type="button" className="jx-apply" disabled={applied} onClick={() => onApply(id)}>
            {applied ? "Applied" : "Apply now"}
          </button>
        </header>

        <dl>
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>

        {sections.map(([title, text]) => (
          <section key={title}>
            <h4>{title}</h4>
            <p>{text}</p>
          </section>
        ))}
      </article>
    </div>
  );
}
