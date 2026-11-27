import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

import "../styles/login.css";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const userRef = useRef();
  const errRef = useRef();
  const navigate = useNavigate();
  const { login, isLoggedIn, name } = useAuth();

  const [errMessage, setErrorMessage] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    userRef.current?.focus();
  }, []);

  useEffect(() => {
    if (errMessage) errRef.current?.focus();
  }, [errMessage]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage("");

    try {
      await login({ email, password });
      navigate("/");
    } catch (err) {
      setErrorMessage(err?.data?.message || "Invalid credentials. Please try again.");
      setEmail("");
      setPassword("");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      <form className="login-form" onSubmit={handleSubmit}>
        <h2>Login</h2>

        {isLoggedIn && (
          <p className="demo-hint">
            Demo session: {name}. You are already signed in as admin — or use the
            seeded credentials below to switch user.
          </p>
        )}

        <p className={errMessage ? "message-display" : "message-hidden"} ref={errRef} tabIndex="-1" aria-live="assertive">
          {errMessage}
        </p>

        <input
          type="email"
          placeholder="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          ref={userRef}
          required
        />

        <input
          type="password"
          placeholder="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit" disabled={isLoading}>
          {isLoading ? "Logging in..." : "Login"}
        </button>

        <p className="demo-hint">Demo login: admin@example.com / Admin123</p>

        <Link className="login-register" to="/register">
          Register
        </Link>
      </form>
    </div>
  );
}
