import { lazy, Suspense } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { ToastContainer, Slide } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Layout from "./Layout";
import UserGuard from "./Guards/UserGuard";
import AdminGuard from "./Guards/AdminGuard";
import Loading from "./components/Loading";
import PWAInstallPrompt from "./components/PWAInstallPrompt";
import Iridescence from "./components/Iridescence";
import MobileGestures from "./components/MobileGestures";
import { getUser } from "./utils/axios";

// Each page is downloaded only when it's first opened (smaller first load on phones)
const WelcomePage = lazy(() => import("./Pages/WelcomePage"));
const FeaturesPage = lazy(() => import("./Pages/FeaturesPage"));
const LoginSignup = lazy(() => import("./Pages/LoginSignup"));
const ProfileSetup = lazy(() => import("./Pages/ProfileSetup/ProfileSetup"));
const Browse = lazy(() => import("./Pages/Browse"));
const Random = lazy(() => import("./Pages/Random"));
const Likes = lazy(() => import("./Pages/Likes"));
const Chat = lazy(() => import("./Pages/Chat"));
const Profile = lazy(() => import("./Pages/Profile"));
const MatchesPage = lazy(() => import("./Pages/Matches"));
const AdminDashboard = lazy(() => import("./Pages/Admin/AdminDashboard"));
const Banned = lazy(() => import("./Pages/Banned"));
const Maintenance = lazy(() => import("./Pages/Maintenance"));
const NotFound = lazy(() => import("./components/NotFound"));

// Kept outside the component so the WebGL background isn't rebuilt on every render
const BG_COLOR = [0.4, 0.1, 0.5];

function AppRoutes() {
  const location = useLocation();
  const user = getUser();

  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        {/* Logged-in users skip the welcome page */}
        <Route
          path="/"
          element={user && location.pathname === "/" ? <Navigate to="/browse" replace /> : <WelcomePage />}
        />

        {/* Public pages */}
        <Route path="/features" element={<FeaturesPage />} />
        <Route path="/auth" element={<LoginSignup />} />
        <Route path="/profile-setup" element={<ProfileSetup />} />

        {/* Logged-in pages (shared header + bottom nav) */}
        <Route element={<UserGuard />}>
          <Route element={<Layout />}>
            <Route path="/browse" element={<Browse />} />
            <Route path="/random" element={<Random />} />
            <Route path="/likes" element={<Likes />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/matches" element={<MatchesPage />} />
          </Route>
        </Route>

        {/* Admin (AdminDashboard has its own nested routes) */}
        <Route element={<AdminGuard />}>
          <Route path="/admin" element={<Navigate to="/admin/users" replace />} />
          <Route path="/admin/*" element={<AdminDashboard />} />
        </Route>

        {/* Other pages */}
        <Route path="/banned" element={<Banned />} />
        <Route path="/maintenance" element={<Maintenance />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}

function App() {
  return (
    <div className="relative h-dvh w-full overflow-hidden font-app text-white">
      {/* Iridescent background for the whole app */}
      <div className="fixed inset-0 z-0">
        <Iridescence color={BG_COLOR} speed={1} amplitude={0.1} mouseReact={false} />
      </div>

      {/* Pull-down to refresh + swipe from left edge to go back (phones) */}
      <MobileGestures />

      <AppRoutes />

      <ToastContainer
        position="top-center"
        autoClose={2500}
        theme="dark"
        newestOnTop
        limit={2}
        closeButton={false}
        transition={Slide}
      />
      <PWAInstallPrompt />
    </div>
  );
}

export default App;
