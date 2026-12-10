import PortalProtectedRoute from "../../shared/components/PortalProtectedRoute";

const validateAdminSession = () => {
  const storedUser = localStorage.getItem("admin_user");
  if (!storedUser) return true;
  try {
    const user = JSON.parse(storedUser);
    return !user?.role || user.role === "ADMIN";
  } catch (e) {
    console.error("Error parsing admin user token:", e);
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