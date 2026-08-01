import { useState, useEffect } from "react";
import api from "../api/api";

function Home() {
  const [pickupCoords, setPickupCoords] = useState(null);
  const [dropLabel, setDropLabel] = useState("");
  const [dropLat, setDropLat] = useState("");
  const [dropLng, setDropLng] = useState("");
  const [nearbyRides, setNearbyRides] = useState([]);
  const [message, setMessage] = useState("");

  // On page load, ask the browser for the user's current location — this becomes pickup.
  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setPickupCoords([position.coords.longitude, position.coords.latitude]);
      },
      () => {
        setMessage("Couldn't get your location — allow location access and refresh.");
      }
    );
  }, []);

  async function handleBroadcast(e) {
    e.preventDefault();
    if (!pickupCoords) {
      setMessage("Still finding your location — try again in a moment.");
      return;
    }
    try {
      const response = await api.post("/rides/broadcast", {
        pickup: { coordinates: pickupCoords, label: "My location" },
        drop: {
          coordinates: [parseFloat(dropLng), parseFloat(dropLat)],
          label: dropLabel,
        },
        mode: "instant",
      });
      setMessage(
        `Broadcast sent! Estimated fare ₹${response.data.totalFare}, your share ₹${response.data.costSplit}`
      );
      fetchNearby();
    } catch (error) {
      setMessage("Error: " + (error.response?.data?.message || "Something went wrong"));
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
    <div style={{ padding: "40px", fontFamily: "sans-serif" }}>
      <h1>Going this way?</h1>
      <p>
        Pickup: {pickupCoords ? `${pickupCoords[1].toFixed(4)}, ${pickupCoords[0].toFixed(4)}` : "Locating..."}
      </p>

      <form onSubmit={handleBroadcast}>
        <div>
          <label>Destination name</label><br />
          <input value={dropLabel} onChange={(e) => setDropLabel(e.target.value)} placeholder="e.g. District Hospital" />
        </div>
        <br />
        <div>
          <label>Destination latitude</label><br />
          <input value={dropLat} onChange={(e) => setDropLat(e.target.value)} placeholder="e.g. 28.6139" />
        </div>
        <br />
        <div>
          <label>Destination longitude</label><br />
          <input value={dropLng} onChange={(e) => setDropLng(e.target.value)} placeholder="e.g. 77.2090" />
        </div>
        <br />
        <button type="submit">Broadcast my route</button>
      </form>

      {message && <p>{message}</p>}

      <hr style={{ margin: "30px 0" }} />

      <h2>Nearby matches</h2>
      <button onClick={fetchNearby}>Refresh nearby rides</button>
      <ul>
        {nearbyRides.map((ride) => (
          <li key={ride._id}>
            {ride.rider?.name || "Someone"} — ₹{ride.costSplit} your share — {ride.distanceKm} km
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Home;