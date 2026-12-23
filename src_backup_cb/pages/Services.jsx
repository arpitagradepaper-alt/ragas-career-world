import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import "./ServicesOne.css";

const services = [
  ["Permanent Staffing", "Full-time hiring, from sourcing to placement."],
  ["Contract Staffing", "Temporary, project and contract roles."],
  ["Executive Search", "Confidential hiring for senior and leadership roles."],
  ["Overseas Placement", "Genuine job opportunities in global markets."],
  ["Bulk & RPO Hiring", "High-volume and outsourced recruitment."],
  ["Sourcing & Assessment", "Screening and evaluating the right candidates."],
];
const steps = [
  ["Sourcing", "Candidates are sourced through our network, database and industry connections."],
  ["Screening", "Skills, experience, background and documents are verified."],
  ["Shortlisting", "A curated list is matched with the employer's requirements."],
  ["Interview", "Interviews are coordinated in person, by video or by panel."],
  ["Offer", "Offer communication, negotiation and documentation support."],
  ["Onboarding", "Joining, visa or work-permit help and follow-up."],
];
const visa = [
  ["Gulf Countries", "Employment documents, employer sponsorship, work permits and visa processes."],
  ["Europe", "Employment documents and visa requirements for selected opportunities."],
  ["Canada", "Employment documents and immigration requirements for eligible opportunities."],
  ["Australia", "Documents and employment visa processes for suitable opportunities."],
];
const faqs = [
  ["Who arranges the visa?", "Sponsorship is generally handled by the employer where required. RAGAS supports coordination and documentation guidance."],
  ["How long does it take?", "It varies by country, employer, role and government procedures."],
  ["Are the same documents needed everywhere?", "No. They differ by destination, employer, occupation and permit category."],
  ["Is this legal immigration advice?", "No. For official advice, rely on government authorities or authorised immigration professionals."],
];

function Services() {
  const { hash } = useLocation();
  const [step, setStep] = useState(0);
  const [place, setPlace] = useState(0);

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" });
    else window.scrollTo(0, 0);
  }, [hash]);

  return (
    <main className="one">
      <header className="one-hero">
        <p className="one-tag">WHAT WE OFFER</p>
        <h1>Our Services</h1>
        <p>Recruitment solutions for employers and job seekers, across India and abroad.</p>
        <nav>
          <Link to="#services">Recruitment Services</Link>
          <Link to="#process">Recruitment Process</Link>
          <Link to="#visa">Visa Support</Link>
        </nav>
      </header>

      <section id="services">
        <h2>Recruitment <span>Services</span></h2>
        <div className="one-grid">
          {services.map(([title, text], i) => (
            <article key={title}><b>0{i + 1}</b><h3>{title}</h3><p>{text}</p></article>
          ))}
        </div>
      </section>

      <section id="process">
        <h2>Recruitment <span>Process</span></h2>
        <div className="one-steps">
          {steps.map(([title], i) => (
            <button key={title} type="button" className={i <= step ? "on" : ""} onClick={() => setStep(i)}><i>{i + 1}</i>{title}</button>
          ))}
        </div>
        <div className="one-panel" key={step}><h3>{steps[step][0]}</h3><p>{steps[step][1]}</p></div>
      </section>

      <section id="visa">
        <h2>Visa <span>Support</span></h2>
        <div className="one-tabs">
          {visa.map(([name], i) => (
            <button key={name} type="button" className={i === place ? "on" : ""} onClick={() => setPlace(i)}>{name}</button>
          ))}
        </div>
        <div className="one-panel dark" key={place}><h3>{visa[place][0]}</h3><p>{visa[place][1]}</p></div>
        <div className="one-faq">
          {faqs.map(([q, a]) => (<details key={q}><summary>{q}</summary><p>{a}</p></details>))}
        </div>
      </section>

      <div className="one-cta">
        <h2>Looking for talent or an opportunity?</h2>
        <Link to="/current-openings">Explore Jobs</Link>
        <Link to="/contact">Contact Us</Link>
      </div>
    </main>
  );
}

export default Services;
