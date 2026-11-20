import { Routes, Route, useNavigate } from "react-router-dom";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import UsersPage from "./UsersPage";
import NotFound from "../../components/NotFound";
import { IconButton } from "../../components/ui";

export default function AdminDashboard() {
  const navigate = useNavigate();

  return (
    <div className="fixed inset-0 overflow-y-auto font-app text-white antialiased">
      <header className="sticky top-0 z-20 border-b border-line bg-black/25 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center gap-3 px-4 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2">
          <IconButton label="Back to app" onClick={() => navigate("/browse")}>
            <ArrowLeft className="h-5 w-5" aria-hidden />
          </IconButton>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-pink-400" aria-hidden />
            <h1 className="text-lg font-bold">Admin</h1>
          </div>
        </div>
      </header>

      <main className="relative mx-auto max-w-4xl px-4 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <Routes>
          <Route path="users" element={<UsersPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  );
}
