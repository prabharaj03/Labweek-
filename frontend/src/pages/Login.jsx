import { useState } from "react";
import { useSearchParams } from "react-router-dom";

export default function Login() {
  const [searchParams] = useSearchParams();
  const state = searchParams.get("state");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState(state ? "pending" : "normal");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      // Step 1: Login with your existing endpoint
      const loginRes = await fetch("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!loginRes.ok) {
        const err = await loginRes.json();
        throw new Error(err.message || "Login failed");
      }

      const { token, user } = await loginRes.json();

      // Step 2: If this was triggered by MCP (has state param), send token back
      if (state) {
        await fetch("http://localhost:3000/api/auth/callback", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ state, token, user }),
        });
        setStatus("success");
      } else {
        // Normal login (not from MCP) - store token however you like
        localStorage.setItem("token", token);
        setStatus("success");
      }
    } catch (err) {
      setError(err.message);
    }
  };

  if (status === "success") {
    return (
      <div style={{ textAlign: "center", marginTop: "100px" }}>
        <h2>✅ Authentication Successful!</h2>
        {state && <p>You can close this window and return to Claude.</p>}
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 400, margin: "100px auto" }}>
      <h2>Login</h2>
      {state && <p>Claude is requesting authentication. Please log in.</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 12 }}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ width: "100%", padding: 8 }}
          />
        </div>
        <div style={{ marginBottom: 12 }}>
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            style={{ width: "100%", padding: 8 }}
          />
        </div>
        <button type="submit" style={{ width: "100%", padding: 10 }}>
          Login
        </button>
      </form>
    </div>
  );
}