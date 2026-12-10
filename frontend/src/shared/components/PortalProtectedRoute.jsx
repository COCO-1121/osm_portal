import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";

function checkKeysAuthorized(tokenKeys, validateSession) {
  const hasToken = tokenKeys.some((key) => {
    const val = localStorage.getItem(key);
    return Boolean(val && val.trim());
  });
  if (!hasToken) return false;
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
