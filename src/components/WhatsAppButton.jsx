import { FaWhatsapp } from "react-icons/fa";
import "./WhatsAppButton.css";

export default function WhatsAppButton() {
  const message = encodeURIComponent("Hello RAGAS Career World, I need help.");

  return (
    <a
      className="whatsapp-float"
      href={`https://wa.me/919999999999?text=${message}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
    >
      <FaWhatsapp />
    </a>
  );
}