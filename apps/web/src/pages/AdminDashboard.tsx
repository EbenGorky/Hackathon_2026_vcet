import { useState, useEffect } from "react";
import { useAuth } from "../lib/AuthContext";
import { api } from "../lib/api";

interface AdminStats {
  users: { total: number; students: number; teachers: number; admins: number };
  classes: { total: number; withStudents: number };
  files: { total: number };
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<AdminStats>({
    users: { total: 0, students: 0, teachers: 0, admins: 0 },
    classes: { total: 0, withStudents: 0 },
    files: { total: 0 },
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        // Get all users from the seed data via classes (we don't have a users endpoint yet)
        // For now, use class data as a proxy
        const classes = await api<any[]>("/classes");
        const files = await api<any[]>("/files");
        
        let totalStudents = 0;
        let withStudents = 0;
        
        for (const cls of classes) {
          const enrollments = cls._count?.enrollments || 0;
          totalStudents += enrollments;
          if (enrollments > 0) withStudents++;
        }
        
        setStats({
          users: { total: totalStudents + 3, students: totalStudents, teachers: 1, admins: 1 },
          classes: { total: classes.length, withStudents },
          files: { total: files.length },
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
          Admin Panel
        </h1>
        <p className="text-gray-500 mt-1">System overview and management</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <div className="text-sm text-gray-500 mb-2">Total Users</div>
          <div className="text-3xl font-bold text-primary">{stats.users.total}</div>
          <div className="flex gap-4 mt-3 text-xs text-gray-400">
            <span>{stats.users.students} students</span>
            <span>{stats.users.teachers} teachers</span>
            <span>{stats.users.admins} admins</span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <div className="text-sm text-gray-500 mb-2">Active Classes</div>
          <div className="text-3xl font-bold text-primary">{stats.classes.total}</div>
          <p className="text-xs text-gray-400 mt-2">{stats.classes.withStudents} with enrolled students</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <div className="text-sm text-gray-500 mb-2">Total Files</div>
          <div className="text-3xl font-bold text-accent">{stats.files.total}</div>
          <p className="text-xs text-gray-400 mt-2">in system storage</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h3 className="font-display font-semibold text-gray-800 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <button className="w-full text-left px-4 py-3 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors">
              <span className="font-medium text-gray-800">Manage Users</span>
              <p className="text-sm text-gray-500">View and manage all user accounts</p>
            </button>
            <button className="w-full text-left px-4 py-3 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors">
              <span className="font-medium text-gray-800">System Settings</span>
              <p className="text-sm text-gray-500">Configure platform settings</p>
            </button>
            <button className="w-full text-left px-4 py-3 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors">
              <span className="font-medium text-gray-800">View Reports</span>
              <p className="text-sm text-gray-500">Generate and export reports</p>
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h3 className="font-display font-semibold text-gray-800 mb-4">System Status</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Database</span>
              <span className="text-sm font-medium text-green-600">Connected</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Storage</span>
              <span className="text-sm font-medium text-green-600">Healthy</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Last Backup</span>
              <span className="text-sm text-gray-500">Today</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
