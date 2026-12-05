import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaBuilding, FaKey, FaEye, FaEyeSlash, FaInfoCircle } from "react-icons/fa";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./InstitutionDashboard.css";

function InstitutionLoginPage() {
  const navigate = useNavigate();
  const [instituteId, setInstituteId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleClear = () => {
    setInstituteId("");
    setPassword("");
    setError("");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const baseUrl = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
      const response = await fetch(`${baseUrl}/api/v1/institution/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          institute_id: instituteId.trim(),
          password: password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Institution authentication failed");
      }

      // Save token and session info
      localStorage.setItem("institution_token", data.access_token);
      localStorage.setItem("institute_id", data.institute_id);
      localStorage.setItem("institution_name", data.name);

      navigate("/institution/dashboard");
    } catch (err) {
      setError(err.message || "Failed to connect to backend service.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white admin-login-page">
      <Navbar onBack={() => navigate("/")} />

      <main className="flex-1 bg-gray-50 flex items-center justify-center py-6 px-4 admin-login-main">
        <div className="w-[480px] max-w-full bg-white rounded-xl border border-gray-200 shadow-xl p-6 my-auto">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-100 text-blue-700 flex items-center justify-center text-lg shrink-0">
              <FaBuilding />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800 leading-tight">
                Institution Portal
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Sign in to manage Admin & Uploader accounts for your organization
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="mt-4">
            <div className="mb-3">
              <label className="text-xs text-gray-500">Institute ID</label>
              <div className="mt-1 flex items-center border border-gray-300 rounded-lg px-3 py-2 focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-100 bg-white">
                <FaBuilding className="text-gray-400 mr-2 text-xs shrink-0" />
                <input
                  type="text"
                  placeholder="e.g. INST-001"
                  value={instituteId}
                  onChange={(e) => {
                    setInstituteId(e.target.value);
                    if (error) setError("");
                  }}
                  className="w-full outline-none text-sm bg-transparent text-gray-800"
                  disabled={loading}
                  required
                />
              </div>
            </div>

            <div className="mb-3">
              <label className="text-xs text-gray-500">Password</label>
              <div className="mt-1 flex items-center border border-gray-300 rounded-lg px-3 py-2 focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-100 bg-white">
                <FaKey className="text-gray-400 mr-2 text-xs shrink-0" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError("");
                  }}
                  className="w-full outline-none text-sm bg-transparent text-gray-800"
                  autoComplete="new-password"
                  disabled={loading}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-gray-400 hover:text-gray-600 focus:outline-none cursor-pointer ml-2"
                  title={showPassword ? "Hide Password" : "Show Password"}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            {error && (
              <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5">
                <p className="text-xs text-red-600">{error}</p>
              </div>
            )}

            <div className="flex gap-3 mt-4">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-blue-700 hover:bg-blue-800 disabled:bg-blue-400 disabled:cursor-not-allowed text-white font-semibold py-2 rounded-lg transition text-sm cursor-pointer"
              >
                {loading ? "Authenticating..." : "Login"}
              </button>

              <button
                type="button"
                onClick={handleClear}
                disabled={loading}
                className="w-24 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition font-medium text-gray-700 text-sm cursor-pointer bg-white"
              >
                Clear
              </button>
            </div>
          </form>

          <div className="mt-4 bg-gray-100 rounded-lg p-2.5 flex gap-2 items-center">
            <FaInfoCircle className="text-blue-600 shrink-0 text-xs" />
            <p className="text-[11px] text-gray-600">
              Only registered institutions can access this portal.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default InstitutionLoginPage;
