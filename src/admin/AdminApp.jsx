import { LayoutDashboard, FileText, Briefcase, Users, Menu } from "lucide-react";
import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import logo from "../assets/ragas-logo-new.png";
import "./AdminApp.css";

const tabs = [["/admin", <LayoutDashboard size={20} />, "Home"], ["/admin/applications", <FileText size={20} />, "Apps"], ["/admin/jobs", <Briefcase size={20} />, "Jobs"], ["/admin/candidates", <Users size={20} />, "People"]];
const more = [["/admin/resumes", "Resumes"], ["/admin/employers", "Agents"], ["/admin/partners", "Partners"], ["/admin/contact-messages", "Contact Messages"], ["/", "View Website"]];

export default function AdminApp({ onLogout }) {
  const [splash, setSplash] = useState(() => sessionStorage.getItem("ragasSplash") !== localStorage.getItem("ragasAdminToken"));
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!splash) return;
    const timer = setTimeout(() => {
      sessionStorage.setItem("ragasSplash", localStorage.getItem("ragasAdminToken"));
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
          {more.map(([to, label]) => <NavLink key={to} to={to} end>{label}</NavLink>)}
          <button type="button" onClick={onLogout}>Logout</button>
        </div>
      )}
      <nav className="ra-bar">
        {tabs.map(([to, icon, label]) => <NavLink key={to} to={to} end={to === "/admin"}><i>{icon}</i>{label}</NavLink>)}
        <button type="button" className={open ? "active" : ""} onClick={() => setOpen(!open)}><i><Menu size={20} /></i>More</button>
      </nav>
    </>
  );
}