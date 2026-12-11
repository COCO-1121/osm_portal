import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";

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

function checkKeysAuthorized(tokenKeys, validateSession) {
  let hasValidToken = false;
  for (const key of tokenKeys) {
    const val = localStorage.getItem(key)?.trim();
    if (!val) continue;
    if (isJwtExpired(val)) {
      localStorage.removeItem(key);
    } else {
      hasValidToken = true;
    }
  }
  if (!hasValidToken) return false;
  if (typeof validateSession === "function") {
    return Boolean(validateSession());
  }
  return true;
}

function PortalProtectedRoute({ tokenKeys, redirectTo, validateSession, children }) {
  const location = useLocation();
  const [authorized, setAuthorized] = useState(() =>
    checkKeysAuthorized(tokenKeys, validateSession)
  );

  useEffect(() => {
    const verifyAuth = () => {
      setAuthorized(checkKeysAuthorized(tokenKeys, validateSession));
    };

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
  }, [location.pathname, tokenKeys, validateSession]);

  if (!authorized || !checkKeysAuthorized(tokenKeys, validateSession)) {
    return <Navigate to={redirectTo} replace state={{ from: location.pathname }} />;
  }

  return children || <Outlet />;
}

export default PortalProtectedRoute;
