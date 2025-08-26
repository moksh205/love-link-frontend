// src/Layout.jsx
import Iridescence from "./components/Iridescence";
import BottomGlassNavbar from "./components/BottomNavBar";
import { Outlet } from "react-router-dom";

export default function Layout() {
  return (
    <div className="relative w-full h-screen overflow-hidden">
      {/* Iridescence background */}
      <div className="absolute inset-0 -z-10">
        <Iridescence color={[0.4, 0.1, 0.5]} speed={1} amplitude={0.1} mouseReact={false} />
      </div>

      {/* Main content */}
      <main className="h-full overflow-y-auto pt-4 pb-28 px-4">
        <Outlet />
      </main>

      {/* Navbar */}
      <BottomGlassNavbar />
    </div>
  );
}
