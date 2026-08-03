import { useState } from "react";
import api from "../api/api";

function Register() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const response = await api.post("/auth/register", { name, phone, password });
      setMessage(`Success! Welcome, ${response.data.name}`);
      setIsError(false);
    } catch (error) {
      setMessage(error.response?.data?.message || "Something went wrong");
      setIsError(true);
    }
  }

  return (
    <div className="page">
      <h1>Create your Raahi account</h1>
      <p style={{ color: "var(--ink-soft)", marginBottom: "24px" }}>
        Join the community — split the ride, split the cost.
      </p>

      <form onSubmit={handleSubmit} className="chit">
        <div className="field">
          <label>Name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="field">
          <label>Phone</label>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <div className="field">
          <label>Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <button type="submit" className="btn-primary">Register</button>
      </form>

      {message && (
        <p className={isError ? "message-error" : "message-success"}>{message}</p>
      )}
    </div>
  );
}

export default Register;