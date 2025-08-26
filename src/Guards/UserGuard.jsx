// import { Navigate, Outlet } from "react-router-dom";
// import { useEffect, useState } from "react";
// import { fetchUser, getUser, clearAuth } from "../utils/axios";
// import Banned from "../Pages/Banned";
// import Loading from "../components/Loading";

// export default function UserGuard() {
//   const [isLoading, setIsLoading] = useState(true);
//   const [isAuthenticated, setIsAuthenticated] = useState(false);
//   const [isBanned, setIsBanned] = useState(false);

//   useEffect(() => {
//     const verifyUser = async () => {
//       const storedUser = getUser();

//       // No user stored (not logged in)
//       if (!storedUser) {
//         setIsAuthenticated(false);
//         setIsLoading(false);
//         return;
//       }

//       try {
//         const data = await fetchUser();

//         if (data?.isBanned) {
//           setIsBanned(true);
//         } else if (data?.isVerified) {
//           setIsAuthenticated(true);
//         }
//         // You can optionally check for other conditions here (e.g. suspended, etc.)
//       } catch (error) {
//         console.error("Failed to verify user", error);
//         clearAuth();
//       } finally {
//         setIsLoading(false);
//       }
//     };

//     verifyUser();
//   }, []);

//   if (isLoading) return <Loading/>;

//   if (isBanned) return <Banned />;

//   return isAuthenticated ? <Outlet /> : <Navigate to="/auth" replace />;
// }


import { Navigate, Outlet } from "react-router-dom";
import { useEffect, useState } from "react";
import { fetchUser, getUser, clearAuth } from "../utils/axios";
// import { checkMaintenance } from "../api/misc"; // ⬅️ New import
import { checkMaintenance } from "../api/admin";
import Banned from "../Pages/Banned";
import Loading from "../components/Loading";

export default function UserGuard() {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isBanned, setIsBanned] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  useEffect(() => {
    const verifyUser = async () => {
      const storedUser = getUser();

      // No user stored (not logged in)
      if (!storedUser) {
        setIsAuthenticated(false);
        setIsLoading(false);
        return;
      }

      try {
        const [userData, isMaintenance] = await Promise.all([
          fetchUser(),        // your current user API
          checkMaintenance(), // new call
        ]);

        setMaintenanceMode(isMaintenance);

        if (userData?.isBanned) {
          setIsBanned(true);
        } else if (userData?.isVerified) {
          setIsAuthenticated(true);
        }

        // Capture admin role (you can change the check if it's different)
        if (userData?.role === "ADMIN") {
          setIsAdmin(true);
        }

      } catch (error) {
        // console.error("Failed to verify user", error);
        clearAuth();
      } finally {
        setIsLoading(false);
      }
    };

    verifyUser();
  }, []);

  if (isLoading) return <Loading />;

  // if (isBanned) return <Banned />;

  // ⛔ Show maintenance message if active and user is NOT admin
  // if (maintenanceMode && !isAdmin) {
  //   return (
  //     <div className="min-h-screen flex items-center justify-center bg-black text-white text-center p-8">
  //       <div>
  //         <h1 className="text-3xl font-bold mb-4">We'll be back soon!</h1>
  //         <p className="text-white/70">
  //           We are collecting some data and doing maintenance. Please check back shortly.
  //         </p>
  //       </div>
  //     </div>
  //   );
  // }

  return isAuthenticated ? <Outlet /> : <Navigate to="/auth" replace />;
}
