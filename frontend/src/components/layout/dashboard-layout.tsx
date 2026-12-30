import { Outlet } from "react-router-dom";

import { Sidebar } from "./sidebar";
import { Header } from "./header";

export function DashboardLayout() {
  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />

      <div className="min-w-0 flex-1">
        <Header />

        <main className="p-4 md:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}