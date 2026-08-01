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
      setMessage("Error: " + (error.response?.data?.message || "Something went wrong"));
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
      setMessage("Error: " + (error.response?.data?.message || "Something went wrong"));
    }
  }

  if (!user) {
    return <div style={{ padding: "40px" }}>Please log in first.</div>;
  }

  return (
    <div style={{ padding: "40px", fontFamily: "sans-serif" }}>
      <h1>Trust &amp; safety</h1>

      {profile && (
        <>
          <h2>
            Trust score: {profile.score} / {profile.maxScore}
          </h2>
          <p>{"🟡".repeat(profile.score)}{"⚪".repeat(profile.maxScore - profile.score)}</p>

          <h3>Verified by</h3>
          {profile.vouches.length === 0 ? (
            <p>No approved vouches yet.</p>
          ) : (
            <ul>
              {profile.vouches.map((v) => (
                <li key={v._id}>
                  {v.communityRef} — {v.status}
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      <hr style={{ margin: "30px 0" }} />

      <h3>Add a vouch (e.g. from an employer or Panchayat office)</h3>
      <form onSubmit={handleAddVouch}>
        <input
          value={communityRef}
          onChange={(e) => setCommunityRef(e.target.value)}
          placeholder="e.g. Panchayat - Ward 4"
        />
        <button type="submit">Submit vouch</button>
      </form>

      {message && <p>{message}</p>}

      <p style={{ marginTop: "20px", color: "#888", fontSize: "13px" }}>
        Note: new vouches start as "pending" — in the real app, an admin
        account approves them before they count toward your score. That
        approval step isn't wired into the UI yet, only the API.
      </p>
    </div>
  );
}

export default Trust;