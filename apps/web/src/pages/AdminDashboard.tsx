import { useAuth } from "../lib/AuthContext";

export default function AdminDashboard() {
  const { user } = useAuth();

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-display font-bold text-gray-800">
          Admin Panel
        </h1>
        <p className="text-gray-500 mt-1">System overview and management</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <div className="text-sm text-gray-500 mb-2">Total Users</div>
          <div className="text-3xl font-bold text-primary">—</div>
          <p className="text-xs text-gray-400 mt-2">Students, teachers, admins</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <div className="text-sm text-gray-500 mb-2">Active Classes</div>
          <div className="text-3xl font-bold text-primary">—</div>
          <p className="text-xs text-gray-400 mt-2">Across all teachers</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <div className="text-sm text-gray-500 mb-2">Storage Used</div>
          <div className="text-3xl font-bold text-accent">—</div>
          <p className="text-xs text-gray-400 mt-2">File uploads</p>
        </div>
      </div>
    </div>
  );
}
