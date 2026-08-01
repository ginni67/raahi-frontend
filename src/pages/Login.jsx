import { useState } from "react";
import api from "../api/api";

function Login({ onLoginSuccess }) {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const response = await api.post("/auth/login", { phone, password });

      // Save the login token so future requests can prove who we are.
      localStorage.setItem("raahi_token", response.data.token);
      localStorage.setItem("raahi_user", JSON.stringify(response.data));

      setMessage(`Welcome back, ${response.data.name}!`);
      if (onLoginSuccess) onLoginSuccess(response.data);
    } catch (error) {
      setMessage(
        "Error: " + (error.response?.data?.message || "Something went wrong")
      );
    }
  }

  return (
    <div style={{ padding: "40px", fontFamily: "sans-serif" }}>
      <h1>Log in to Raahi</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Phone</label><br />
          <input value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <br />
        <div>
          <label>Password</label><br />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <br />
        <button type="submit">Log In</button>
      </form>
      {message && <p>{message}</p>}
    </div>
  );
}

export default Login;