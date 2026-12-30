import { Layers3 } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

export function Header() {
  const { pathname } = useLocation();

  const pageName = pathname.startsWith("/jobs")
    ? "Jobs"
    : pathname === "/system"
      ? "System"
      : "Overview";

  return (
    <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
      <div className="flex h-16 items-center justify-between px-6">
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">
            Workspace
          </span>

          <span className="text-muted-foreground">/</span>

          <span className="font-medium">{pageName}</span>
        </div>

        <div className="flex items-center gap-2">
          <Layers3 className="size-4 text-emerald-500" />
          <span className="text-sm font-medium">
            Nexus Console
          </span>
        </div>
      </div>

      <nav className="flex gap-4 border-t px-6 py-3 text-sm md:hidden">
        <Link to="/">Overview</Link>
        <Link to="/jobs">Jobs</Link>
        <Link to="/system">System</Link>
      </nav>
    </header>
  );
}