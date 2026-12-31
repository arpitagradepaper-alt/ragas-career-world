import { useState } from "react";
import { MapPin, Mail, MessageCircle, Send } from "lucide-react";
import "./ContactNew.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const address = "1885, Ground Floor, South End C Cross Road, 28th Main Road, E End B Main Rd, near Kabab Magic, Jayanagara 11th Block, Jayanagar, Bengaluru, Karnataka 560041";
const mail = "hr@ragascarrerworld.com";
const whatsapp = "https://wa.me/919999999999";
const map = `https://www.google.com/maps?q=${encodeURIComponent(address)}`;
const roles = ["Job seeker", "Agent", "Company"];
const empty = { name: "", email: "", phone: "", message: "" };

function Contact() {
  const [form, setForm] = useState(empty);
  const [role, setRole] = useState("Job seeker");
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSending(true);
    setStatus("");
    try {
      const response = await fetch(`${API}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, message: `[${role}] ${form.message}` }),
      });
      const data = await response.json();
      if (data.success) {
        setStatus("Message sent successfully!");
        setForm(empty);
      } else {
        setStatus(data.message || "Something went wrong.");
      }
    } catch {
      setStatus("Unable to connect to server.");
    }
    setSending(false);
  };

  const field = (name, label, type = "text", required = true) => (
    <label>{label}<input type={type} name={name} value={form[name]} onChange={change} required={required} /></label>
  );

  return (
    <main className="ct">
      <header>
        <p className="ct-tag">GET IN TOUCH</p>
        <h1>Contact <span>Us</span></h1>
        <p>Send us a message and our team will get back to you.</p>
      </header>

      <div className="ct-card">
        <aside>
          <h2>Contact details</h2>
          <a href={map} target="_blank" rel="noreferrer"><MapPin /><span><b>Visit us</b>{address}</span></a>
          <a href={`mailto:${mail}`}><Mail /><span><b>Email us</b>{mail}</span></a>
          <a className="ct-wa" href={whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={18} /> Chat on WhatsApp</a>
        </aside>

        <form onSubmit={submit}>
          <h2>Send a message</h2>
          <div className="ct-roles">
            <em>I am:</em>
            {roles.map((name) => <button key={name} type="button" className={role === name ? "on" : ""} onClick={() => setRole(name)}>{name}</button>)}
          </div>
          <div className="ct-row">
            {field("name", "Full name")}
            {field("email", "Email address", "email")}
          </div>
          {field("phone", "Phone number", "tel", false)}
          <label>Message<textarea name="message" rows="5" value={form.message} onChange={change} required /></label>
          <button type="submit" className="ct-send" disabled={sending}>{sending ? "Sending..." : "Send message"} <Send size={17} /></button>
          {status && <p className="ct-status" role="status">{status}</p>}
        </form>
      </div>

      <iframe className="ct-map" src={`${map}&output=embed`} title="RAGAS CAREER WORLD office location" loading="lazy" />
    </main>
  );
}

export default Contact;
