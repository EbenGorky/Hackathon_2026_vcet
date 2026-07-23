import { useState, useEffect } from "react";
import { useAuth } from "../lib/AuthContext";
import { api } from "../lib/api";
import { useNavigate } from "react-router-dom";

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
      <div className="flex items-center justify-center py-20">
        <div className="text-gray-400 text-lg">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-display font-bold text-gray-800">
          Welcome back, {user?.name}
        </h1>
        <p className="text-gray-500 mt-1">Manage your classes and assignments</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div 
          onClick={() => navigate("/classes")}
          className="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-md transition-shadow cursor-pointer"
        >
          <div className="text-sm text-gray-500 mb-2">Active Classes</div>
          <div className="text-3xl font-bold text-primary">{data.classes.length}</div>
          <p className="text-xs text-gray-400 mt-2">classes you teach</p>
        </div>

        <div 
          onClick={() => navigate("/classes")}
          className="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-md transition-shadow cursor-pointer"
        >
          <div className="text-sm text-gray-500 mb-2">Pending Submissions</div>
          <div className="text-3xl font-bold text-accent">{data.pendingSubmissions.length}</div>
          <p className="text-xs text-gray-400 mt-2">need grading</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <div className="text-sm text-gray-500 mb-2">Total Students</div>
          <div className="text-3xl font-bold text-primary">{data.totalStudents}</div>
          <p className="text-xs text-gray-400 mt-2">across all classes</p>
        </div>
      </div>

      {data.pendingSubmissions.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-display font-semibold text-gray-800 mb-4">Recent Submissions to Grade</h2>
          <div className="space-y-3">
            {data.pendingSubmissions.map((s) => (
              <div key={s.id} className="bg-white rounded-xl border border-gray-100 px-5 py-4 flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-800">{s.title}</p>
                  <p className="text-sm text-gray-500">{s.className}</p>
                </div>
                <span className="text-xs text-gray-400">
                  {new Date(s.submittedAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {data.classes.length > 0 && (
        <div>
          <h2 className="text-lg font-display font-semibold text-gray-800 mb-4">Your Classes</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.classes.map((cls) => (
              <div 
                key={cls.id}
                onClick={() => navigate("/classes")}
                className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-medium text-gray-800">{cls.name}</h3>
                    <p className="text-sm text-primary mt-1">{cls.subject}</p>
                  </div>
                  <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded font-mono">{cls.joinCode}</span>
                </div>
                <div className="flex gap-4 mt-3 text-xs text-gray-400">
                  <span>{cls.studentCount} students</span>
                  <span>{cls.assignmentCount} assignments</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
