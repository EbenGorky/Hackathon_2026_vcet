import { useState, useEffect } from "react";
import { useAuth } from "../lib/AuthContext";
import { api } from "../lib/api";
import { useNavigate } from "react-router-dom";
import { BookOpen, CheckSquare, Users, Sparkles, ArrowRight, Clock, Copy } from "lucide-react";

interface DashboardData {
  classes: { id: string; name: string; subject: string; joinCode: string; studentCount: number; assignmentCount: number }[];
  pendingSubmissions: { id: string; title: string; className: string; submittedAt: string }[];
  totalStudents: number;
}

export default function TeacherDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<DashboardData>({
    classes: [],
    pendingSubmissions: [],
    totalStudents: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const classes = await api<any[]>("/classes");
        
        let totalStudents = 0;
        let pendingSubs: DashboardData["pendingSubmissions"] = [];
        
        for (const cls of classes) {
          totalStudents += cls._count?.enrollments || 0;
          
          try {
            const assignments = await api<any[]>(`/classes/${cls.id}/assignments`);
            for (const a of assignments) {
              try {
                const submissions = await api<any[]>(`/assignments/${a.id}/submissions`);
                const ungraded = submissions.filter((s: any) => s.status !== "graded");
                for (const s of ungraded) {
                  pendingSubs.push({
                    id: s.id,
                    title: a.title,
                    className: cls.name,
                    submittedAt: s.submittedAt,
                  });
                }
              } catch {}
            }
          } catch {}
        }
        
        pendingSubs.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
        pendingSubs = pendingSubs.slice(0, 5);
        
        setData({
          classes: classes.map((c: any) => ({
            id: c.id,
            name: c.name,
            subject: c.subject,
            joinCode: c.joinCode,
            studentCount: c._count?.enrollments || 0,
            assignmentCount: c._count?.assignments || 0,
          })),
          pendingSubmissions: pendingSubs,
          totalStudents,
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
        <p className="text-sm font-medium text-slate-500">Loading faculty dashboard...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Faculty Hero */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-8 shadow-xl">
        <div className="absolute right-0 top-0 w-96 h-96 bg-indigo-500/10 rounded-full filter blur-2xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-indigo-200 text-xs font-semibold uppercase tracking-wider mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Faculty Dashboard</span>
            </div>
            <h1 className="text-3xl font-display font-extrabold tracking-tight">
              Welcome, Prof. {user?.name}!
            </h1>
            <p className="text-slate-300 text-sm mt-1 max-w-xl">
              Create assignments, monitor student progress, review submissions, and manage course materials.
            </p>
          </div>
          <button 
            onClick={() => navigate("/classes")}
            className="self-start md:self-auto inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition-all shadow-md active:scale-95"
          >
            <span>Manage Classes</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div 
          onClick={() => navigate("/classes")}
          className="group bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Active Classes</span>
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-4xl font-display font-extrabold text-slate-900">{data.classes.length}</span>
            <span className="text-xs font-medium text-slate-500">courses taught</span>
          </div>
          <p className="text-xs text-indigo-600 font-semibold mt-3 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
            <span>View course catalog</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </p>
        </div>

        <div 
          onClick={() => navigate("/classes")}
          className="group bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Needs Grading</span>
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
              <CheckSquare className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-4xl font-display font-extrabold text-slate-900">{data.pendingSubmissions.length}</span>
            <span className="text-xs font-medium text-slate-500">submissions</span>
          </div>
          <p className="text-xs text-indigo-600 font-semibold mt-3 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
            <span>Grade assignments</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Enrolled</span>
            <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-600 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-4xl font-display font-extrabold text-slate-900">{data.totalStudents}</span>
            <span className="text-xs font-medium text-slate-500">students overall</span>
          </div>
          <p className="text-xs text-slate-400 mt-3">across all active courses</p>
        </div>
      </div>

      {/* Pending Submissions */}
      {data.pendingSubmissions.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-indigo-600" />
              <h2 className="text-lg font-display font-bold text-slate-900">Recent Student Submissions</h2>
            </div>
            <span className="text-xs text-slate-400 font-medium">{data.pendingSubmissions.length} pending</span>
          </div>

          <div className="divide-y divide-slate-100">
            {data.pendingSubmissions.map((s) => (
              <div key={s.id} className="py-3.5 flex items-center justify-between hover:bg-slate-50/60 px-3 rounded-xl transition-colors">
                <div>
                  <p className="font-semibold text-slate-800 text-sm">{s.title}</p>
                  <p className="text-xs text-slate-500">{s.className}</p>
                </div>
                <span className="text-xs font-medium text-slate-400 bg-slate-100 px-2.5 py-1 rounded-lg">
                  Submitted {new Date(s.submittedAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Classes Grid */}
      {data.classes.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-600" />
              <h2 className="text-lg font-display font-bold text-slate-900">Your Classes</h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.classes.map((cls) => (
              <div 
                key={cls.id}
                onClick={() => navigate("/classes")}
                className="group p-5 rounded-2xl border border-slate-200/70 bg-slate-50/40 hover:bg-white hover:border-indigo-200 hover:shadow-md transition-all cursor-pointer"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">
                      {cls.subject}
                    </span>
                    <h3 className="font-display font-bold text-slate-800 text-base mt-2 group-hover:text-indigo-600 transition-colors">
                      {cls.name}
                    </h3>
                  </div>
                  <span className="text-xs bg-slate-900 text-white font-mono px-2.5 py-1 rounded-lg shadow-sm">
                    {cls.joinCode}
                  </span>
                </div>
                <div className="flex items-center gap-4 mt-4 pt-3 border-t border-slate-200/40 text-xs text-slate-500 font-medium">
                  <span>{cls.studentCount} Students</span>
                  <span>•</span>
                  <span>{cls.assignmentCount} Assignments</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

