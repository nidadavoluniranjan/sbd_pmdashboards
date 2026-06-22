import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import { Toaster } from "sonner";

export default function Layout() {
  return (
    <div className="min-h-screen bg-[#F9FAFB]">
      <Sidebar />
      <main className="ml-64 min-h-screen">
        <Outlet />
      </main>
      <Toaster position="bottom-right" />
    </div>
  );
}
