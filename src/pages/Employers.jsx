import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AgentSplit.css";

const tags = ["Verified talent", "Smart hiring", "Expert support"];
const steps = [
  ["Post requirement", "Tell us the role, skills and location."],
  ["Get shortlisted candidates", "Receive screened profiles that match."],
  ["Interview and select", "Meet candidates and choose the best fit."],
  ["Hire and onboard", "Get support until the candidate joins."],
];

function Employers() {
  const navigate = useNavigate();
  const box = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setSeen(true);
        watcher.disconnect();
      }
    }, { threshold: 0.2 });
    watcher.observe(box.current);
    return () => watcher.disconnect();
  }, []);

  return (
    <div className={seen ? "ag seen" : "ag"} ref={box}>
      <div className="ag-left">
        <p className="ag-tag">FOR AGENTS</p>
        <h2>Hiring that moves <span>business forward.</span></h2>
        <p>Connect your company with qualified, verified talent.</p>
        <div className="ag-tags">
          {tags.map((tag) => <b key={tag}>{tag}</b>)}
        </div>
        <button type="button" onClick={() => navigate("/employee-login")}>Login as agent &#8599;</button>
        <a onClick={() => navigate("/partner-with-us")}>New here? Partner with us</a>
      </div>
      <ol className="ag-steps">
        {steps.map(([title, text], i) => (
          <li key={title} style={{ transitionDelay: i * 0.2 + "s" }}>
            <i>{i + 1}</i>
            <div><h3>{title}</h3><p>{text}</p></div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default Employers;
