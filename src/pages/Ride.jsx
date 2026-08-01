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
      // Most recent ride first, since the backend already sorts by newest.
      setRide(response.data[0] || null);
    } catch (error) {
      setMessage("Error loading ride: " + (error.response?.data?.message || "Something went wrong"));
    }
    setLoading(false);
  }

  async function handleSOS() {
    if (!ride) return;
    try {
      await api.post("/safety/sos", {
        rideId: ride._id,
        coordinates: ride.pickupLocation.coordinates,
        emergencyContacts: ["+919876543210"], // placeholder — real contact picker comes later
      });
      setMessage("🚨 SOS sent — emergency contact has been notified.");
    } catch (error) {
      setMessage("Error: " + (error.response?.data?.message || "Something went wrong"));
    }
  }

  if (loading) return <div style={{ padding: "40px" }}>Loading your ride...</div>;

  if (!ride) {
    return (
      <div style={{ padding: "40px", fontFamily: "sans-serif" }}>
        <h1>No active ride</h1>
        <p>Broadcast a route from the Home screen first.</p>
      </div>
    );
  }

  return (
    <div style={{ padding: "40px", fontFamily: "sans-serif" }}>
      <h1>Your ride</h1>
      <p><strong>Status:</strong> {ride.status}</p>
      <p><strong>From:</strong> {ride.pickupLocation.label || "Pickup point"}</p>
      <p><strong>To:</strong> {ride.dropLocation.label || "Drop point"}</p>
      <p><strong>Distance:</strong> {ride.distanceKm} km</p>
      <p><strong>Your share:</strong> ₹{ride.costSplit}</p>

      {ride.driver ? (
        <p><strong>Driver assigned</strong></p>
      ) : (
        <p style={{ color: "orange" }}>Waiting for a driver to accept this ride...</p>
      )}

      <button onClick={fetchLatestRide}>Refresh status</button>

      <hr style={{ margin: "30px 0" }} />

      <button
        onClick={handleSOS}
        style={{ background: "#D6472E", color: "white", padding: "12px 20px", border: "none", borderRadius: "8px", fontWeight: "bold" }}
      >
        🚨 Emergency SOS
      </button>

      {message && <p>{message}</p>}
    </div>
  );
}

export default Ride;