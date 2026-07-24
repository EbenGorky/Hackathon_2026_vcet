import { NavLink, Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../lib/AuthContext";
import { 
  FolderKanban, 
  Trash2, 
  GraduationCap, 
  BarChart3, 
  LayoutDashboard, 
  LogOut, 
  Bell, 
  ShieldCheck, 
  UserCheck, 
  Sparkles,
  BookOpen
} from "lucide-react";

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  const userRole = user?.role?.toLowerCase() || "student";
  const dashboardPath = `/${userRole}`;

  const navItems = [
    { to: dashboardPath, label: "Overview", icon: LayoutDashboard },
    { to: "/files", label: "File Vault", icon: FolderKanban },
    { to: "/classes", label: "Classes & Courses", icon: GraduationCap },
    { to: "/erp", label: "ERP & Analytics", icon: BarChart3 },
    { to: "/trash", label: "Trash", icon: Trash2 },
  ];

  // Helper to format breadcrumb
  const getCurrentPageTitle = () => {
    const path = location.pathname;
    if (path.includes("/student")) return "Student Portal";
    if (path.includes("/teacher")) return "Faculty Portal";
    if (path.includes("/admin")) return "System Administration";
    if (path.includes("/files")) return "File Repository";
    if (path.includes("/classes")) return "Academic Classes";
    if (path.includes("/erp")) return "ERP & Academic Analytics";
    if (path.includes("/trash")) return "Trash Bin";
    return "Dashboard";
  };

  return (
    <div className="min-h-screen bg-slate-50/60 flex text-slate-900 font-body">
      {/* Sidebar */}
      <aside className="w-64 bg-white/90 backdrop-blur-xl border-r border-slate-200/80 flex flex-col justify-between shadow-subtle z-20">
        <div>
          {/* Brand Header */}
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white font-bold shadow-md shadow-indigo-500/20">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-lg font-display font-bold tracking-tight text-slate-900 leading-tight">USAP</h1>
                <p className="text-[10px] uppercase tracking-wider font-semibold text-indigo-600">File & ERP Vault</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="px-3 py-4">
            <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Navigation</p>
            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                        isActive
                          ? "bg-indigo-50 text-indigo-600 shadow-sm font-semibold"
                          : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 transition-transform group-hover:scale-110" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </div>

        {/* User Footer Profile */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-3 p-2 rounded-xl bg-white border border-slate-100 shadow-sm">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold shadow-sm">
              {user?.name?.[0]?.toUpperCase() || "U"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-800 truncate">{user?.name}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[10px] font-medium bg-indigo-50 text-indigo-700 border border-indigo-100 capitalize">
                  {user?.role}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full mt-3 flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-500 hover:text-rose-600 hover:bg-rose-50/80 rounded-lg transition-colors border border-transparent hover:border-rose-100"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Viewport */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-16 bg-white/70 backdrop-blur-md border-b border-slate-200/60 px-8 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-display font-bold text-slate-800 tracking-tight">
              {getCurrentPageTitle()}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100/70 border border-slate-200/60 rounded-full text-xs text-slate-600 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Role: <strong className="capitalize text-slate-800">{user?.role}</strong></span>
            </div>

            <button 
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors relative"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-indigo-600 rounded-full ring-2 ring-white"></span>
            </button>
          </div>
        </header>

        {/* Page Main Content Area */}
        <main className="flex-1 p-8 overflow-y-auto animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

