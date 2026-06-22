import { NavLink } from "react-router-dom";
import {
  LayoutDashboard, Users, Layers, Building2, Bug, CalendarRange, Table2, Activity,
} from "lucide-react";

const NAV = [
  { to: "/", label: "Overview", icon: LayoutDashboard, testid: "nav-overview" },
  { to: "/resources", label: "Resources & Cost", icon: Users, testid: "nav-resources" },
  { to: "/features", label: "Features", icon: Layers, testid: "nav-features" },
  { to: "/stakeholders", label: "Stakeholders", icon: Building2, testid: "nav-stakeholders" },
  { to: "/jira", label: "JIRA Tracker", icon: Bug, testid: "nav-jira" },
  { to: "/timeline", label: "Timeline", icon: CalendarRange, testid: "nav-timeline" },
  { to: "/explorer", label: "Data Explorer", icon: Table2, testid: "nav-explorer" },
];

export default function Sidebar() {
  return (
    <aside
      data-testid="sidebar"
      className="w-64 fixed left-0 top-0 h-screen border-r border-gray-200 bg-white z-40 flex flex-col"
    >
      <div className="px-6 py-6 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 bg-black flex items-center justify-center">
            <Activity className="h-4 w-4 text-white" />
          </div>
          <div>
            <div className="font-display font-bold text-[15px] tracking-tight">PRISM</div>
            <div className="text-[10px] tracking-[0.18em] uppercase text-gray-500 font-semibold">PM Analytics</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5">
        <div className="eyebrow px-3 mb-3">Reports</div>
        {NAV.map(({ to, label, icon: Icon, testid }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            data-testid={testid}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-sm transition-colors ${
                isActive ? "bg-black text-white" : "text-gray-700 hover:bg-gray-100"
              }`
            }
          >
            <Icon className="h-4 w-4" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="px-6 py-4 border-t border-gray-200">
        <div className="eyebrow mb-1">Workspace</div>
        <div className="text-sm font-medium text-gray-900">ACME Engineering</div>
        <div className="text-xs text-gray-500">Q1 2026 reporting cycle</div>
      </div>
    </aside>
  );
}
