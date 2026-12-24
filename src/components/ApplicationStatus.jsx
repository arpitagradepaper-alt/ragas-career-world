import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import {
  CheckCircle2,
  Eye,
  Award,
  Calendar,
  XCircle,
  CheckCircle,
  ArrowLeft,
  Briefcase,
  Loader2,
} from "lucide-react";

import "./ApplicationStatus.css";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

export function ApplicationStatus() {
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  /* =====================================================
     GET COMPANY NAME
  ===================================================== */

  const getCompanyName = (app) => {
    /*
      IMPORTANT:
      DO NOT use app.currentCompany here.

      currentCompany = candidate's current company
      companyName = company whose job candidate applied for
    */

    const companyName =
      app?.companyName ||
      app?.company?.companyName ||
      app?.company?.name ||
      app?.employerName ||
      app?.employer?.companyName ||
      app?.employer?.name ||
      app?.job?.companyName ||
      app?.job?.company?.companyName ||
      app?.job?.company?.name ||
      app?.job?.employerName ||
      app?.jobDetails?.companyName ||
      app?.jobDetails?.company?.companyName ||
      app?.jobDetails?.company?.name ||
      "";

    return String(companyName).trim();
  };

  /* =====================================================
     GET LOCATION
  ===================================================== */

  const getJobLocation = (app) => {
    return (
      app?.jobLocation ||
      app?.location ||
      app?.job?.location ||
      app?.job?.jobLocation ||
      app?.jobDetails?.location ||
      app?.currentLocation ||
      ""
    );
  };

  /* =====================================================
     FETCH APPLICATIONS
  ===================================================== */

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        /* ===============================================
           GET SAVED USER
        =============================================== */

        const savedUser =
          localStorage.getItem("ragasUser") ||
          sessionStorage.getItem("ragasUser");

        /* ===============================================
           GET TOKEN
        =============================================== */

        const token =
          localStorage.getItem("ragasUserToken") ||
          sessionStorage.getItem("ragasUserToken");

        /* ===============================================
           AUTH CHECK
        =============================================== */

        if (!savedUser || !token) {
          setLoading(false);
          setError("Authentication required.");

          setTimeout(() => {
            navigate("/user-login");
          }, 1200);

          return;
        }

        /* ===============================================
           PARSE USER
        =============================================== */

        let user;

        try {
          user = JSON.parse(savedUser);
        } catch (parseError) {
          console.error(
            "Invalid saved user data:",
            parseError
          );

          localStorage.removeItem("ragasUser");
          sessionStorage.removeItem("ragasUser");

          setLoading(false);

          setError(
            "Your login session is invalid. Please log in again."
          );

          setTimeout(() => {
            navigate("/user-login");
          }, 1200);

          return;
        }

        /* ===============================================
           USER EMAIL
        =============================================== */

        const userEmail = String(user?.email || "")
          .trim()
          .toLowerCase();

        if (!userEmail) {
          setLoading(false);

          setError(
            "User email not found. Please log in again."
          );

          setTimeout(() => {
            navigate("/user-login");
          }, 1200);

          return;
        }

        /* ===============================================
           API REQUEST
        =============================================== */

        const response = await fetch(
          `${API_BASE_URL}/api/applications/candidate?email=${encodeURIComponent(
            userEmail
          )}`,
          {
            method: "GET",

            headers: {
              Accept: "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );

        /* ===============================================
           CHECK CONTENT TYPE
        =============================================== */

        const contentType =
          response.headers.get("content-type") || "";

        if (!contentType.includes("application/json")) {
          throw new Error(
            "Invalid server response. Please check the API connection."
          );
        }

        /* ===============================================
           RESPONSE
        =============================================== */

        const data = await response.json();

        console.log(
          "===================================="
        );

        console.log(
          "APPLICATION STATUS API RESPONSE"
        );

        console.log(
          "Candidate:",
          userEmail
        );

        console.log(
          "API URL:",
          `${API_BASE_URL}/api/applications/candidate`
        );

        console.log(
          "Response:",
          data
        );

        /* ===============================================
           DEBUG APPLICATION DATA
        =============================================== */

        if (Array.isArray(data?.data)) {
          data.data.forEach((app) => {
            console.log(
              "APPLICATION DETAILS:",
              {
                id: app?._id,

                jobTitle:
                  app?.jobTitle,

                status:
                  app?.status,

                email:
                  app?.email,

                /* JOB COMPANY */

                companyName:
                  app?.companyName,

                company:
                  app?.company,

                employerName:
                  app?.employerName,

                employer:
                  app?.employer,

                job:
                  app?.job,

                jobDetails:
                  app?.jobDetails,

                /* CANDIDATE COMPANY */

                currentCompany:
                  app?.currentCompany,
              }
            );

            console.log(
              "JOB COMPANY USED:",
              getCompanyName(app)
            );
          });
        }

        console.log(
          "===================================="
        );

        /* ===============================================
           AUTH ERROR
        =============================================== */

        if (
          response.status === 401 ||
          response.status === 403
        ) {
          localStorage.removeItem(
            "ragasUserToken"
          );

          sessionStorage.removeItem(
            "ragasUserToken"
          );

          setError(
            "Your login session has expired. Please log in again."
          );

          setTimeout(() => {
            navigate("/user-login");
          }, 1200);

          return;
        }

        /* ===============================================
           API ERROR
        =============================================== */

        if (!response.ok || !data.success) {
          setError(
            data.message ||
              "Failed to load application status."
          );

          return;
        }

        /* ===============================================
           APPLICATION DATA
        =============================================== */

        const applicationData =
          Array.isArray(data.data)
            ? data.data
            : [];

        setApplications(applicationData);

      } catch (err) {
        console.error(
          "Application status fetch error:",
          err
        );

        setError(
          err?.message ||
            "Something went wrong connecting to the server."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, [navigate]);

  /* =====================================================
     NORMALIZE STATUS
  ===================================================== */

  const normalizeStatus = (status) => {
    return String(status || "Applied")
      .trim()
      .toLowerCase();
  };

  /* =====================================================
     STATUS STAGES
  ===================================================== */

  const getStageFlags = (status) => {
    const s = normalizeStatus(status);

    const isRejected =
      s === "rejected";

    const isSelected =
      s === "selected";

    const isShortlisted =
      s === "shortlisted" ||
      s === "interview" ||
      s === "selected";

    const isInterview =
      s === "interview" ||
      s === "selected";

    const isUnderReview = [
      "under review",
      "shortlisted",
      "interview",
      "selected",
      "rejected",
    ].includes(s);

    return {
      applied: true,

      viewed: isUnderReview,

      shortlisted:
        isShortlisted,

      interview:
        isInterview,

      selected:
        isSelected,

      rejected:
        isRejected,
    };
  };

  /* =====================================================
     LOADING
  ===================================================== */

  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const steps = ["Applied", "Shortlisted", "Interview", "Selected"];
  const stage = (app) => {
    const s = normalizeStatus(app.status);
    if (s.includes("reject")) return "Rejected";
    if (s.includes("select") || s.includes("hired")) return "Selected";
    if (s.includes("interview")) return "Interview";
    if (s.includes("shortlist")) return "Shortlisted";
    return "Applied";
  };
  const titleOf = (app) => app.jobTitle || app.job?.jobTitle || app.jobDetails?.jobTitle || "Job Application";
  const shown = applications.filter((app) =>
    (filter === "All" || stage(app) === filter) &&
    (titleOf(app) + " " + getCompanyName(app)).toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <main className="ta">
      <header className="ta-hero">
        <h1>Track Your <span>Applications</span></h1>
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search job title or company" aria-label="Search applications" />
      </header>
      {loading && <p className="ta-empty">Loading your applications...</p>}
      {!loading && error && <p className="ta-empty ta-error">{String(error)}</p>}
      {!loading && !error && (
        <>
          <div className="ta-stats">
            {["All", ...steps, "Rejected"].map((name) => (
              <button type="button" key={name} className={filter === name ? "active" : ""} onClick={() => setFilter(name)}>
                <strong>{name === "All" ? applications.length : applications.filter((app) => stage(app) === name).length}</strong>
                {name === "All" ? "Total" : name}
              </button>
            ))}
          </div>
          {shown.map((app, index) => {
            const current = stage(app);
            return (
              <article className="ta-card" key={app._id || index}>
                <div className="ta-top">
                  <div>
                    <h2>{titleOf(app)}</h2>
                    <p>{[getCompanyName(app), getJobLocation(app)].filter(Boolean).join(" \u2022 ")}</p>
                    {app.createdAt && <small>Applied on {new Date(app.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</small>}
                  </div>
                  <span className={"ta-badge " + current.toLowerCase()}>{app.status || "Applied"}</span>
                </div>
                {current === "Rejected" ? (
                  <p className="ta-rejected">This application was not selected. Keep exploring other openings.</p>
                ) : (
                  <ol className="ta-steps">
                    {steps.map((step, i) => <li key={step} className={i <= steps.indexOf(current) ? "done" : ""}>{step}</li>)}
                  </ol>
                )}
              </article>
            );
          })}
          {shown.length === 0 && (
            <div className="ta-empty">
              <p>{applications.length ? "No matching applications." : "You have no applications yet."}</p>
              <button type="button" onClick={() => navigate("/current-openings")}>Browse Jobs</button>
            </div>
          )}
        </>
      )}
    </main>
  );
}

export default ApplicationStatus;