import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import "./AboutNew.css";

const industries = ["IT & Software", "Banking & Financial Services", "Aviation & Airports", "Hospitality & Hotels", "Healthcare & Hospitals", "Manufacturing", "Education & Training", "Automotive", "Food & Beverage", "Retail & E-commerce", "Logistics & Transportation", "Engineering Services"];

const approach = [
  ["Understand", "We understand the requirement, profile and career objective before beginning the recruitment process."],
  ["Identify", "We identify suitable professionals and opportunities based on defined requirements."],
  ["Connect", "We create a clear connection between qualified talent and employers."],
  ["Support", "We maintain communication and coordination throughout the recruitment journey."],
];

const journey = [
  ["2010", "Foundation", "RAGAS CAREER WORLD begins its journey with a focus on professional recruitment services."],
  ["GROWTH", "Expanding Recruitment", "Recruitment capabilities grow across multiple industries and professional hiring requirements."],
  ["GLOBAL", "International Opportunities", "The recruitment network develops to support international career and workforce opportunities."],
  ["TODAY", "40+ Industries", "Continuing to connect employers and talent across domestic and international markets."],
];

function Actions() {
  return (
    <div className="ab-actions">
      <Link to="/current-openings" className="ab-btn">Explore Opportunities <ArrowRight size={16} /></Link>
      <Link to="/contact" className="ab-btn ghost">Contact Us</Link>
    </div>
  );
}

function Head({ tag, title, accent }) {
  return (
    <>
      <p className="ab-tag">{tag}</p>
      <h2>{title} <span>{accent}</span></h2>
    </>
  );
}

function About() {
  return (
    <main className="ab">
      <section className="ab-wrap ab-center">
        <p className="ab-tag">ABOUT RAGAS CAREER WORLD</p>
        <h1>Connecting Talent <span>With Opportunity.</span></h1>
        <p className="ab-lead">RAGAS CAREER WORLD is a professional recruitment and talent solutions organisation connecting qualified professionals with employers and genuine career opportunities across domestic and international markets.</p>
        <Actions />
        <div className="ab-stats">
          <div><strong>20+</strong><span>Countries connected through our recruitment network.</span></div>
          <div><strong>40+</strong><span>Industries Covered</span></div>
          <div><strong>People First</strong><span>Meaningful connections.</span></div>
        </div>
      </section>

      <section className="ab-wrap ab-two">
        <div><Head tag="WHO WE ARE" title="Recruitment Built" accent="Around People." /></div>
        <div>
          <p className="ab-lead">Successful recruitment starts with understanding people, organisations, skills and career goals.</p>
          <p>We support job seekers and employers with professional recruitment services, clear communication and structured coordination throughout the hiring journey.</p>
          <p>Our focus is not simply on filling positions. We aim to create meaningful connections between qualified talent and organisations looking for the right people.</p>
        </div>
      </section>

      <section className="ab-wrap ab-center">
        <Head tag="OUR PURPOSE" title="Creating connections" accent="that matter." />
        <div className="ab-two ab-purpose">
          <article>
            <b>OUR MISSION</b>
            <h3>Connecting Employers With Qualified Talent</h3>
            <p>Our mission is to connect employers with qualified talent and job seekers with genuine career opportunities through professional, transparent and structured recruitment services.</p>
          </article>
          <article className="dark">
            <b>OUR VISION</b>
            <h3>Building Trusted Recruitment Connections</h3>
            <p>Our vision is to become a trusted recruitment partner across international and domestic markets by creating reliable connections between organisations and talented professionals.</p>
          </article>
        </div>
      </section>

      <section className="ab-wrap ab-center">
        <Head tag="OUR APPROACH" title="Simple process." accent="Professional results." />
        <p className="ab-lead">Our recruitment approach is designed to keep the journey clear, structured and focused from the initial requirement through successful joining.</p>
        <div className="ab-steps">
          {approach.map(([title, text], i) => (
            <article key={title}><i>{i + 1}</i><h3>{title}</h3><p>{text}</p></article>
          ))}
        </div>
      </section>

      <section className="ab-wrap ab-center ab-reach">
        <Head tag="OUR REACH" title="Across industries." accent="Across markets." />
        <p className="ab-lead">RAGAS CAREER WORLD supports recruitment requirements across diverse industries, helping employers and professionals connect across domestic and international markets.</p>
        {[industries.slice(0, 6), industries.slice(6)].map((row, r) => (<div className="mq" key={r}><div className={r ? "mq-track back" : "mq-track"}>{[...row, ...row, ...row, ...row].map((name, i) => <span key={i}>{name}</span>)}</div></div>))}
      </section>

      <section className="ab-wrap ab-center">
        <Head tag="OUR JOURNEY" title="Growing with employers" accent="& job seekers." />
        <ol className="ab-line">
          {journey.map(([year, title, text]) => (
            <li key={year}><b>{year}</b><h3>{title}</h3><p>{text}</p></li>
          ))}
        </ol>
      </section>

      <section className="ab-wrap ab-center ab-cta">
        <p className="ab-tag">LET&apos;S CONNECT</p>
        <h2>Ready to build the right connection?</h2>
        <p className="ab-lead">Whether you are an employer looking for qualified talent or a professional exploring your next opportunity, we are here to support your recruitment journey.</p>
        <Actions />
      </section>
    </main>
  );
}

export default About;
