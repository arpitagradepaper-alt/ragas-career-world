import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Briefcase, Crown, Users, Search, Plane, Shield, ArrowRight, Check, Pause, Play } from "lucide-react";
import "./HomeServices.css";

const services = [
  { icon: Briefcase, group: "Talent sourcing", title: "Permanent Staffing", color: "#2DD4BF",
    text: "End-to-end recruitment support for full-time positions.",
    points: ["Role analysis and job description support", "Screened and shortlisted candidates", "Interview coordination and feedback", "Offer and joining follow-up"] },
  { icon: Crown, group: "Talent sourcing", title: "Executive Search", color: "#F2B84B",
    text: "Confidential recruitment for leadership and senior positions.",
    points: ["Confidential leadership hiring", "Direct approach to senior professionals", "Detailed candidate profiling", "Support through final selection"] },
  { icon: Users, group: "Staffing", title: "Contract Staffing", color: "#60A5FA",
    text: "Flexible workforce solutions for temporary and project roles.",
    points: ["Temporary and project-based roles", "Quick team scaling up or down", "Contract and onboarding support", "Replacement support when needed"] },
  { icon: Search, group: "Staffing", title: "Candidate Sourcing", color: "#C084FC",
    text: "Targeted talent sourcing and screening for defined requirements.",
    points: ["Targeted search across talent pools", "Resume screening and verification", "Skill and requirement matching", "Ready-to-interview shortlists"] },
  { icon: Plane, group: "Global careers", title: "Overseas Placement", color: "#FB7185",
    text: "Connecting qualified professionals with global opportunities.",
    points: ["Opportunities with international employers", "Profile preparation for overseas roles", "Interview and selection support", "Guidance until deployment"] },
  { icon: Shield, group: "Global careers", title: "Visa Assistance", color: "#4ADE80",
    text: "Documentation and work-permit guidance for overseas employment.",
    points: ["Document checklist and review", "Work-permit application guidance", "Status follow-up", "Clear support at each step"] },
];

const STEP = 360 / services.length;

export default function HomeServices() {
  const navigate = useNavigate();
  const [active, setActive] = useState(null);
  const [paused, setPaused] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const stage = useRef(null);
  const cards = useRef([]);
  const spin = useRef({ angle: 0, target: null, hover: false, drag: null, moved: false, paused });
  spin.current.paused = paused;

  useEffect(() => {
    let frame;
    let last = performance.now();
    const draw = (now) => {
      const s = spin.current;
      const dt = Math.min(now - last, 50);
      last = now;
      if (s.target !== null) {
        s.angle += (s.target - s.angle) * 0.1;
        if (Math.abs(s.target - s.angle) < 0.1) s.target = null;
      } else if (!s.paused && !s.hover && !s.drag) {
        s.angle += dt * 0.012;
      }
      const width = stage.current.offsetWidth;
      const radius = Math.min(width * 0.36, 430);
      cards.current.forEach((card, i) => {
        const rad = ((s.angle + i * STEP) * Math.PI) / 180;
        const depth = (Math.cos(rad) + 1) / 2;
        card.style.transform = `translateX(-50%) translateX(${Math.sin(rad) * radius}px) rotateY(${-Math.sin(rad) * 28}deg) scale(${0.62 + depth * 0.38})`;
        card.style.opacity = 0.3 + depth * 0.7;
        card.style.zIndex = Math.round(depth * 100);
        card.classList.toggle("is-front", depth > 0.93);
      });
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, []);

  const select = (i) => {
    const s = spin.current;
    if (s.moved) return;
    const diff = ((((-i * STEP - s.angle) % 360) + 540) % 360) - 180;
    s.target = s.angle + diff;
    setActive(i);
    setPaused(true);
  };

  const down = (e) => {
    spin.current.drag = { start: e.clientX, x: e.clientX };
    spin.current.moved = false;
  };
  const move = (e) => {
    const s = spin.current;
    if (!s.drag) return;
    if (!s.moved && Math.abs(e.clientX - s.drag.start) > 6) {
      s.moved = true;
      s.target = null;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (s.moved) s.angle += (e.clientX - s.drag.x) * 0.3;
    s.drag.x = e.clientX;
  };
  const up = () => {
    spin.current.drag = null;
  };

  const current = active === null ? null : services[active];

  return (
    <section className="orb">
      <header className="orb-head">
        <p className="pg-tag">WHAT WE OFFER</p><h2>Where talent meets opportunity.</h2>
        <p>Professional recruitment solutions connecting employers and professionals across domestic and international markets.</p>
      </header>

      <div
        ref={stage}
        className="orb-stage"
        onPointerEnter={(e) => { if (e.pointerType === "mouse") spin.current.hover = true; }}
        onPointerLeave={() => { spin.current.hover = false; up(); }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        {services.map((s, i) => (
          <button
            key={s.title}
            type="button"
            ref={(el) => { cards.current[i] = el; }}
            className={active === i ? "orb-card is-picked" : "orb-card"}
            style={{ "--c": s.color }}
            aria-pressed={active === i}
            onClick={(e) => { if (e.detail === 0) spin.current.moved = false; select(i); }}
            onFocus={(e) => { if (e.target.matches(":focus-visible")) select(i); }}
          >
            <span className="orb-icon"><s.icon size={30} /></span>
            <small>{s.group}</small>
            <strong>{s.title}</strong>
            <span>{s.text}</span>
          </button>
        ))}
      </div>

      <button type="button" className="orb-toggle" onClick={() => setPaused(!paused)}>
        {paused ? <Play size={16} /> : <Pause size={16} />}
        {paused ? "Play" : "Pause"}
      </button>

      {current ? (
        <div key={current.title} className="orb-detail" style={{ "--c": current.color }}>
          <h3>{current.title}</h3>
          <ul>
            {current.points.map((point) => <li key={point}><Check size={18} />{point}</li>)}
          </ul>
          <button type="button" className="orb-cta" onClick={() => navigate("/contact")}>
            Enquire about {current.title} <ArrowRight size={18} />
          </button>
        </div>
      ) : (
        <p className="orb-hint">Click a card to see details. Drag to rotate.</p>
      )}
    </section>
  );
}
