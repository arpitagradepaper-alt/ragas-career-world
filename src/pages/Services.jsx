import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Briefcase, FileText, UserCheck, Plane, Users, Search, ArrowRight, Check } from "lucide-react";
import "./ServicesOne.css";

const services = [
  [Briefcase, "Permanent Staffing", "Full-time hiring, from sourcing to placement."],
  [FileText, "Contract Staffing", "Temporary, project and contract roles."],
  [UserCheck, "Executive Search", "Hiring for senior and leadership roles."],
  [Plane, "Overseas Placement", "Job opportunities in global markets."],
  [Users, "Bulk & RPO Hiring", "High-volume and outsourced recruitment."],
  [Search, "Sourcing & Screening", "Finding and checking the right candidates."],
];
const steps = [
  ["Sourcing", "We find candidates"], ["Screening", "Skills and documents checked"], ["Shortlisting", "Best matches selected"],
  ["Interview", "Coordinated with employer"], ["Offer", "Offer and documentation"], ["Onboarding", "Joining and follow-up"],
];
const visa = ["Gulf Countries", "Europe", "Canada", "Australia"];
const help = ["Work-permit guidance", "Document checklist", "Employer coordination"];

function Services() {
  const { hash } = useLocation();

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" });
    else window.scrollTo(0, 0);
  }, [hash]);

  return (
    <main className="sp">
      <header className="sp-hero">
        <p className="sp-tag">WHAT WE OFFER</p>
        <h1>Our <span>Services</span></h1>
        <p>Recruitment support for employers and job seekers, in India and abroad.</p>
      </header>

      <section id="services" className="sp-wrap">
        <div className="sp-grid">
          {services.map(([Icon, title, text]) => (
            <article key={title}><i><Icon size={24} /></i><h3>{title}</h3><p>{text}</p></article>
          ))}
        </div>
      </section>

      <section id="process" className="sp-band">
        <div className="sp-wrap">
          <h2>Recruitment <span>Process</span></h2>
          <ol className="sp-steps">
            {steps.map(([name, text], i) => <li key={name}><b>{i + 1}</b><strong>{name}</strong><small>{text}</small></li>)}
          </ol>
        </div>
      </section>

      <section id="visa" className="sp-wrap sp-visa">
        <div>
          <h2>Visa <span>Support</span></h2>
          <p>Guidance for candidates moving abroad for work.</p>
          <ul>{help.map((item) => <li key={item}><Check size={18} />{item}</li>)}</ul>
          <small>Visa rules vary by country and role. Please follow official government requirements.</small>
        </div>
        <div className="sp-places">
          {visa.map((place) => <div key={place}><Plane size={22} />{place}</div>)}
        </div>
      </section>

      <div className="sp-wrap">
        <div className="sp-cta">
          <h2>Need help with hiring or a job?</h2>
          <Link to="/contact">Contact Us <ArrowRight size={17} /></Link>
        </div>
      </div>
    </main>
  );
}

export default Services;
