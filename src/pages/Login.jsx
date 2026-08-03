import { useState } from "react";
import api from "../api/api";

function Login({ onLoginSuccess }) {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const response = await api.post("/auth/login", { phone, password });
      localStorage.setItem("raahi_token", response.data.token);
      localStorage.setItem("raahi_user", JSON.stringify(response.data));
      setMessage(`Welcome back, ${response.data.name}!`);
      setIsError(false);
      if (onLoginSuccess) onLoginSuccess(response.data);
    } catch (error) {
      setMessage(error.response?.data?.message || "Something went wrong");
      setIsError(true);
    }
  }

  return (
    <div className="page">
      <h1>Log in to Raahi</h1>
      <p style={{ color: "var(--ink-soft)", marginBottom: "24px" }}>
        Welcome back — your co-riders are waiting.
      </p>

      <form onSubmit={handleSubmit} className="chit">
        <div className="field">
          <label>Phone</label>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <div className="field">
          <label>Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <button type="submit" className="btn-primary">Log In</button>
      </form>

      {message && (
        <p className={isError ? "message-error" : "message-success"}>{message}</p>
      )}
    </div>
  );
}

export default Login;