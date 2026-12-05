
"use client";

import { useState } from "react";

import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  ShieldCheck,
  LockKeyhole,
} from "lucide-react";

import Header from "../../components/Header";
import Footer from "../../components/Footer";

export default function LoginPage() {

  // Form states

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Login form submission

  function handleLogin(event: React.FormEvent<HTMLFormElement>) {

    event.preventDefault();

    setError("");
    setSuccess("");

    // Check empty fields

    if (email.trim() === "" || password === "") {
      setError("Please enter your email and password.");
      return;
    }

    // Validate email address

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    // Validate password length

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    // Temporary success message

    setSuccess(
      "Form validation successful. Database authentication will be connected later."
    );

  }

  return (

    <div className="min-h-screen flex flex-col">

      <Header />

      <main className="flex-1 flex items-center justify-center bg-slate-100 px-4 py-12">

        <div className="bg-white w-full max-w-md rounded-2xl shadow-lg border border-slate-200 p-8">

          {/* Login Heading */}

          <div className="text-center mb-8">

            <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4">

              <LockKeyhole size={32} />

            </div>

            <h1 className="text-3xl font-bold text-slate-900">
              Welcome Back
            </h1>

            <p className="text-slate-500 mt-2">
              Sign in to your account
            </p>

          </div>

          {/* Error Message */}

          {error && (

            <div
              role="alert"
              className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg mb-4 text-sm"
            >
              {error}
            </div>

          )}

          {/* Success Message */}

          {success && (

            <div
              role="status"
              className="bg-green-50 border border-green-200 text-green-700 p-3 rounded-lg mb-4 text-sm"
            >
              {success}
            </div>

          )}

          {/* Login Form */}

          <form onSubmit={handleLogin} noValidate className="space-y-5">

            {/* Email Field */}

            <div>

              <label
                htmlFor="email"
                className="block text-sm font-medium text-slate-700 mb-2"
              >
                Email Address
              </label>

              <div className="relative">

                <Mail
                  size={20}
                  className="absolute left-3 top-3.5 text-slate-400"
                />

                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Enter your email"
                  className="w-full border border-slate-300 rounded-lg pl-11 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                />

              </div>

            </div>

            {/* Password Field */}

            <div>

              <label
                htmlFor="password"
                className="block text-sm font-medium text-slate-700 mb-2"
              >
                Password
              </label>

              <div className="relative">

                <Lock
                  size={20}
                  className="absolute left-3 top-3.5 text-slate-400"
                />

                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  className="w-full border border-slate-300 rounded-lg pl-11 pr-12 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                />

                {/* Show or Hide Password */}

                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3.5 text-slate-500 hover:text-slate-900"
                >

                  {showPassword ? (
                    <EyeOff size={20} />
                  ) : (
                    <Eye size={20} />
                  )}

                </button>

              </div>

            </div>

            {/* Sign In Button */}

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg flex items-center justify-center gap-2 transition"
            >

              <LogIn size={20} />

              Sign In

            </button>

          </form>

          {/* Login Card Footer */}

          <div className="border-t border-slate-200 mt-6 pt-5">

            <div className="flex items-center justify-center gap-2 text-slate-500 text-sm">

              <ShieldCheck size={18} />

              Employee & HR Administration Portal

            </div>

          </div>

        </div>

      </main>

      <Footer />

    </div>

  );

}
