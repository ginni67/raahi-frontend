import { useState } from "react";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Home from "./pages/Home";

function App() {
  const [view, setView] = useState("register"); // "register" | "login" | "home"

  if (view === "home") {
    return <Home />;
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