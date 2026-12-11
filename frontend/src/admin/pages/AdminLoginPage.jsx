import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../shared/components/Navbar";
import Footer from "../../shared/components/Footer";
import AdminLoginCard from "../components/AdminLoginCard";

const clearAdminSession = () => {
  const adminToken = localStorage.getItem("adminToken") || localStorage.getItem("admin_token");
  const accessToken = localStorage.getItem("access_token");
  if (adminToken && accessToken === adminToken) {
    localStorage.removeItem("access_token");
  }
  localStorage.removeItem("adminToken");
  localStorage.removeItem("admin_token");
  localStorage.removeItem("token_type");
  localStorage.removeItem("admin_user");
  localStorage.removeItem("admin");
};

function AdminLoginPage() {
  const navigate = useNavigate();

  useEffect(() => {
    clearAdminSession();
    window.addEventListener("pageshow", clearAdminSession);
    return () => window.removeEventListener("pageshow", clearAdminSession);
  }, []);

  return (
    <div className="h-screen flex flex-col bg-white admin-login-page overflow-hidden">
      {/* Navbar */}
      <Navbar onBack={() => navigate("/")} />

      {/* Main Content */}
      <main className="flex-1 bg-gray-50 flex items-center justify-center py-2 px-4 admin-login-main min-h-0 overflow-y-auto">
        <AdminLoginCard />
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}

export default AdminLoginPage;