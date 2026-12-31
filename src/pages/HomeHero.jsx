import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, MapPin, BriefcaseBusiness, Building2, ArrowRight } from "lucide-react";
import "./HomeHero.css";

const INDIA = [21, 78];
const PLACES = [[25, 55], [24, 45], [51, 10], [56, -106], [-25, 134]];
const RAD = Math.PI / 180;
const vec = ([lat, lon]) => [Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD)];
const DOTS = Array.from({ length: 900 }, (_, i) => {
  const y = 1 - (2 * (i + 0.5)) / 900;
  const r = Math.sqrt(1 - y * y);
  return [r * Math.sin(i * 2.39996), y, r * Math.cos(i * 2.39996)];
});

function Globe() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame;

    const draw = (time) => {
      const size = canvas.clientWidth;
      const ratio = window.devicePixelRatio || 1;
      if (canvas.width !== Math.round(size * ratio)) canvas.width = canvas.height = Math.round(size * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, size, size);

      const c = size / 2;
      const R = size * 0.42;
      const turn = (55 + 45 * Math.sin(time * 0.00025)) * RAD;
      const tilt = 18 * RAD;
      const project = ([x, y, z], lift = 1) => {
        const x1 = x * Math.cos(turn) - z * Math.sin(turn);
        const z1 = x * Math.sin(turn) + z * Math.cos(turn);
        const y2 = y * Math.cos(tilt) - z1 * Math.sin(tilt);
        const z2 = y * Math.sin(tilt) + z1 * Math.cos(tilt);
        return [c + x1 * R * lift, c - y2 * R * lift, z2];
      };
      const circle = (x, y, r, color) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      };

      circle(c, c, R, "#DDF1F1");
      DOTS.forEach((dot) => {
        const [x, y, z] = project(dot);
        if (z > 0) circle(x, y, 1 + z, `rgba(9,118,123,${0.2 + z * 0.55})`);
      });

      const a = vec(INDIA);
      PLACES.forEach((place, n) => {
        const b = vec(place);
        const angle = Math.acos(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]);
        const at = (t) => {
          const p = a.map((v, k) => (Math.sin((1 - t) * angle) * v + Math.sin(t * angle) * b[k]) / Math.sin(angle));
          return project(p, 1 + 0.16 * Math.sin(Math.PI * t));
        };
        ctx.strokeStyle = "#E3A02C";
        ctx.lineWidth = 2;
        ctx.beginPath();
        let pen = false;
        for (let i = 0; i <= 50; i += 1) {
          const [x, y, z] = at(i / 50);
          if (z <= 0) pen = false;
          else if (pen) ctx.lineTo(x, y);
          else { ctx.moveTo(x, y); pen = true; }
        }
        ctx.stroke();
        const [mx, my, mz] = at((time * 0.00025 + n / PLACES.length) % 1);
        if (mz > 0) circle(mx, my, 4, "#0B2045");
        const [ex, ey, ez] = project(b);
        if (ez > 0) circle(ex, ey, 5, "#E3A02C");
      });

      const [ix, iy, iz] = project(a);
      if (iz > 0) {
        circle(ix, iy, 7, "#0B2045");
        ctx.font = "700 13px sans-serif";
        ctx.fillText("India", ix + 11, iy + 4);
      }
      if (!still) frame = requestAnimationFrame(draw);
    };

    frame = requestAnimationFrame(draw);
    window.addEventListener("resize", redraw);
    function redraw() { if (still) frame = requestAnimationFrame(draw); }
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", redraw);
    };
  }, []);

  return <canvas ref={ref} className="hh-globe" role="img" aria-label="Globe showing routes from India to other countries" />;
}

function Count({ to, suffix = "" }) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let frame;
    let start;
    const step = (now) => {
      start ??= now;
      const t = Math.min((now - start) / 1400, 1);
      setValue(Math.round(to * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [to]);
  return <strong>{value}{suffix}</strong>;
}

export default function HomeHero() {
  const navigate = useNavigate();

  const search = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    new FormData(e.target).forEach((value, key) => {
      if (value.trim()) params.set(key, value.trim());
    });
    navigate(`/current-openings?${params}`);
  };

  return (
    <section id="home" className="page-slide hh">
      <div className="hh-wrap">
        <div>
          <p className="hh-tag">Global & Pan-India recruitment</p>
          <h1>
            <span>Your next big move</span>
            <span>
              <em>starts here.</em>
            </span>
          </h1>
          <p className="hh-text">International and domestic recruitment across 40+ industries, for job seekers building careers and employers hiring verified talent.</p>
          <div className="hh-actions">
            <button type="button" className="hh-main" onClick={() => navigate("/current-openings")}>
              Explore open roles <ArrowRight size={17} />
            </button>
            <button type="button" className="hh-alt" onClick={() => navigate("/employers")}>Hire with RAGAS</button>
          </div>
        </div>

        <div className="hh-visual">
          <Globe />
          <span className="hh-chip one">Gulf</span>
          <span className="hh-chip two">Europe</span>
          <span className="hh-chip three">Australia</span>
        </div>
      </div>

      <form className="hh-search" onSubmit={search}>
        <label><BriefcaseBusiness size={18} /><input name="keyword" placeholder="Job title or keyword" aria-label="Job title or keyword" /></label>
        <label><MapPin size={18} /><input name="location" placeholder="Country or location" aria-label="Country or location" /></label>
        <label><Building2 size={18} /><input name="industry" placeholder="Industry" aria-label="Industry" /></label>
        <button type="submit" className="hh-main"><Search size={17} /> Search jobs</button>
      </form>

      <div className="hh-stats">
        <div><Count to={40} suffix="+" /><span>Industries</span></div>
        <div><Count to={18} /><span>Countries served</span></div>
        <div><Count to={1000} suffix="+" /><span>Successful placements</span></div>
      </div>
    </section>
  );
}
