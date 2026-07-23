import { useAuth } from "../lib/AuthContext";

export default function StudentDashboard() {
  const { user } = useAuth();

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-display font-bold text-gray-800">
          Welcome back, {user?.name}
        </h1>
        <p className="text-gray-500 mt-1">Here's your academic overview</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <div className="text-sm text-gray-500 mb-2">Upcoming Deadlines</div>
          <div className="text-3xl font-bold text-primary">—</div>
          <p className="text-xs text-gray-400 mt-2">No assignments due</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <div className="text-sm text-gray-500 mb-2">My Files</div>
          <div className="text-3xl font-bold text-primary">—</div>
          <p className="text-xs text-gray-400 mt-2">Upload your first file</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <div className="text-sm text-gray-500 mb-2">Attendance</div>
          <div className="text-3xl font-bold text-accent">—</div>
          <p className="text-xs text-gray-400 mt-2">No records yet</p>
        </div>
      </div>
    </div>
  );
}
