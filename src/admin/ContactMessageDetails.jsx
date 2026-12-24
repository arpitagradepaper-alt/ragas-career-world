import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Mail, Phone, MessageCircle, Copy } from "lucide-react";
import "./Applications.css";

const API = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/contact`;
const card = { marginTop: 16, padding: 20, border: "1px solid #cfe6da", borderRadius: 16, background: "#fff" };
const grid = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 };
const box = { padding: "12px 14px", borderRadius: 12, background: "#eaf5ef", overflowWrap: "anywhere" };

export default function ContactMessageDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const back = () => navigate("/admin/contact-messages");

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`${API}/${id}`, { headers: { Authorization: `Bearer ${localStorage.getItem("ragasAdminToken") || ""}` } });
        const json = await res.json();
        if (!res.ok || !json.success) throw new Error(json.message || "Unable to fetch contact details.");
        setData(json.data);
      } catch (e) {
        setError(e.message);
      }
    };
    load();
  }, [id]);

  if (error) return <div className="ax"><div className="ax-error">{error}</div><div className="ax-pages"><button type="button" onClick={back}>Back to Messages</button></div></div>;
  if (!data) return <div className="ax">{[1, 2, 3].map((i) => <div key={i} className="ax-skeleton" />)}</div>;

  const digits = String(data.phone || "").replace(/\D/g, "");
  const whatsapp = digits.length === 10 ? `91${digits}` : digits;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(data.email);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="ax">
      <header className="ax-hero">
        <div><h2>{data.name || "Visitor"}</h2><p>Received {data.createdAt ? new Date(data.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "-"}</p></div>
        <div className="ax-actions">
          <button type="button" onClick={back}><ArrowLeft size={16} /> Back to Messages</button>
        </div>
      </header>

      <section style={card}>
        <div style={grid}>
          {[["Email", data.email], ["Phone", data.phone], ["Company", data.company]].map(([label, value]) => (
            <div key={label} style={box}><small style={{ color: "#6b7c75" }}>{label}</small><div><b>{value || "-"}</b></div></div>
          ))}
        </div>
      </section>

      <section style={card}>
        <b>Message</b>
        <div style={{ ...box, marginTop: 10, minHeight: 120, whiteSpace: "pre-wrap", lineHeight: 1.7 }}>{data.message || "No message provided."}</div>
      </section>

      <div className="ax-actions" style={{ justifyContent: "flex-end", marginTop: 16 }}>
        {data.email && <button type="button" onClick={copy}><Copy size={16} /> {copied ? "Copied" : "Copy Email"}</button>}
        {digits && <button type="button" onClick={() => { window.location.href = `tel:${data.phone}`; }}><Phone size={16} /> Call</button>}
        {digits && <button type="button" onClick={() => window.open(`https://wa.me/${whatsapp}`, "_blank", "noopener")}><MessageCircle size={16} /> WhatsApp</button>}
        {data.email && <button type="button" style={{ background: "#09452e", color: "#fff" }} onClick={() => { window.location.href = `mailto:${data.email}`; }}><Mail size={16} /> Reply by Email</button>}
      </div>
    </div>
  );
}