import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaUserCog, FaKey, FaUser, FaEye, FaEyeSlash, FaInfoCircle } from "react-icons/fa";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import SavedLoginDropdown, {
  getSavedLogins,
  saveRecentLogin,
  removeSavedLogin,
} from "../components/SavedLoginDropdown";
import "./SuperAdminDashboard.css";

const SUPER_ADMIN_SAVED_KEY = "osm_saved_super_admin_logins";

const clearSuperAdminSession = () => {
  localStorage.removeItem("super_admin_token");
  localStorage.removeItem("super_admin_user_id");
  localStorage.removeItem("super_admin_name");
};

function SuperAdminLoginPage() {
  const navigate = useNavigate();
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [savedLogins, setSavedLogins] = useState(() => getSavedLogins(SUPER_ADMIN_SAVED_KEY));
  const [showSaved, setShowSaved] = useState(false);

  useEffect(() => {
    clearSuperAdminSession();
    window.addEventListener("pageshow", clearSuperAdminSession);
    return () => window.removeEventListener("pageshow", clearSuperAdminSession);
  }, []);

  const handleClear = () => {
    setUserId("");
    setPassword("");
    setError("");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const baseUrl = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
      const response = await fetch(`${baseUrl}/api/v1/super-admin/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: userId.trim(),
          password: password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Super Admin authentication failed");
      }

      localStorage.setItem("super_admin_token", data.access_token);
      localStorage.setItem("super_admin_user_id", data.user_id);
      localStorage.setItem("super_admin_name", data.name);
      setSavedLogins(
        saveRecentLogin(
          SUPER_ADMIN_SAVED_KEY,
          { userId: data.user_id || userId.trim(), password },
          "userId"
        )
      );

      navigate("/super-admin/dashboard");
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
              <FaUserCog />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800 leading-tight">
                OSM Super Admin
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Central Management Portal for Registering & Controlling Institutions
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="mt-4" autoComplete="on">
            <div className="mb-3 relative">
              <label htmlFor="super-admin-user-id" className="text-xs text-gray-500">Super Admin User ID</label>
              <div className="mt-1 flex items-center border border-gray-300 rounded-lg px-3 py-2 focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-100 bg-white">
                <FaUser className="text-gray-400 mr-2 text-xs shrink-0" />
                <input
                  id="super-admin-user-id"
                  name="superAdminUserId"
                  type="text"
                  autoComplete="off"
                  placeholder="e.g. SUPERADMIN"
                  value={userId}
                  onFocus={() => setShowSaved(true)}
                  onBlur={() => setShowSaved(false)}
                  onChange={(e) => {
                    setUserId(e.target.value);
                    setShowSaved(true);
                    if (error) setError("");
                  }}
                  className="w-full outline-none text-sm bg-transparent text-gray-800"
                  disabled={loading}
                  required
                />
              </div>

              <SavedLoginDropdown
                items={savedLogins.filter(
                  (item) =>
                    !userId.trim() ||
                    savedLogins.some((s) => s.userId.toLowerCase() === userId.trim().toLowerCase()) ||
                    item.userId.toLowerCase().includes(userId.trim().toLowerCase())
                )}
                visible={showSaved}
                idField="userId"
                subtitleFn={(item) => "•".repeat(Math.min(12, (item.password || "").length || 8))}
                onSelect={(item) => {
                  setUserId(item.userId || "");
                  setPassword(item.password || "");
                  setError("");
                  setShowSaved(false);
                }}
                onRemove={(id) => setSavedLogins(removeSavedLogin(SUPER_ADMIN_SAVED_KEY, id, "userId"))}
                onClose={() => setShowSaved(false)}
              />
            </div>

            <div className="mb-3">
              <label htmlFor="super-admin-password" className="text-xs text-gray-500">Password</label>
              <div className="mt-1 flex items-center border border-gray-300 rounded-lg px-3 py-2 focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-100 bg-white">
                <FaKey className="text-gray-400 mr-2 text-xs shrink-0" />
                <input
                  id="super-admin-password"
                  name="superAdminPassword"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError("");
                  }}
                  className="w-full outline-none text-sm bg-transparent text-gray-800"
                  autoComplete="current-password"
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
              Only authorized Super Administrators can access this portal.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default SuperAdminLoginPage;
