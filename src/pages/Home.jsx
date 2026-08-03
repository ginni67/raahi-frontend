import { useState, useEffect } from "react";
import api from "../api/api";

function Home() {
  const [pickupCoords, setPickupCoords] = useState(null);
  const [dropLabel, setDropLabel] = useState("");
  const [dropLat, setDropLat] = useState("");
  const [dropLng, setDropLng] = useState("");
  const [nearbyRides, setNearbyRides] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setPickupCoords([position.coords.longitude, position.coords.latitude]);
      },
      () => setMessage("Couldn't get your location — allow location access and refresh.")
    );
  }, []);

  async function handleBroadcast(e) {
    e.preventDefault();
    if (!pickupCoords) {
      setMessage("Still finding your location — try again in a moment.");
      return;
    }
    if (!dropLabel.trim() || !dropLat.trim() || !dropLng.trim() || isNaN(parseFloat(dropLat)) || isNaN(parseFloat(dropLng))) {
      setMessage("Please fill in a destination name and valid latitude/longitude before broadcasting.");
      return;
    }
    try {
      const response = await api.post("/rides/broadcast", {
        pickup: { coordinates: pickupCoords, label: "My location" },
        drop: { coordinates: [parseFloat(dropLng), parseFloat(dropLat)], label: dropLabel },
        mode: "instant",
      });
      setMessage(`Broadcast sent! Estimated fare ₹${response.data.totalFare}, your share ₹${response.data.costSplit}`);
      fetchNearby();
    } catch (error) {
      setMessage(error.response?.data?.message || "Something went wrong");
    }
  }

  async function fetchNearby() {
    if (!pickupCoords) return;
    try {
      const response = await api.get("/rides/nearby", {
        params: { lng: pickupCoords[0], lat: pickupCoords[1], maxKm: 10 },
      });
      setNearbyRides(response.data);
    } catch (error) {
      console.log(error);
    }
  }

  return (
    <div className="page">
      <h1>Going this way?</h1>
      <p style={{ color: "var(--ink-soft)", marginBottom: "20px" }}>
        Pickup: {pickupCoords ? `${pickupCoords[1].toFixed(4)}, ${pickupCoords[0].toFixed(4)}` : "Locating..."}
      </p>

      <form onSubmit={handleBroadcast} className="chit">
        <div className="field">
          <label>Destination name</label>
          <input value={dropLabel} onChange={(e) => setDropLabel(e.target.value)} placeholder="e.g. District Hospital" />
        </div>
        <div className="field">
          <label>Destination latitude</label>
          <input value={dropLat} onChange={(e) => setDropLat(e.target.value)} placeholder="e.g. 28.6139" />
        </div>
        <div className="field">
          <label>Destination longitude</label>
          <input value={dropLng} onChange={(e) => setDropLng(e.target.value)} placeholder="e.g. 77.2090" />
        </div>
        <button type="submit" className="btn-primary">Broadcast my route</button>
      </form>

      {message && <p className="message-success">{message}</p>}

      <h2 style={{ marginTop: "30px" }}>Nearby matches</h2>
      <button onClick={fetchNearby} className="btn-secondary" style={{ marginBottom: "16px" }}>
        Refresh nearby rides
      </button>

      {nearbyRides.length === 0 ? (
        <p style={{ color: "var(--ink-soft)" }}>No nearby rides yet.</p>
      ) : (
        nearbyRides.map((ride, i) => (
          <div key={ride._id} className={`chit ${i % 2 === 0 ? "tilt-l" : "tilt-r"}`}>
            <strong>{ride.rider?.name || "Someone"}</strong>
            <div className="fare-box">
              <span>{ride.distanceKm} km away</span>
              <span className="amount">₹{ride.costSplit}</span>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default Home;