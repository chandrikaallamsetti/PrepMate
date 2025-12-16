// frontend/src/pages/Auth.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import "../styles/Auth.css";

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: ""
  });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const url = isLogin ? "/auth/login" : "/auth/register";

      const payload = isLogin
        ? { email: form.email, password: form.password }
        : {
            firstName: form.firstName,
            lastName: form.lastName,
            email: form.email,
            password: form.password
          };

      const res = await api.post(url, payload);

      const { token, user } = res.data;
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      navigate("/");
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div className="auth-root">
      <div className="auth-card">
        <div className="auth-toggle">
          <button
            className={isLogin ? "active" : ""}
            onClick={() => setIsLogin(true)}
          >
            Login
          </button>

          <button
            className={!isLogin ? "active" : ""}
            onClick={() => setIsLogin(false)}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={submit}>
          {!isLogin && (
            <>
              <input
                name="firstName"
                value={form.firstName}
                onChange={change}
                placeholder="First name"
              />
              <input
                name="lastName"
                value={form.lastName}
                onChange={change}
                placeholder="Last name"
              />
            </>
          )}

          <input
            name="email"
            type="email"
            value={form.email}
            onChange={change}
            placeholder="Email"
          />

          <input
            name="password"
            type="password"
            value={form.password}
            onChange={change}
            placeholder="Password"
          />

          {error && <p className="auth-error">{error}</p>}

          <button type="submit" className="auth-submit">
            {isLogin ? "Log In" : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Auth;
