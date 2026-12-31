import { useState } from "react";
import { MapPin, Mail, MessageCircle, Send } from "lucide-react";
import "./ContactNew.css";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const address = "1885, Ground Floor, South End C Cross Road, 28th Main Road, E End B Main Rd, near Kabab Magic, Jayanagara 11th Block, Jayanagar, Bengaluru, Karnataka 560041";
const empty = { name: "", email: "", phone: "", message: "" };

function Contact() {
  const [formData, setFormData] = useState(empty);
  const [status, setStatus] = useState("");

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("Sending...");
    try {
      const response = await fetch(`${API_BASE_URL}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (data.success) {
        setStatus("Message sent successfully!");
        setFormData(empty);
      } else {
        setStatus(data.message || "Something went wrong.");
      }
    } catch (error) {
      console.error(error);
      setStatus("Unable to connect to server.");
    }
  };

  const field = (name, label, type = "text", required = true) => (
    <label>{label}<input type={type} name={name} value={formData[name]} onChange={handleChange} required={required} /></label>
  );

  return (
    <main className="ct">
      <header>
        <p className="ct-tag">GET IN TOUCH</p>
        <h1>Contact <span>Us</span></h1>
        <p>Send us a message and our team will get back to you.</p>
      </header>

      <div className="ct-cards">
        <a href={`https://www.google.com/maps?q=${encodeURIComponent(address)}`} target="_blank" rel="noreferrer"><MapPin /><strong>Visit Us</strong><span>Jayanagar, Bengaluru</span></a>
        <a href="mailto:hr@ragascarrerworld.com"><Mail /><strong>Email Us</strong><span>hr@ragascarrerworld.com</span></a>
        <a href="https://wa.me/919999999999" target="_blank" rel="noreferrer"><MessageCircle /><strong>WhatsApp</strong><span>Chat with our team</span></a>
      </div>

      <div className="ct-main">
        <form onSubmit={handleSubmit}>
          <h2>Send a Message</h2>
          {field("name", "Full Name")}
          {field("email", "Email Address", "email")}
          {field("phone", "Phone Number", "tel", false)}
          <label>Message<textarea name="message" rows="5" value={formData.message} onChange={handleChange} required /></label>
          <button type="submit">Send Message <Send size={17} /></button>
          {status && <p className="ct-status" role="status">{status}</p>}
        </form>

        <div className="ct-map">
          <iframe src={`https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`} title="RAGAS CAREER WORLD Office Location" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          <p><strong>RAGAS CAREER WORLD</strong>{address}</p>
        </div>
      </div>
    </main>
  );
}

export default Contact;
