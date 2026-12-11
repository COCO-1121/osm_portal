import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import "./DashboardLayout.css";

const isJwtExpired = (token) => {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return true;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const payload = JSON.parse(atob(padded));
    return Boolean(payload?.exp && payload.exp * 1000 <= Date.now());
  } catch {
    return true;
  }
};

const hasExaminerToken = () => {
  const token =
    localStorage.getItem("examinerToken")?.trim() ||
    localStorage.getItem("examiner_token")?.trim();
  if (!token || isJwtExpired(token)) {
    localStorage.removeItem("examinerToken");
    localStorage.removeItem("examiner_token");
    return false;
  }
  return true;
};

const checkBankDetailsComplete = () =>
  localStorage.getItem("examiner_bank_details_updated") === "true";

export default function DashboardLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(hasExaminerToken);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const verifyAuth = () => setIsAuthenticated(hasExaminerToken());
    verifyAuth();
    window.addEventListener("pageshow", verifyAuth);
    window.addEventListener("popstate", verifyAuth);
    window.addEventListener("focus", verifyAuth);
    window.addEventListener("storage", verifyAuth);
    return () => {
      window.removeEventListener("pageshow", verifyAuth);
      window.removeEventListener("popstate", verifyAuth);
      window.removeEventListener("focus", verifyAuth);
      window.removeEventListener("storage", verifyAuth);
    };
  }, [location.pathname]);

  const isInstructionsAccepted = localStorage.getItem("examiner_instructions_accepted") === "true";
  const isBankUpdated = checkBankDetailsComplete();
  const currentPath = location.pathname;
  const isExaminerProtected = currentPath !== "/examiner/login" && currentPath !== "/login";

  const needsInstructions = isExaminerProtected && !isInstructionsAccepted && currentPath !== "/examiner/instructions";
  const needsBankDetails = isExaminerProtected && isInstructionsAccepted && !isBankUpdated && currentPath !== "/examiner/bank-details" && currentPath !== "/examiner/instructions";

  useEffect(() => {
    if (!isAuthenticated || !hasExaminerToken()) {
      return;
    }

    if (needsInstructions) {
      navigate("/examiner/instructions", { replace: true });
      return;
    }

    if (needsBankDetails) {
      navigate("/examiner/bank-details", { replace: true });
      return;
    }
  }, [isAuthenticated, needsInstructions, needsBankDetails, navigate]);

  if (!isAuthenticated || !hasExaminerToken()) {
    return <Navigate to="/examiner/login" replace state={{ from: location.pathname }} />;
  }

  return (
    <div className="dashboard">

      <Navbar toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} showExaminerProfile />

      <div className="dashboard-body">

        <Sidebar isOpen={isSidebarOpen} />

        <div className="dashboard-content">

          {!needsInstructions && !needsBankDetails ? <Outlet /> : null}

        </div>

      </div>

    </div>
  );
}