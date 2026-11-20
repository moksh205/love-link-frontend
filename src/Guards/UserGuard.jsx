import { Navigate, Outlet } from "react-router-dom";
import { useEffect, useState } from "react";
import { fetchUser, getUser, clearAuth } from "../utils/axios";
import Loading from "../components/Loading";

// Lets only logged-in, verified, non-banned users into the app pages
export default function UserGuard() {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const verifyUser = async () => {
      // No user stored (not logged in)
      if (!getUser()) {
        setIsLoading(false);
        return;
      }

      try {
        const userData = await fetchUser();
        if (!userData?.isBanned && userData?.isVerified) setIsAuthenticated(true);
      } catch {
        clearAuth();
      } finally {
        setIsLoading(false);
      }
    };

    verifyUser();
  }, []);

  if (isLoading) return <Loading />;
  return isAuthenticated ? <Outlet /> : <Navigate to="/auth" replace />;
}
