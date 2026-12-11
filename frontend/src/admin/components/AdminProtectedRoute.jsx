import PortalProtectedRoute from "../../shared/components/PortalProtectedRoute";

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

const isJwtExpired = (token) => {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return true;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const payload = JSON.parse(atob(padded));
    if (payload?.exp && payload.exp * 1000 <= Date.now()) {
      return true;
    }
    return false;
  } catch {
    return true;
  }
};

const validateAdminSession = () => {
  const token =
    localStorage.getItem("adminToken")?.trim() ||
    localStorage.getItem("admin_token")?.trim();
  if (!token || isJwtExpired(token)) {
    clearAdminSession();
    return false;
  }

  const storedUser = localStorage.getItem("admin_user");
  if (!storedUser) return true;
  try {
    const user = JSON.parse(storedUser);
    const isAdmin = !user?.role || user.role === "ADMIN";
    if (!isAdmin) {
      clearAdminSession();
    }
    return isAdmin;
  } catch (e) {
    console.error("Error parsing admin user token:", e);
    clearAdminSession();
    return false;
  }
};

function AdminProtectedRoute() {
  return (
    <PortalProtectedRoute
      tokenKeys={["adminToken", "admin_token"]}
      redirectTo="/admin/login"
      validateSession={validateAdminSession}
    />
  );
}

export default AdminProtectedRoute;