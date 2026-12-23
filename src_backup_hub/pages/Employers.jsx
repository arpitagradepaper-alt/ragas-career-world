import { useNavigate } from "react-router-dom";
import "./AgentSplit.css";

const benefits = [
  ["Verified talent", "Access qualified professionals aligned with your requirements."],
  ["Smart hiring", "Streamline candidate sourcing, screening and selection."],
  ["Expert support", "Recruitment support for specialised hiring requirements."],
];

function Employers() {
  const navigate = useNavigate();
  return (
    <div className="ag">
      <div className="ag-left">
        <p className="ag-tag">For agents</p>
        <h2>Hiring that moves <span>business forward.</span></h2>
        <p>Connect your company with qualified, verified talent.</p>
        <button type="button" onClick={() => navigate("/employee-login")}>Login as agent &#8599;</button>
        <p className="ag-small">Ragas Agents ecosystem</p>
      </div>
      <div className="ag-right">
        <ul>
          {benefits.map(([title, text]) => (
            <li key={title}><i>&#10003;</i><div><h3>{title}</h3><p>{text}</p></div></li>
          ))}
        </ul>
        <p className="ag-small">People &bull; Business &bull; Opportunity</p>
      </div>
    </div>
  );
}

export default Employers;
