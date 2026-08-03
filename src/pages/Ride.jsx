import { useState, useEffect } from "react";
import api from "../api/api";

function Ride() {
  const [ride, setRide] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLatestRide();
  }, []);

  async function fetchLatestRide() {
    setLoading(true);
    try {
      const response = await api.get("/rides/mine");
      setRide(response.data[0] || null);
    } catch (error) {
      setMessage(error.response?.data?.message || "Something went wrong");
    }
    setLoading(false);
  }

  async function handleSOS() {
    if (!ride) return;
    try {
      await api.post("/safety/sos", {
        rideId: ride._id,
        coordinates: ride.pickupLocation.coordinates,
        emergencyContacts: ["+919876543210"],
      });
      setMessage("SOS sent — emergency contact has been notified.");
    } catch (error) {
      setMessage(error.response?.data?.message || "Something went wrong");
    }
  }

  if (loading) return <div className="page">Loading your ride...</div>;

  if (!ride) {
    return (
      <div className="page">
        <h1>No active ride</h1>
        <p style={{ color: "var(--ink-soft)" }}>Broadcast a route from the Home screen first.</p>
      </div>
    );
  }

  return (
    <div className="page">
      <h1>Your ride</h1>

      <div className="chit">
        <p><strong>Status:</strong> {ride.status}</p>
        <p><strong>From:</strong> {ride.pickupLocation.label || "Pickup point"}</p>
        <p><strong>To:</strong> {ride.dropLocation.label || "Drop point"}</p>
        <p><strong>Distance:</strong> {ride.distanceKm} km</p>

        <div className="fare-box">
          <span>Your share</span>
          <span className="amount">₹{ride.costSplit}</span>
        </div>

        {ride.driver ? (
          <p className="message-success">Driver assigned</p>
        ) : (
          <p style={{ color: "var(--marigold-dark)", fontWeight: 600 }}>
            Waiting for a driver to accept this ride...
          </p>
        )}

        <button onClick={fetchLatestRide} className="btn-secondary">Refresh status</button>
      </div>

      <button onClick={handleSOS} className="btn-sos" style={{ marginTop: "20px" }}>
        Emergency SOS
      </button>

      {message && <p className="message-success" style={{ marginTop: "12px" }}>{message}</p>}
    </div>
  );
}

export default Ride;