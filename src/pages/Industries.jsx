import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Laptop,
  Code,
  BarChart3,
  Landmark,
  Shield,
  Briefcase,
  Plane,
  Car,
  House,
  Heart,
  FlaskConical,
  Fuel,
  Zap,
  Building2,
  Factory,
  Truck,
  Warehouse,
  ShoppingBag,
  Radio,
  GraduationCap,
  Settings,
  Users,
  Megaphone,
  TrendingUp,
  ClipboardList,
  Calculator,
  Scale,
  Lock,
  Wrench,
  Home,
  Pickaxe,
  Ship,
  Leaf,
  Utensils,
  Package,
  Globe,
  HardHat,
  UserCheck,
  BarChart
} from "lucide-react";

import "./Industries.css";

const industries = [
  ["Information Technology (IT)", Laptop],
  ["Software Development", Code],
  ["AI & Data Science", BarChart3],
  ["Banking & Financial Services", Landmark],
  ["Insurance", Shield],
  ["BPO & KPO", Briefcase],
  ["Aviation & Airports", Plane],
  ["Airlines & Ground Handling", Plane],

  ["Hospitality & Hotels", House],
  ["Healthcare & Hospitals", Heart],
  ["Pharmaceuticals", FlaskConical],
  ["Oil & Gas", Fuel],
  ["Power Plant & Energy", Zap],
  ["Construction & Infrastructure", Building2],
  ["Manufacturing", Factory],
  ["Automobile Industry", Car],

  ["Logistics & Supply Chain", Truck],
  ["Warehousing", Warehouse],
  ["Retail & E-commerce", ShoppingBag],
  ["Telecommunications", Radio],
  ["Education", GraduationCap],
  ["Engineering", Settings],
  ["Human Resources", Users],
  ["Sales & Marketing", Megaphone],

  ["Business Development", TrendingUp],
  ["Administration", ClipboardList],
  ["Finance & Accounts", Calculator],
  ["Legal", Scale],
  ["Security Services", Lock],
  ["Facility Management", Wrench],
  ["Real Estate", Home],
  ["Mining", Pickaxe],

  ["Marine & Shipping", Ship],
  ["Agriculture", Leaf],
  ["Food Processing", Utensils],
  ["FMCG", Package],
  ["Government & Public Sector", Landmark],
  ["Overseas Skilled & Unskilled Jobs", Globe],
  ["Blue & White Collar Recruitment", HardHat],
  ["Executive & Leadership Hiring", UserCheck],
];

const groups = {
  "All": [0, 40],
  "Tech & Finance": [0, 6],
  "Travel, Health & Energy": [6, 13],
  "Industry & Trade": [13, 20],
  "Corporate Roles": [20, 30],
  "More Sectors": [30, 40],
};

export default function Industries() {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("All");
  const list = industries
    .slice(...groups[group])
    .filter(([title]) => title.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <main className="ind">
      <section className="ind-hero">
        <p>40+ VERTICALS</p>
        <h1>Industries We <span>Serve</span></h1>
        <p className="ind-sub">Find your sector and explore current openings.</p>
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)}
          placeholder="Search industry..." aria-label="Search industry" />
      </section>
      <div className="ind-chips">
        {Object.keys(groups).map((name) => (
          <button key={name} type="button" className={name === group ? "active" : ""}
            onClick={() => setGroup(name)}>{name}</button>
        ))}
      </div>
      <div className="ind-grid">
        {list.map(([title, Icon]) => (
          <Link to="/current-openings" className="ind-card" key={title}>
            <span className="ind-icon"><Icon size={24} /></span>
            <strong>{title}</strong>
            <small>View openings &rarr;</small>
          </Link>
        ))}
      </div>
      {list.length === 0 && <p className="ind-empty">No industry found. Try another word or select All.</p>}
    </main>
  );
}