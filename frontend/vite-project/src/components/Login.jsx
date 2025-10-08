import React, { useState } from "react";
import axios from "axios";

const Login = ({ setToken, setShowLogin }) => {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLogin = async () => {
    if (!formData.email || !formData.password) {
      setError("All fields are required!");
      return;
    }

    try {
      const res = await axios.post(
        "http://localhost:4000/api/auth/login",
        formData
      );
      const { token } = res.data;
      localStorage.setItem("token", token);
      setToken(token);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid email or password");
    }
  };

  return (
    <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md">
      <h2 className="text-2xl font-bold text-indigo-600 mb-4 text-center">
        🔐 Login
      </h2>

      {error && (
        <p className="text-red-500 text-sm mb-2 text-center">{error}</p>
      )}

      <input
        type="email"
        name="email"
        placeholder="Email"
        value={formData.email}
        onChange={handleChange}
        className="w-full px-4 py-3 border border-gray-300 rounded-lg mb-3"
      />
      <input
        type="password"
        name="password"
        placeholder="Password"
        value={formData.password}
        onChange={handleChange}
        className="w-full px-4 py-3 border border-gray-300 rounded-lg mb-4"
      />

      <button
        onClick={handleLogin}
        className="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 font-semibold"
      >
        Login
      </button>

      <p className="text-sm text-gray-600 mt-4 text-center">
        Don’t have an account?{" "}
        <button
          onClick={() => setShowLogin(false)}
          className="text-indigo-600 font-semibold hover:underline"
        >
          Register
        </button>
      </p>
    </div>
  );
};

export default Login;
