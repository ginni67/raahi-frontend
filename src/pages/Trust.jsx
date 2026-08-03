import { useState, useEffect } from "react";
import api from "../api/api";

function Trust() {
  const [profile, setProfile] = useState(null);
  const [communityRef, setCommunityRef] = useState("");
  const [message, setMessage] = useState("");

  const user = JSON.parse(localStorage.getItem("raahi_user") || "null");

  useEffect(() => {
    if (user) fetchTrustProfile();
  }, []);

  async function fetchTrustProfile() {
    try {
      const response = await api.get(`/users/${user.id}/trust`);
      setProfile(response.data);
    } catch (error) {
      setMessage(error.response?.data?.message || "Something went wrong");
    }
  }

  async function handleAddVouch(e) {
    e.preventDefault();
    try {
      await api.post("/trust/vouch", { userId: user.id, communityRef });
      setMessage("Vouch submitted — it's now pending admin approval.");
      setCommunityRef("");
      fetchTrustProfile();
    } catch (error) {
      setMessage(error.response?.data?.message || "Something went wrong");
    }
  }

  if (!user) return <div className="page">Please log in first.</div>;

  return (
    <div className="page">
      <h1>Trust &amp; safety</h1>

      {profile && (
        <div className="chit" style={{ textAlign: "center" }}>
          <h2 style={{ margin: "0 0 4px" }}>
            {profile.score} / {profile.maxScore}
          </h2>
          <div style={{ fontSize: "22px", letterSpacing: "4px" }}>
            {"●".repeat(profile.score).split("").map((_, i) => (
              <span key={i} style={{ color: "var(--marigold)" }}>●</span>
            ))}
            {"●".repeat(profile.maxScore - profile.score).split("").map((_, i) => (
              <span key={i} style={{ color: "var(--line)" }}>●</span>
            ))}
          </div>
          <p style={{ color: "var(--ink-soft)", fontSize: "13px", marginTop: "8px" }}>
            trust score
          </p>
        </div>
      )}

      <h2>Verified by</h2>
      {!profile || profile.vouches.length === 0 ? (
        <p style={{ color: "var(--ink-soft)" }}>No approved vouches yet.</p>
      ) : (
        profile.vouches.map((v, i) => (
          <div key={v._id} className={`chit ${i % 2 === 0 ? "tilt-l" : "tilt-r"}`} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span>{v.communityRef}</span>
            <span className={v.status === "approved" ? "stamp-approved" : "stamp-pending"}>
              {v.status}
            </span>
          </div>
        ))
      )}

      <h2 style={{ marginTop: "30px" }}>Add a vouch</h2>
      <p style={{ color: "var(--ink-soft)", fontSize: "13px", marginTop: "-8px" }}>
        e.g. from an employer or Panchayat office
      </p>
      <form onSubmit={handleAddVouch} className="chit" style={{ display: "flex", gap: "10px", alignItems: "flex-end" }}>
        <div className="field" style={{ flex: 1, marginBottom: 0 }}>
          <input
            value={communityRef}
            onChange={(e) => setCommunityRef(e.target.value)}
            placeholder="e.g. Panchayat - Ward 4"
          />
        </div>
        <button type="submit" className="btn-primary">Submit</button>
      </form>

      {message && <p className="message-success">{message}</p>}
    </div>
  );
}

export default Trust;