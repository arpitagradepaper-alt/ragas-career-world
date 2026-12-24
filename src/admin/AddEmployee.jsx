import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import "./Applications.css";
import "./AgentForm.css";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

const AddEmployee = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    department: "",
    designation: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const name = formData.name.trim();
    const email = formData.email.trim().toLowerCase();
    const phone = formData.phone.trim();
    const department = formData.department.trim();
    const designation = formData.designation.trim();
    const password = formData.password;

    if (
      !name ||
      !email ||
      !phone ||
      !department ||
      !designation ||
      !password
    ) {
      setError("Please fill in all fields.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    try {
      setLoading(true);

      const token = localStorage.getItem("ragasAdminToken");

      const response = await fetch(
        `${API_BASE_URL}/api/employees`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token || ""}`,
          },
          body: JSON.stringify({
            name,
            email,
            phone,
            department,
            designation,
            password,
          }),
        }
      );

      const contentType =
        response.headers.get("content-type") || "";

      const data = contentType.includes("application/json")
        ? await response.json()
        : null;

      console.log("Create employee response:", data);

      if (!response.ok || !data?.success) {
        throw new Error(
          data?.message || "Unable to create employee."
        );
      }

      setSuccess("Employee created successfully.");

      setFormData({
        name: "",
        email: "",
        phone: "",
        department: "",
        designation: "",
        password: "",
      });

      setTimeout(() => {
        navigate("/admin/employers");
      }, 700);
    } catch (err) {
      console.error("Create employee error:", err);

      setError(
        err.message || "Unable to connect to the server."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ax af">
      <header className="ax-hero">
        <div><h2>Add Agent</h2><p>Create login details for a new agent.</p></div>
        <div className="ax-actions">
          <button type="button" onClick={() => navigate("/admin/employers")}>&larr; Back to Agents</button>
        </div>
      </header>

      <form onSubmit={handleSubmit}>
        {[
          ["Personal details", [["name", "Full name", "text", "Enter agent name"], ["email", "Email address", "email", "name@example.com"], ["phone", "Phone number", "tel", "Enter phone number"]]],
          ["Work and login", [["department", "Department", "text", "e.g. Recruitment, HR, IT"], ["designation", "Designation", "text", "e.g. Recruitment Executive"], ["password", "Password", "password", "At least 6 characters"]]],
        ].map(([title, fields]) => (
          <section className="af-card" key={title}>
            <h3>{title}</h3>
            <div className="af-grid">
              {fields.map(([key, label, type, hint]) => (
                <label key={key}>
                  <span>{label}</span>
                  <div className="af-field">
                    <input name={key} type={key === "password" && showPassword ? "text" : type} placeholder={hint} value={formData[key]} onChange={handleChange} disabled={loading} autoComplete={key === "password" ? "new-password" : "off"} />
                    {key === "password" && (
                      <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? "Hide password" : "Show password"}>
                        {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                    )}
                  </div>
                </label>
              ))}
            </div>
          </section>
        ))}

        {error && <div className="ax-error">{error}</div>}
        {success && <div className="af-ok">{success}</div>}

        <div className="af-actions">
          <button type="button" onClick={() => navigate("/admin/employers")} disabled={loading}>Cancel</button>
          <button type="submit" className="af-main" disabled={loading}>{loading ? "Creating..." : "Create Agent"}</button>
        </div>
      </form>
    </div>
  );
};
export default AddEmployee;