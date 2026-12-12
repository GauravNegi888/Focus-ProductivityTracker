import { useState } from "react";
import {
  LayoutDashboard,
  ChartNoAxesCombined,
  CalendarDays,
  Settings,
  Menu,
} from "lucide-react";

export default function Sidebar({ activeTab, setActiveTab }) {
  const [collapsed, setCollapsed] = useState(false);

  const navigation = [
    { name: "Stats", icon: LayoutDashboard },
    { name: "Reports", icon: ChartNoAxesCombined },
  ];

  return (
    <aside className={`sticky top-0 flex h-screen shrink-0 flex-col border-r border-border bg-sidebar px-3 py-6 transition-all duration-200 ${collapsed ? "w-[76px]" : "w-[245px]"}`}>
      <div className={`mb-14 flex items-center ${collapsed ? "justify-center" : "justify-between"} gap-2`}>
        {!collapsed && (
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-accent text-xl font-bold text-black">F</div>
            <span className="text-2xl font-bold text-white">Focus.</span>
          </div>
        )}

        <button onClick={() => setCollapsed(!collapsed)} className="rounded-lg border border-border p-2 text-gray-400 hover:text-white">
          <Menu size={19} />
        </button>
      </div>

      {!collapsed && (
        <p className="mb-4 pl-2 text-[10px] font-bold tracking-[2px] text-gray-500">
          WORKSPACE
        </p>
      )}

      <nav className="flex flex-col gap-2">
        {navigation.map(({ name, icon: Icon }) => (
          <button
            key={name}
            onClick={() => setActiveTab(name)}
            title={collapsed ? name : ""}
            className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition ${
              activeTab === name
                ? "bg-[#282e21] font-semibold text-accent"
                : "text-gray-400 hover:bg-[#222329] hover:text-white"
            } ${collapsed ? "justify-center" : ""}`}
          >
            <Icon size={19} />
            {!collapsed && name}
          </button>
        ))}
      </nav>

      <div className="mt-auto flex flex-col gap-2">
        <button title="Calendar" className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-gray-400 hover:bg-[#222329] hover:text-white ${collapsed ? "justify-center" : ""}`}>
          <CalendarDays size={19} />
          {!collapsed && "Calendar"}
        </button>

        <button title="Settings" className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-gray-400 hover:bg-[#222329] hover:text-white ${collapsed ? "justify-center" : ""}`}>
          <Settings size={19} />
          {!collapsed && "Settings"}
        </button>

        {!collapsed && (
          <div className="mt-4 flex items-center gap-3 border-t border-border pt-5">
            <div className="grid h-9 w-9 place-items-center rounded-full bg-[#34363e] text-white">G</div>
            <div>
              <p className="text-xs font-semibold text-white">Personal Space</p>
              <p className="mt-1 text-[10px] text-gray-500">My productivity</p>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
