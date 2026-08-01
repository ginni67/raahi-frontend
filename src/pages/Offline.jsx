import { useState } from "react";
import api from "../api/api";

function Offline() {
  const [messages, setMessages] = useState([
    { from: "system", text: "RAAHI: No internet detected. Reply with a number to confirm or cancel a ride." },
  ]);
  const [reply, setReply] = useState("");
  const [queued, setQueued] = useState([]);

  // Simulates what would normally arrive as an incoming SMS from the
  // Raahi gateway once a nearby match is found.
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

    const userMessage = { from: "user", text: reply };
    setMessages((prev) => [...prev, userMessage]);

    // Queue the action locally — this is exactly what a real SMS gateway
    // would do behind the scenes: turn "1" into a real API call once
    // connectivity (or the gateway) is available.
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
      setMessages((prev) => [
        ...prev,
        { from: "system", text: "Error queuing action — try again." },
      ]);
    }

    setReply("");
  }

  return (
    <div style={{ padding: "40px", fontFamily: "sans-serif", maxWidth: "500px" }}>
      <div
        style={{
          background: "#8A560C22",
          border: "1px solid #8A560C",
          borderRadius: "8px",
          padding: "12px 16px",
          marginBottom: "20px",
        }}
      >
        <strong>No internet · SMS mode active</strong>
        <p style={{ margin: "4px 0 0", fontSize: "13px" }}>
          Rides still work over plain SMS — this screen simulates that flow.
        </p>
      </div>

      <button onClick={simulateIncomingOffer} style={{ marginBottom: "20px" }}>
        Simulate incoming ride offer
      </button>

      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {messages.map((m, i) => (
          <div
            key={i}
            style={{
              alignSelf: m.from === "user" ? "flex-end" : "flex-start",
              background: m.from === "user" ? "#17233F" : "#2a2a2a",
              color: "white",
              padding: "10px 14px",
              borderRadius: "12px",
              maxWidth: "80%",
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
          style={{ flex: 1 }}
        />
        <button type="submit">Send</button>
      </form>

      <h3 style={{ marginTop: "30px" }}>Queued actions (proof they're saved)</h3>
      {queued.length === 0 ? (
        <p style={{ color: "#888" }}>Nothing queued yet.</p>
      ) : (
        <ul>
          {queued.map((q) => (
            <li key={q._id}>
              {q.action} — {q.syncStatus}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Offline;