import { useState, useEffect } from "react";
import { useAuth } from "../lib/AuthContext";
import { api } from "../lib/api";
import { useNavigate } from "react-router-dom";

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

        // Get assignments from all classes
        let deadlines: DashboardData["upcomingDeadlines"] = [];
        let totalStudents = 0;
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

        // Sort by due date and take first 5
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
        <p className="text-gray-500 mt-1">Here's your academic overview</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div 
          onClick={() => navigate("/classes")}
          className="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-md transition-shadow cursor-pointer"
        >
          <div className="text-sm text-gray-500 mb-2">Upcoming Deadlines</div>
          <div className="text-3xl font-bold text-primary">
            {data.upcomingDeadlines.length}
          </div>
          <p className="text-xs text-gray-400 mt-2">assignments due soon</p>
        </div>

        <div 
          onClick={() => navigate("/files")}
          className="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-md transition-shadow cursor-pointer"
        >
          <div className="text-sm text-gray-500 mb-2">My Files</div>
          <div className="text-3xl font-bold text-primary">{data.fileCount}</div>
          <p className="text-xs text-gray-400 mt-2">in your drive</p>
        </div>

        <div 
          onClick={() => navigate("/erp")}
          className="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-md transition-shadow cursor-pointer"
        >
          <div className="text-sm text-gray-500 mb-2">Attendance</div>
          <div className="text-3xl font-bold text-accent">
            {data.attendance.total > 0 ? `${data.attendance.percentage}%` : "—"}
          </div>
          <p className="text-xs text-gray-400 mt-2">
            {data.attendance.total > 0 
              ? `${data.attendance.present} of ${data.attendance.total} classes`
              : "No records yet"}
          </p>
        </div>
      </div>

      {data.upcomingDeadlines.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-display font-semibold text-gray-800 mb-4">Upcoming Deadlines</h2>
          <div className="space-y-3">
            {data.upcomingDeadlines.map((d) => {
              const due = new Date(d.dueDate);
              const now = new Date();
              const hrsLeft = (due.getTime() - now.getTime()) / 3600000;
              return (
                <div key={d.id} className="bg-white rounded-xl border border-gray-100 px-5 py-4 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-800">{d.title}</p>
                    <p className="text-sm text-gray-500">{d.className}</p>
                  </div>
                  <span className={`text-xs px-3 py-1.5 rounded-lg font-medium ${
                    hrsLeft <= 24 ? "bg-red-50 text-red-500" : hrsLeft <= 48 ? "bg-accent/10 text-accent" : "bg-gray-50 text-gray-500"
                  }`}>
                    Due {due.toLocaleDateString()}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {data.classes.length > 0 && (
        <div>
          <h2 className="text-lg font-display font-semibold text-gray-800 mb-4">My Classes</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.classes.map((cls) => (
              <div 
                key={cls.id} 
                onClick={() => navigate("/classes")}
                className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-md transition-shadow cursor-pointer"
              >
                <h3 className="font-medium text-gray-800">{cls.name}</h3>
                <p className="text-sm text-primary mt-1">{cls.subject}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
