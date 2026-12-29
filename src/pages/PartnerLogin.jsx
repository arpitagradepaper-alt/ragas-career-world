import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./EmployeeLogin.css";
import { Mail, Lock, ArrowRight, UserRound } from "lucide-react";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const API_URL = `${API_BASE_URL}/api/auth/partner`;

function PartnerLogin() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!formData.email || !formData.password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Partner login failed."
        );
      }

      /* -----------------------------------------
         SAVE LOGIN DATA
      ----------------------------------------- */

      localStorage.setItem(
        "ragasPartnerToken",
        data.token
      );

      localStorage.setItem(
        "ragasPartnerLoggedIn",
        "true"
      );

      localStorage.setItem(
        "ragasPartner",
        JSON.stringify(data.partner)
      );

      /* -----------------------------------------
         GO TO PARTNER DASHBOARD
      ----------------------------------------- */

      navigate("/partner-dashboard");
    } catch (error) {
      console.error("Partner login error:", error);

      setError(
        error.message ||
          "Unable to login. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="employee-login-page">
      <div className="employee-login-container">
        <section className="employee-login-info">
          <div className="employee-login-brand">
            <div><strong>RAGAS</strong><span>CAREER WORLD</span></div>
          </div>
          <div className="employee-login-info-content">
            <p className="employee-login-eyebrow">PARTNER PORTAL</p>
            <h1>Welcome to your<span> Partner Workspace</span></h1>
            <p>Login to access your RAGAS Career World Partner Dashboard.</p>
          </div>
          <div className="employee-login-footer-note">
            <UserRound size={16} />
            <span>Partner access is for registered partners.</span>
          </div>
        </section>

        <section className="employee-login-card">
          <div className="employee-login-card-heading">
            <div className="employee-login-icon"><UserRound size={20} /></div>
            <p>PARTNER LOGIN</p>
            <h2>Sign in to your account</h2>
            <span>Use your registered email and password.</span>
          </div>

          {error && <div className="employee-login-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="employee-login-form-group">
              <label htmlFor="email">Email Address</label>
              <div className="employee-login-input">
                <Mail size={17} />
                <input id="email" type="email" name="email" value={formData.email} onChange={handleChange} placeholder="Enter your registered email" autoComplete="email" />
              </div>
            </div>
            <div className="employee-login-form-group">
              <label htmlFor="password">Password</label>
              <div className="employee-login-input">
                <Lock size={17} />
                <input id="password" type="password" name="password" value={formData.password} onChange={handleChange} placeholder="Enter your password" autoComplete="current-password" />
              </div>
            </div>
            <button type="submit" className="employee-login-button" disabled={loading}>
              {loading ? "Signing in..." : <>Sign In <ArrowRight size={17} /></>}
            </button>
          </form>

          <button type="button" className="employee-login-back" onClick={() => navigate("/partner-with-us")}>
            Not a partner yet? Partner With Us
          </button>
          <button type="button" className="employee-login-back" onClick={() => navigate("/")}>
            Back to website
          </button>
        </section>
      </div>
    </main>
  );
}

export default PartnerLogin;