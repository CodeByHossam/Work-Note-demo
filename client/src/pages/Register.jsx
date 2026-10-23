import { useState } from "react";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../store/authSlice";
import { useLoginMutation, useRegisterMutation } from "../store/authApi";
import "../styles/login.css";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const [registerUser, { isLoading }] = useRegisterMutation();
  const [loginUser] = useLoginMutation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    const credentials = {
      name: name.trim(),
      email: email.trim(),
      password,
    };

    try {
      await registerUser(credentials).unwrap();

      // Log the new user in straight away so they do not have to type the
      // credentials twice. If login fails, fall back to the login page.
      try {
        const session = await loginUser({
          email: credentials.email,
          password: credentials.password,
        }).unwrap();

        dispatch(login(session));
        navigate("/");
      } catch {
        navigate("/login");
      }
    } catch (err) {
      setErrorMessage(
        err?.data?.message ||
          err?.error ||
          "Unable to create your account. Please try again.",
      );
    }
  };

  return (
    <div className="login-page">
      <form className="login-form" onSubmit={handleSubmit}>
        <h2>Create account</h2>

        {errorMessage && (
          <p className="message-display" role="alert" aria-live="assertive">
            {errorMessage}
          </p>
        )}

        <input
          type="text"
          placeholder="full name"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <input
          type="email"
          placeholder="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="password (min 6 characters)"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={6}
          required
        />

        <input
          type="password"
          placeholder="confirm password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          minLength={6}
          required
        />

        <button type="submit" disabled={isLoading}>
          {isLoading ? "Creating account..." : "Create account"}
        </button>

        <Link className="login-register" to="/login">
          Already have an account? Login
        </Link>
      </form>
    </div>
  );
}
