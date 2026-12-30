import {
  Activity,
  Layers3,
  LayoutDashboard,
  ListTodo,
} from "lucide-react";
import { NavLink } from "react-router-dom";

import { cn } from "@/lib/utils";

const navigation = [
  {
    label: "Overview",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    label: "Jobs",
    href: "/jobs",
    icon: ListTodo,
  },
  {
    label: "System",
    href: "/system",
    icon: Activity,
  },
];

export function Sidebar() {
  return (
    <aside className="hidden h-screen w-60 shrink-0 flex-col border-r bg-sidebar md:sticky md:top-0 md:flex">
      <div className="flex h-16 items-center gap-3 border-b px-6">
        <Layers3 className="size-7 text-emerald-500" />

        <div>
          <h1 className="text-lg font-bold tracking-tight">
            NEXUS
          </h1>
          <p className="text-xs text-muted-foreground">
            Task Processing Platform
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        <p className="mb-3 px-3 text-xs font-medium uppercase text-muted-foreground">
          Workspace
        </p>

        {navigation.map((item) => (
          <NavLink
            key={item.href}
            to={item.href}
            end={item.href === "/"}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                isActive
                  ? "bg-accent font-medium text-accent-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
              )
            }
          >
            <item.icon className="size-4" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t p-4">
        <p className="text-xs text-muted-foreground">
          Nexus Engine v1.0.0
        </p>
      </div>
    </aside>
  );
}