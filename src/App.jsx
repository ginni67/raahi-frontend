import { useState } from "react";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Home from "./pages/Home";
import Ride from "./pages/Ride";
import Trust from "./pages/Trust";
import Offline from "./pages/Offline";

function App() {
  const [view, setView] = useState("register"); // "register" | "login" | "home" | "ride"

  if (view === "home" || view === "ride" || view === "trust" || view === "offline") {
    return (
      <div>
        <div style={{ padding: "20px 40px 0", fontFamily: "sans-serif" }}>
          <button onClick={() => setView("home")}>Home</button>{" "}
          <button onClick={() => setView("ride")}>My Ride</button>{" "}
          <button onClick={() => setView("trust")}>Trust & Safety</button>{" "}
          <button onClick={() => setView("offline")}>Offline Mode</button>
        </div>
        {view === "home" && <Home />}
        {view === "ride" && <Ride />}
        {view === "trust" && <Trust />}
        {view === "offline" && <Offline />}
      </div>
    );
  }

  return (
    <div>
      {view === "login" ? (
        <Login onLoginSuccess={() => setView("home")} />
      ) : (
        <Register />
      )}
      <div style={{ padding: "0 40px 40px", fontFamily: "sans-serif" }}>
        <button onClick={() => setView(view === "login" ? "register" : "login")}>
          {view === "login" ? "Need an account? Register instead" : "Already have an account? Log in instead"}
        </button>
      </div>
    </div>
  );
}

export default App;