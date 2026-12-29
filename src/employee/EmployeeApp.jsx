import { LayoutDashboard, PlusCircle, Briefcase, FileText, Menu } from "lucide-react";
import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import logo from "../assets/ragas-logo-new.png";
import "../admin/AdminApp.css";
import "./employee-theme.css";

const base = "/employee-dashboard";
const tabs = [[base, LayoutDashboard, "Home"], [`${base}/post-job`, PlusCircle, "Post"], [`${base}/jobs`, Briefcase, "Jobs"], [`${base}/applications`, FileText, "Apps"]];

export default function EmployeeApp() {
  const [splash, setSplash] = useState(() => !sessionStorage.getItem("ragasAgentSplash"));
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!splash) return;
    const timer = setTimeout(() => {
      sessionStorage.setItem("ragasAgentSplash", "1");
      setSplash(false);
    }, 2500);
    return () => clearTimeout(timer);
  }, [splash]);

  const logout = () => {
    ["ragasEmployee", "ragasEmployeeToken", "ragasEmployeeLoggedIn", "ragasUserRole"].forEach((k) => localStorage.removeItem(k));
    navigate("/employee-login", { replace: true });
  };

  return (
    <>
      {splash && <div className="ra-splash"><img src={logo} alt="RAGAS Career World" /><span /></div>}
      {open && <div className="ra-shade" onClick={() => setOpen(false)} />}
      {open && (
        <div className="ra-sheet">
          <NavLink to={`${base}/candidates`}>Candidates</NavLink>
          <NavLink to={`${base}/profile`}>My Profile</NavLink>
          <NavLink to="/">View Website</NavLink>
          <button type="button" onClick={logout}>Logout</button>
        </div>
      )}
      <nav className="ra-bar">
        {tabs.map(([to, Icon, label]) => <NavLink key={to} to={to} end={to === base}><i><Icon size={20} /></i>{label}</NavLink>)}
        <button type="button" className={open ? "active" : ""} onClick={() => setOpen(!open)}><i><Menu size={20} /></i>More</button>
      </nav>
    </>
  );
}
