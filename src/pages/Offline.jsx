import { useState } from "react";
import api from "../api/api";

function Offline() {
  const [messages, setMessages] = useState([
    { from: "system", text: "RAAHI: No internet detected. Reply with a number to confirm or cancel a ride." },
  ]);
  const [reply, setReply] = useState("");
  const [queued, setQueued] = useState([]);

  function simulateIncomingOffer() {
    setMessages((prev) => [
      ...prev,
      {
        from: "system",
        text: "RAAHI: Sunita K. (Auto) is 4 min away, heading to District Hospital. Your share ₹28. Reply 1 to confirm, 2 to cancel.",
      },
    ]);
  }

  async function handleSend(e) {
    e.preventDefault();
    if (!reply.trim()) return;

    setMessages((prev) => [...prev, { from: "user", text: reply }]);

    try {
      const action = reply.trim() === "1" ? "confirm_ride" : "cancel_ride";
      const response = await api.post("/safety/offline-sync", {
        action,
        payload: { replyText: reply, timestamp: new Date().toISOString() },
      });
      setQueued((prev) => [...prev, response.data]);
      setMessages((prev) => [
        ...prev,
        {
          from: "system",
          text:
            reply.trim() === "1"
              ? "RAAHI: Ride confirmed. We've texted your emergency contact your route."
              : "RAAHI: Ride cancelled.",
        },
      ]);
    } catch (error) {
      setMessages((prev) => [...prev, { from: "system", text: "Error queuing action — try again." }]);
    }

    setReply("");
  }

  return (
    <div className="page">
      <div className="banner">
        <strong>No internet · SMS mode active</strong>
        <p style={{ margin: "4px 0 0", fontSize: "13px" }}>
          Rides still work over plain SMS — this screen simulates that flow.
        </p>
      </div>

      <button onClick={simulateIncomingOffer} className="btn-secondary" style={{ marginBottom: "20px" }}>
        Simulate incoming ride offer
      </button>

      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {messages.map((m, i) => (
          <div
            key={i}
            style={{
              alignSelf: m.from === "user" ? "flex-end" : "flex-start",
              background: m.from === "user" ? "var(--indigo)" : "var(--card)",
              border: m.from === "user" ? "none" : "1px solid var(--line)",
              color: m.from === "user" ? "white" : "var(--ink)",
              padding: "10px 14px",
              borderRadius: "14px",
              maxWidth: "80%",
              fontSize: "14px",
            }}
          >
            {m.text}
          </div>
        ))}
      </div>

      <form onSubmit={handleSend} style={{ marginTop: "20px", display: "flex", gap: "8px" }}>
        <input
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          placeholder="Reply with 1 or 2..."
          style={{
            flex: 1,
            padding: "11px 14px",
            borderRadius: "10px",
            border: "1px solid var(--line)",
            background: "var(--card)",
            color: "var(--ink)",
            fontFamily: "var(--font-body)",
            fontSize: "14px",
          }}
        />
        <button type="submit" className="btn-primary">Send</button>
      </form>

      <h2 style={{ marginTop: "30px" }}>Queued actions</h2>
      {queued.length === 0 ? (
        <p style={{ color: "var(--ink-soft)" }}>Nothing queued yet.</p>
      ) : (
        queued.map((q, i) => (
          <div key={q._id} className={`chit ${i % 2 === 0 ? "tilt-l" : "tilt-r"}`} style={{ display: "flex", justifyContent: "space-between" }}>
            <span>{q.action}</span>
            <span className="stamp-pending">{q.syncStatus}</span>
          </div>
        ))
      )}
    </div>
  );
}

export default Offline;