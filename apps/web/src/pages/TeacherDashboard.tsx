import { useAuth } from "../lib/AuthContext";

export default function TeacherDashboard() {
  const { user } = useAuth();

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-display font-bold text-gray-800">
          Welcome back, {user?.name}
        </h1>
        <p className="text-gray-500 mt-1">Manage your classes and assignments</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <div className="text-sm text-gray-500 mb-2">Active Classes</div>
          <div className="text-3xl font-bold text-primary">—</div>
          <p className="text-xs text-gray-400 mt-2">Create your first class</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <div className="text-sm text-gray-500 mb-2">Pending Submissions</div>
          <div className="text-3xl font-bold text-accent">—</div>
          <p className="text-xs text-gray-400 mt-2">Nothing to grade</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <div className="text-sm text-gray-500 mb-2">Total Students</div>
          <div className="text-3xl font-bold text-primary">—</div>
          <p className="text-xs text-gray-400 mt-2">Across all classes</p>
        </div>
      </div>
    </div>
  );
}
