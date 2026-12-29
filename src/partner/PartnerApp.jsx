import { LayoutDashboard, PlusCircle, Briefcase, FileText, Menu } from "lucide-react";
import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import logo from "../assets/ragas-logo-new.png";
import "../admin/AdminApp.css";

const base = "/partner-dashboard";
const tabs = [[base, LayoutDashboard, "Home"], [`${base}/post-job`, PlusCircle, "Post"], [`${base}/jobs`, Briefcase, "Jobs"], [`${base}/applications`, FileText, "Apps"]];

export default function PartnerApp({ onLogout }) {
  const [splash, setSplash] = useState(() => !sessionStorage.getItem("ragasPartnerSplash"));
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!splash) return;
    const timer = setTimeout(() => {
      sessionStorage.setItem("ragasPartnerSplash", "1");
      setSplash(false);
    }, 2500);
    return () => clearTimeout(timer);
  }, [splash]);

  return (
    <>
      {splash && <div className="ra-splash"><img src={logo} alt="RAGAS Career World" /><span /></div>}
      {open && <div className="ra-shade" onClick={() => setOpen(false)} />}
      {open && (
        <div className="ra-sheet">
          <NavLink to={`${base}/profile`}>My Profile</NavLink>
          <NavLink to="/">View Website</NavLink>
          <button type="button" onClick={onLogout}>Logout</button>
        </div>
      )}
      <nav className="ra-bar">
        {tabs.map(([to, Icon, label]) => <NavLink key={to} to={to} end={to === base}><i><Icon size={20} /></i>{label}</NavLink>)}
        <button type="button" className={open ? "active" : ""} onClick={() => setOpen(!open)}><i><Menu size={20} /></i>More</button>
      </nav>
    </>
  );
}
