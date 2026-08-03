import { Routes, Route, Link, Navigate, useNavigate } from "react-router-dom";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Home from "./pages/Home";
import Ride from "./pages/Ride";
import Trust from "./pages/Trust";
import Offline from "./pages/Offline";

function isLoggedIn() {
  return !!localStorage.getItem("raahi_token");
}

// Wrap any page that requires login — redirects to /login if no token exists.
function ProtectedRoute({ children }) {
  if (!isLoggedIn()) return <Navigate to="/login" replace />;
  return children;
}

function AppLayout({ children }) {
  return (
    <div>
      <div className="navbar">
        <Link to="/home"><button>Home</button></Link>
        <Link to="/ride"><button>My Ride</button></Link>
        <Link to="/trust"><button>Trust & Safety</button></Link>
        <Link to="/offline"><button>Offline Mode</button></Link>
      </div>
      {children}
    </div>
  );
}

function App() {
  const navigate = useNavigate();

  return (
    <Routes>
      <Route path="/" element={<Navigate to={isLoggedIn() ? "/home" : "/register"} replace />} />

      <Route
        path="/register"
        element={
          <div>
            <Register />
            <div style={{ textAlign: "center", marginTop: "10px" }}>
              <Link to="/login"><button className="btn-secondary">Already have an account? Log in instead</button></Link>
            </div>
          </div>
        }
      />

      <Route
        path="/login"
        element={
          <div>
            <Login onLoginSuccess={() => navigate("/home")} />
            <div style={{ textAlign: "center", marginTop: "10px" }}>
              <Link to="/register"><button className="btn-secondary">Need an account? Register instead</button></Link>
            </div>
          </div>
        }
      />

      <Route path="/home" element={<ProtectedRoute><AppLayout><Home /></AppLayout></ProtectedRoute>} />
      <Route path="/ride" element={<ProtectedRoute><AppLayout><Ride /></AppLayout></ProtectedRoute>} />
      <Route path="/trust" element={<ProtectedRoute><AppLayout><Trust /></AppLayout></ProtectedRoute>} />
      <Route path="/offline" element={<ProtectedRoute><AppLayout><Offline /></AppLayout></ProtectedRoute>} />
    </Routes>
  );
}

export default App;