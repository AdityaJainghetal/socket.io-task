import React, { useState } from "react";
import axios from "axios";

const Register = ({ setToken, setShowLogin }) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async () => {
    if (!formData.name || !formData.email || !formData.password) {
      setError("All fields are required!");
      return;
    }
    try {
      await axios.post("http://localhost:4000/api/auth/register", formData);

      const loginRes = await axios.post(
        "http://localhost:4000/api/auth/login",
        { email: formData.email, password: formData.password }
      );

      const { token } = loginRes.data;
      localStorage.setItem("token", token);
      setToken(token);

      setSuccess("Registration & login successful!");
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed!");
      setSuccess("");
    }
  };

  return (
    <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md">
      <h2 className="text-2xl font-bold text-indigo-600 mb-4 text-center">
        🧾 Register
      </h2>

      {error && (
        <p className="text-red-500 text-sm mb-2 text-center">{error}</p>
      )}
      {success && (
        <p className="text-green-500 text-sm mb-2 text-center">{success}</p>
      )}

      <input
        type="text"
        name="name"
        placeholder="Name"
        value={formData.name}
        onChange={handleChange}
        className="w-full px-4 py-3 border border-gray-300 rounded-lg mb-3"
      />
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
        onClick={handleRegister}
        className="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 font-semibold"
      >
        Register
      </button>

      <p className="text-sm text-gray-600 mt-4 text-center">
        Already have an account?{" "}
        <button
          onClick={() => setShowLogin(true)}
          className="text-indigo-600 font-semibold hover:underline"
        >
          Login
        </button>
      </p>
    </div>
  );
};

export default Register;
