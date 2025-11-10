"use client";

import React, { useState } from "react";
import { useAuth } from "./auth-provider";
import { X, User, Mail, Lock, Key, Eye, EyeOff, Settings } from "lucide-react";

interface AuthModalProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export default function AuthModal({
  isOpen = true,
  onClose = () => {},
}: AuthModalProps) {
  const { login } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    otp: "",
  });
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);

  if (!isOpen) return null;

  // Mock user database using localStorage
  const getUsersFromStorage = () => {
    const users = localStorage.getItem("mockUsers");
    if (users) {
      return JSON.parse(users);
    } else {
      // Initialize with default test users
      const defaultUsers = [
        {
          id: "test1",
          username: "testuser",
          email: "test@example.com",
          password: "123456",
          createdAt: new Date().toISOString(),
        },
        {
          id: "admin1",
          username: "admin",
          email: "admin@cropguard.com",
          password: "admin123",
          createdAt: new Date().toISOString(),
        },
      ];
      localStorage.setItem("mockUsers", JSON.stringify(defaultUsers));
      return defaultUsers;
    }
  };

  const saveUsersToStorage = (users: any[]) => {
    localStorage.setItem("mockUsers", JSON.stringify(users));
  };

  const getUserByUsername = (username: string) => {
    const users = getUsersFromStorage();
    return users.find((user: any) => user.username === username);
  };

  const onChange = (k: string, v: string) => setForm({ ...form, [k]: v });

  const sendOtp = async () => {
    if (!form.username || !form.email) {
      alert("Username and email required for OTP");
      return;
    }

    // Check if user already exists
    const existingUser = getUserByUsername(form.username);
    if (existingUser) {
      alert(
        "Username already exists! Please choose a different username or try logging in.",
      );
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) {
      alert("Please enter a valid email address");
      return;
    }

    setLoading(true);
    console.log("Sending OTP for user:", form.username);

    // Send OTP via Flask backend
    try {
      const response = await fetch("http://127.0.0.1:5000/send_otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: form.username,
          email: form.email,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setOtpSent(true);
        alert(
          `✅ OTP sent successfully!\n\nPlease check your email (${form.email}) for the OTP.`,
        );
        console.log("OTP sent for:", form.username);
      } else {
        alert(`❌ Failed to send OTP: ${data.error}`);
        console.error("OTP sending failed:", data.error);
      }
    } catch (error) {
      console.error("Error sending OTP:", error);
      alert("❌ Network error. Please check if the server is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.username || !form.password) {
      alert("Please fill in all fields");
      return;
    }

    setLoading(true);
    console.log("Attempting login for user:", form.username);

    // Login via Flask backend
    try {
      const response = await fetch("http://127.0.0.1:5000/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: form.username,
          password: form.password,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        // Login successful
        const userData = {
          id: data.user_id,
          username: data.username,
          email: data.email,
        };
        const token = data.token;

        console.log("Login successful for user:", userData);
        login(userData, token);
        alert("✅ Login successful!\n\nWelcome back!");
        onClose();

        // Redirect to dashboard
        setTimeout(() => {
          window.location.href = "/dashboard";
        }, 500);
      } else {
        alert(`❌ Login failed: ${data.error}`);
        console.error("Login failed:", data.error);
      }
    } catch (error) {
      console.error("Error during login:", error);
      alert("❌ Network error. Please check if the server is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.username || !form.email || !form.password || !form.otp) {
      alert("Please fill in all fields");
      return;
    }
    if (form.password !== form.confirmPassword) {
      alert("Passwords do not match");
      return;
    }
    if (form.password.length < 6) {
      alert("Password must be at least 6 characters long");
      return;
    }

    setLoading(true);
    console.log("Attempting registration for user:", form.username);

    // Register user via Flask backend
    try {
      const response = await fetch("http://127.0.0.1:5000/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: form.username,
          email: form.email,
          password: form.password,
          otp: form.otp,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert(
          `🎉 Registration successful!\n\nWelcome to CropGuardAI, ${form.username}!\n\nYou can now log in with your credentials.`,
        );

        // Reset form
        setForm({
          username: "",
          email: "",
          password: "",
          confirmPassword: "",
          otp: "",
        });
        setOtpSent(false);

        // Switch to login view
        setIsLogin(true);
      } else {
        alert(`❌ Registration failed: ${data.error}`);
        console.error("Registration failed:", data.error);
      }
    } catch (error) {
      console.error("Error during registration:", error);
      alert("❌ Network error. Please check if the server is running.");
    } finally {
      setLoading(false);
    }
  };

  const renderAdminPanel = () => {
    const users = getUsersFromStorage();

    return (
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Settings size={20} />
            Admin Panel - Registered Users
          </h3>
          <button
            onClick={() => setShowAdminPanel(false)}
            className="text-gray-400 hover:text-gray-600"
          >
            <X size={20} />
          </button>
        </div>

        <div className="max-h-64 overflow-y-auto">
          {users.length === 0 ? (
            <p className="text-gray-500 text-center py-4">
              No users registered yet
            </p>
          ) : (
            <div className="space-y-2">
              {users.map((user: any, index: number) => (
                <div key={user.id} className="border rounded-lg p-3 bg-gray-50">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-gray-900">
                        {user.username}
                      </p>
                      <p className="text-sm text-gray-600">{user.email}</p>
                      <p className="text-xs text-gray-500">
                        Password: {user.password}
                      </p>
                      <p className="text-xs text-gray-400">
                        Created: {new Date(user.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        const updatedUsers = users.filter(
                          (u: any) => u.id !== user.id,
                        );
                        saveUsersToStorage(updatedUsers);
                        setShowAdminPanel(true); // Refresh panel
                      }}
                      className="text-red-500 hover:text-red-700 text-sm"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-4 pt-4 border-t">
          <button
            onClick={() => {
              localStorage.removeItem("mockUsers");
              setShowAdminPanel(true); // Refresh panel
            }}
            className="w-full bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 transition-colors"
          >
            Clear All Users
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="relative w-full max-w-md mx-4">
        <div className="bg-white rounded-lg shadow-2xl border border-gray-200 overflow-hidden">
          {showAdminPanel ? (
            renderAdminPanel()
          ) : (
            <>
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-900">
                  {isLogin ? "Welcome Back" : "Create Account"}
                </h2>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowAdminPanel(true)}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                    title="Admin Panel"
                  >
                    <Settings size={20} />
                  </button>
                  <button
                    onClick={onClose}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>

              {/* Tab Buttons */}
              <div className="flex">
                <button
                  type="button"
                  onClick={() => setIsLogin(true)}
                  className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
                    isLogin
                      ? "bg-green-600 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => setIsLogin(false)}
                  className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
                    !isLogin
                      ? "bg-green-600 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  Register
                </button>
              </div>

              {/* Form Content */}
              <div className="p-6">
                {isLogin ? (
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Username
                      </label>
                      <div className="relative">
                        <User
                          className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                          size={18}
                        />
                        <input
                          type="text"
                          value={form.username}
                          onChange={(e) => onChange("username", e.target.value)}
                          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                          placeholder="Enter your username"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Password
                      </label>
                      <div className="relative">
                        <Lock
                          className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                          size={18}
                        />
                        <input
                          type={showPassword ? "text" : "password"}
                          value={form.password}
                          onChange={(e) => onChange("password", e.target.value)}
                          className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                          placeholder="Enter your password"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                          {showPassword ? (
                            <EyeOff size={18} />
                          ) : (
                            <Eye size={18} />
                          )}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {loading ? "Logging in..." : "Login"}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleRegister} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Username
                      </label>
                      <div className="relative">
                        <User
                          className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                          size={18}
                        />
                        <input
                          type="text"
                          value={form.username}
                          onChange={(e) => onChange("username", e.target.value)}
                          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                          placeholder="Choose a username"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Email
                      </label>
                      <div className="relative">
                        <Mail
                          className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                          size={18}
                        />
                        <input
                          type="email"
                          value={form.email}
                          onChange={(e) => onChange("email", e.target.value)}
                          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                          placeholder="Enter your email"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Password
                      </label>
                      <div className="relative">
                        <Lock
                          className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                          size={18}
                        />
                        <input
                          type={showPassword ? "text" : "password"}
                          value={form.password}
                          onChange={(e) => onChange("password", e.target.value)}
                          className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                          placeholder="Create a password"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                          {showPassword ? (
                            <EyeOff size={18} />
                          ) : (
                            <Eye size={18} />
                          )}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Confirm Password
                      </label>
                      <div className="relative">
                        <Lock
                          className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                          size={18}
                        />
                        <input
                          type={showConfirmPassword ? "text" : "password"}
                          value={form.confirmPassword}
                          onChange={(e) =>
                            onChange("confirmPassword", e.target.value)
                          }
                          className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                          placeholder="Confirm your password"
                          required
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setShowConfirmPassword(!showConfirmPassword)
                          }
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                          {showConfirmPassword ? (
                            <EyeOff size={18} />
                          ) : (
                            <Eye size={18} />
                          )}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        OTP{" "}
                        {otpSent && (
                          <span className="text-green-600">
                            (sent to your email)
                          </span>
                        )}
                      </label>
                      <div className="relative">
                        <Key
                          className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                          size={18}
                        />
                        <input
                          type="text"
                          value={form.otp}
                          onChange={(e) => onChange("otp", e.target.value)}
                          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent"
                          placeholder="Enter OTP"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <button
                        type="button"
                        onClick={sendOtp}
                        disabled={loading || !form.username || !form.email}
                        className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        {loading
                          ? "Sending..."
                          : otpSent
                            ? "Resend OTP"
                            : "Send OTP"}
                      </button>

                      <button
                        type="submit"
                        disabled={loading || !otpSent}
                        className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        {loading ? "Creating Account..." : "Create Account"}
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* Footer */}
              <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
                <button
                  onClick={() => setIsLogin(!isLogin)}
                  className="w-full text-center text-sm text-gray-600 hover:text-gray-800 transition-colors"
                >
                  {isLogin
                    ? "Don't have an account? Create one"
                    : "Already have an account? Sign in"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
