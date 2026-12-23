import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./DealRoad.css";

const stops = [
  ["Profile", "Build your professional profile."],
  ["Opportunity", "Discover relevant career openings."],
  ["Support", "Move forward with expert guidance."],
];

function JobSeekers() {
  const navigate = useNavigate();
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.3 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const browse = () => {
    const loggedIn =
      localStorage.getItem("ragasUserLoggedIn") === "true" ||
      sessionStorage.getItem("ragasUserLoggedIn") === "true";
    navigate(loggedIn ? "/current-openings" : "/user-registration");
  };

  return (
    <div ref={ref} className={seen ? "road seen" : "road"}>
      <p className="dr-tag">For job seekers</p>
      <h2>Build your career globally.</h2>
      <p>Search domestic and overseas roles, upload your resume and track every application from your personal dashboard.</p>
      <button type="button" className="dr-btn" onClick={browse}>Browse Openings &#8594;</button>
      <ol>
        {stops.map(([title, text], i) => (
          <li key={title}><b>0{i + 1}</b><h3>{title}</h3><p>{text}</p></li>
        ))}
      </ol>
      <p className="dr-badge">Build your profile. Career opportunity awaits.</p>
      <p className="dr-small">People &bull; Opportunity &bull; Career</p>
    </div>
  );
}

export default JobSeekers;
