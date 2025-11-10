"use client";

import { useState } from "react";
import { toast } from "react-hot-toast";
import Link from "next/link";

const LoginForm = () => {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch("http://localhost:5000/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success("Login successful");
        // Redirect to home page
        window.location.href = "/";
      } else {
        toast.error(data.error || "Login failed");
      }
    } catch (error) {
      toast.error("Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card max-w-md mx-auto mt-10">
      <h2 className="text-2xl font-bold mb-6 text-center text-stone-100">
        Login
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Username</label>
          <input
            type="text"
            value={formData.username}
            onChange={(e) =>
              setFormData({ ...formData, username: e.target.value })
            }
            className="w-full p-2 rounded bg-emerald-800/30 border border-amber-800/30 text-stone-100"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Password</label>
          <input
            type="password"
            value={formData.password}
            onChange={(e) =>
              setFormData({ ...formData, password: e.target.value })
            }
            className="w-full p-2 rounded bg-emerald-800/30 border border-amber-800/30 text-stone-100"
            required
          />
        </div>

        <button type="submit" disabled={loading} className="w-full btn-primary">
          {loading ? "Logging in..." : "Login"}
        </button>
        <div className="text-center mt-2">
          <Link href="/auth/forgot-password">Forgot Password?</Link>
        </div>
        <div className="text-center mt-2">
          {/* Add a link to the registration page */}
          <Link href="/register">Create New Account</Link>
        </div>
      </form>
    </div>
  );
};

export default LoginForm;
