import { useEffect, useState } from "react";

const BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function useAppCounts() {
  const [count, setCount] = useState(() => () => "...");
  useEffect(() => {
    fetch(`${BASE}/api/partners/applications`, { headers: { Authorization: `Bearer ${localStorage.getItem("ragasPartnerToken") || ""}` } })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok || !json.success) throw new Error();
        const map = {};
        (json.data || []).forEach((a) => {
          const key = String(a.jobId?._id || a.jobId);
          map[key] = (map[key] || 0) + 1;
        });
        setCount(() => (jobId) => map[String(jobId)] || 0);
      })
      .catch(() => setCount(() => () => "-"));
  }, []);
  return count;
}
