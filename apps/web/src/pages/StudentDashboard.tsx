import { useState, useEffect } from "react";
import { useAuth } from "../lib/AuthContext";
import { api } from "../lib/api";
import { useNavigate } from "react-router-dom";
import { Clock, FolderKanban, Award, GraduationCap, ArrowRight, Calendar, Sparkles, AlertCircle } from "lucide-react";

interface DashboardData {
  upcomingDeadlines: { id: string; title: string; className: string; dueDate: string }[];
  fileCount: number;
  attendance: { total: number; present: number; percentage: number };
  classes: { id: string; name: string; subject: string }[];
}

export default function StudentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<DashboardData>({
    upcomingDeadlines: [],
    fileCount: 0,
    attendance: { total: 0, present: 0, percentage: 0 },
    classes: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [files, classes] = await Promise.all([
          api<any[]>("/files"),
          api<any[]>("/classes"),
        ]);

        let deadlines: DashboardData["upcomingDeadlines"] = [];
        for (const cls of classes) {
          try {
            const assignments = await api<any[]>(`/classes/${cls.id}/assignments`);
            for (const a of assignments) {
              if (new Date(a.dueDate) > new Date()) {
                deadlines.push({
                  id: a.id,
                  title: a.title,
                  className: cls.name,
                  dueDate: a.dueDate,
                });
              }
            }
          } catch {}
        }

        deadlines.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
        deadlines = deadlines.slice(0, 5);

        setData({
          upcomingDeadlines: deadlines,
          fileCount: files.length,
          attendance: { total: 0, present: 0, percentage: 0 },
          classes: classes.map((c: any) => ({ id: c.id, name: c.name, subject: c.subject })),
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3">
        <div className="w-10 h-10 border-4 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin"></div>
        <p className="text-sm font-medium text-slate-500">Loading student workspace...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-purple-900 text-white p-8 shadow-xl">
        <div className="absolute right-0 top-0 w-96 h-96 bg-white/5 rounded-full filter blur-2xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-indigo-200 text-xs font-semibold uppercase tracking-wider mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Student Academic Hub</span>
            </div>
            <h1 className="text-3xl font-display font-extrabold tracking-tight">
              Welcome back, {user?.name}!
            </h1>
            <p className="text-indigo-200 text-sm mt-1 max-w-xl">
              Track your coursework, store files safely, and review upcoming deadlines in one unified portal.
            </p>
          </div>
          <button 
            onClick={() => navigate("/files")}
            className="self-start md:self-auto inline-flex items-center gap-2 bg-white text-indigo-950 hover:bg-indigo-50 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all shadow-md active:scale-95"
          >
            <span>Open Drive Vault</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Stat 1 */}
        <div 
          onClick={() => navigate("/classes")}
          className="group bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all cursor-pointer relative overflow-hidden"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Upcoming Assignments</span>
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-4xl font-display font-extrabold text-slate-900">{data.upcomingDeadlines.length}</span>
            <span className="text-xs font-medium text-slate-500">due soon</span>
          </div>
          <p className="text-xs text-indigo-600 font-semibold mt-3 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
            <span>View all assignments</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </p>
        </div>

        {/* Stat 2 */}
        <div 
          onClick={() => navigate("/files")}
          className="group bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all cursor-pointer relative overflow-hidden"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Drive Files</span>
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center">
              <FolderKanban className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-4xl font-display font-extrabold text-slate-900">{data.fileCount}</span>
            <span className="text-xs font-medium text-slate-500">items in vault</span>
          </div>
          <p className="text-xs text-indigo-600 font-semibold mt-3 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
            <span>Manage documents</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </p>
        </div>

        {/* Stat 3 */}
        <div 
          onClick={() => navigate("/erp")}
          className="group bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all cursor-pointer relative overflow-hidden"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Attendance Tracker</span>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-4xl font-display font-extrabold text-slate-900">
              {data.attendance.total > 0 ? `${data.attendance.percentage}%` : "—"}
            </span>
            <span className="text-xs font-medium text-slate-500">overall rate</span>
          </div>
          <p className="text-xs text-indigo-600 font-semibold mt-3 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
            <span>Check ERP report</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </p>
        </div>
      </div>

      {/* Deadlines Section */}
      {data.upcomingDeadlines.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-indigo-600" />
              <h2 className="text-lg font-display font-bold text-slate-900">Upcoming Deadlines</h2>
            </div>
            <span className="text-xs text-slate-400 font-medium">{data.upcomingDeadlines.length} pending</span>
          </div>

          <div className="divide-y divide-slate-100">
            {data.upcomingDeadlines.map((d) => {
              const due = new Date(d.dueDate);
              const now = new Date();
              const hrsLeft = (due.getTime() - now.getTime()) / 3600000;
              const isUrgent = hrsLeft <= 24;

              return (
                <div key={d.id} className="py-3.5 flex items-center justify-between first:pt-0 last:pb-0 hover:bg-slate-50/60 px-3 rounded-xl transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${isUrgent ? "bg-rose-500 animate-pulse" : "bg-indigo-500"}`}></div>
                    <div>
                      <p className="font-semibold text-slate-800 text-sm">{d.title}</p>
                      <p className="text-xs text-slate-500">{d.className}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-3 py-1 rounded-lg font-semibold border ${
                      isUrgent 
                        ? "bg-rose-50 text-rose-600 border-rose-200/80" 
                        : "bg-slate-100 text-slate-600 border-slate-200/60"
                    }`}>
                      Due {due.toLocaleDateString()}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Enrolled Classes */}
      {data.classes.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-indigo-600" />
              <h2 className="text-lg font-display font-bold text-slate-900">Enrolled Courses</h2>
            </div>
            <button 
              onClick={() => navigate("/classes")} 
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              View Class Hub →
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.classes.map((cls) => (
              <div 
                key={cls.id} 
                onClick={() => navigate("/classes")}
                className="group p-4 rounded-xl border border-slate-200/70 bg-slate-50/40 hover:bg-white hover:border-indigo-200 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">
                    {cls.subject}
                  </span>
                  <h3 className="font-display font-bold text-slate-800 text-base mt-2 group-hover:text-indigo-600 transition-colors">
                    {cls.name}
                  </h3>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/40 flex items-center justify-between text-xs text-slate-500 font-medium">
                  <span>View Course Content</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

