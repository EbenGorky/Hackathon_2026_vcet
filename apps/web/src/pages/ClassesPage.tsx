import { useState, useEffect } from "react";
import { api } from "../lib/api";
import { useAuth } from "../lib/AuthContext";

interface ClassRecord {
  id: string;
  name: string;
  subject: string;
  _count: { enrollments: number; assignments: number };
}

export default function ClassesPage() {
  const { user } = useAuth();
  const [classes, setClasses] = useState<ClassRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [showJoin, setShowJoin] = useState(false);
  const [selectedClass, setSelectedClass] = useState<ClassRecord | null>(null);
  const [createForm, setCreateForm] = useState({ name: "", subject: "" });
  const [joinCode, setJoinCode] = useState("");
  const [error, setError] = useState("");

  const isTeacher = user?.role === "TEACHER";

  useEffect(() => {
    fetchClasses();
  }, []);

  async function fetchClasses() {
    setLoading(true);
    try {
      const data = await api<ClassRecord[]>("/classes");
      setClasses(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      const cls = await api<ClassRecord>("/classes", {
        method: "POST",
        body: createForm,
      });
      setClasses((prev) => [cls, ...prev]);
      setShowCreate(false);
      setCreateForm({ name: "", subject: "" });
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      const cls = await api<ClassRecord>(`/classes/${classes.length > 0 ? classes[0].id : ""}/join`, {
        method: "POST",
        body: { joinCode },
      });
      setClasses((prev) => [...prev, cls]);
      setShowJoin(false);
      setJoinCode("");
    } catch (err: any) {
      setError(err.message);
    }
  }

  if (selectedClass) {
    return (
      <ClassDetail
        classData={selectedClass}
        onBack={() => setSelectedClass(null)}
        isTeacher={isTeacher}
      />
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-800">Classes</h1>
          <p className="text-gray-500 text-sm mt-1">
            {isTeacher ? "Manage your classes" : "Your enrolled classes"}
          </p>
        </div>
        <div className="flex gap-2">
          {isTeacher ? (
            <button
              onClick={() => setShowCreate(true)}
              className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-light transition-colors"
            >
              + Create Class
            </button>
          ) : (
            <button
              onClick={() => setShowJoin(true)}
              className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-light transition-colors"
            >
              + Join Class
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-lg mb-4">{error}</div>
      )}

      {showCreate && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 p-6">
            <h3 className="font-display font-semibold text-gray-800 mb-4">Create Class</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <input
                type="text"
                placeholder="Class name"
                value={createForm.name}
                onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                required
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
              <input
                type="text"
                placeholder="Subject"
                value={createForm.subject}
                onChange={(e) => setCreateForm({ ...createForm, subject: e.target.value })}
                required
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 text-sm text-gray-500 hover:text-gray-700">
                  Cancel
                </button>
                <button type="submit" className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-light">
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showJoin && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 p-6">
            <h3 className="font-display font-semibold text-gray-800 mb-4">Join Class</h3>
            <form onSubmit={handleJoin} className="space-y-4">
              <input
                type="text"
                placeholder="Enter 6-character join code"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                maxLength={6}
                required
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-center text-lg tracking-widest font-mono focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary uppercase"
              />
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={() => setShowJoin(false)} className="px-4 py-2 text-sm text-gray-500 hover:text-gray-700">
                  Cancel
                </button>
                <button type="submit" className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-light">
                  Join
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-gray-400 py-12 text-center">Loading...</div>
      ) : classes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-400">
          <span className="text-5xl mb-4">📚</span>
          <p className="text-lg font-medium">No classes yet</p>
          <p className="text-sm mt-1">{isTeacher ? "Create your first class" : "Join a class with a code"}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {classes.map((cls) => (
            <div
              key={cls.id}
              onClick={() => setSelectedClass(cls)}
              className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-md transition-shadow cursor-pointer"
            >
              <h3 className="font-display font-semibold text-gray-800">{cls.name}</h3>
              <p className="text-sm text-primary mt-0.5">{cls.subject}</p>
              <div className="flex gap-4 mt-4 text-xs text-gray-400">
                <span>{cls._count.enrollments} students</span>
                <span>{cls._count.assignments} assignments</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ClassDetail({
  classData,
  onBack,
  isTeacher,
}: {
  classData: ClassRecord;
  onBack: () => void;
  isTeacher: boolean;
}) {
  const [assignments, setAssignments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateAssignment, setShowCreateAssignment] = useState(false);
  const [assignmentForm, setAssignmentForm] = useState({
    title: "",
    description: "",
    dueDate: "",
    maxScore: 100,
  });
  const [classDetail, setClassDetail] = useState<any>(null);

  useEffect(() => {
    load();
  }, [classData.id]);

  async function load() {
    setLoading(true);
    try {
      const [assignData, classDataDetail] = await Promise.all([
        api<any[]>(`/classes/${classData.id}/assignments`),
        api<any>(`/classes/${classData.id}`),
      ]);
      setAssignments(assignData);
      setClassDetail(classDataDetail);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateAssignment(e: React.FormEvent) {
    e.preventDefault();
    try {
      const a = await api<any>(`/classes/${classData.id}/assignments`, {
        method: "POST",
        body: {
          ...assignmentForm,
          dueDate: new Date(assignmentForm.dueDate).toISOString(),
        },
      });
      setAssignments((prev) => [...prev, a]);
      setShowCreateAssignment(false);
      setAssignmentForm({ title: "", description: "", dueDate: "", maxScore: 100 });
    } catch (err: any) {
      alert(err.message);
    }
  }

  return (
    <div>
      <button onClick={onBack} className="text-sm text-gray-500 hover:text-primary mb-4">
        ← Back to classes
      </button>

      <div className="bg-white rounded-xl border border-gray-100 p-6 mb-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold text-gray-800">{classData.name}</h1>
            <p className="text-primary mt-1">{classData.subject}</p>
            {classDetail?.teacher && (
              <p className="text-sm text-gray-400 mt-1">Teacher: {classDetail.teacher.name}</p>
            )}
          </div>
          {isTeacher && classDetail && (
            <div className="text-right">
              <p className="text-xs text-gray-400">Join Code</p>
              <p className="text-lg font-mono font-bold text-primary">{classDetail.joinCode}</p>
            </div>
          )}
        </div>
        <div className="flex gap-6 mt-4 text-sm text-gray-500">
          <span>{classData._count.enrollments} students</span>
          <span>{assignments.length} assignments</span>
        </div>
      </div>

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-display font-semibold text-gray-800">Assignments</h2>
        {isTeacher && (
          <button
            onClick={() => setShowCreateAssignment(true)}
            className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-light transition-colors"
          >
            + New Assignment
          </button>
        )}
      </div>

      {showCreateAssignment && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg mx-4 p-6">
            <h3 className="font-display font-semibold text-gray-800 mb-4">Create Assignment</h3>
            <form onSubmit={handleCreateAssignment} className="space-y-4">
              <input
                type="text"
                placeholder="Assignment title"
                value={assignmentForm.title}
                onChange={(e) => setAssignmentForm({ ...assignmentForm, title: e.target.value })}
                required
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
              <textarea
                placeholder="Description (optional)"
                value={assignmentForm.description}
                onChange={(e) => setAssignmentForm({ ...assignmentForm, description: e.target.value })}
                rows={3}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none"
              />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                  <input
                    type="datetime-local"
                    value={assignmentForm.dueDate}
                    onChange={(e) => setAssignmentForm({ ...assignmentForm, dueDate: e.target.value })}
                    required
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Max Score</label>
                  <input
                    type="number"
                    value={assignmentForm.maxScore}
                    onChange={(e) => setAssignmentForm({ ...assignmentForm, maxScore: parseInt(e.target.value) || 100 })}
                    min={1}
                    required
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>
              </div>
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={() => setShowCreateAssignment(false)} className="px-4 py-2 text-sm text-gray-500 hover:text-gray-700">
                  Cancel
                </button>
                <button type="submit" className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-light">
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-gray-400 py-8 text-center">Loading...</div>
      ) : assignments.length === 0 ? (
        <div className="text-gray-400 py-8 text-center">No assignments yet</div>
      ) : (
        <div className="space-y-3">
          {assignments.map((a) => {
            const dueDate = new Date(a.dueDate);
            const now = new Date();
            const hoursLeft = (dueDate.getTime() - now.getTime()) / (1000 * 60 * 60);
            const isOverdue = hoursLeft < 0;
            const isDueSoon = hoursLeft >= 0 && hoursLeft <= 48;

            return (
              <div key={a.id} className="bg-white rounded-xl border border-gray-100 p-5">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-800">{a.title}</h3>
                    {a.description && (
                      <p className="text-sm text-gray-500 mt-1">{a.description}</p>
                    )}
                  </div>
                  <div className="ml-4 flex-shrink-0">
                    <span
                      className={`text-xs px-3 py-1.5 rounded-lg font-medium ${
                        isOverdue
                          ? "bg-red-50 text-red-500"
                          : isDueSoon
                          ? "bg-accent/10 text-accent"
                          : "bg-gray-50 text-gray-500"
                      }`}
                    >
                      {isOverdue
                        ? "Overdue"
                        : isDueSoon
                        ? `Due in ${Math.round(hoursLeft)}h`
                        : `Due ${dueDate.toLocaleDateString()}`}
                    </span>
                  </div>
                </div>
                <div className="flex gap-4 mt-3 text-xs text-gray-400">
                  <span>Max score: {a.maxScore}</span>
                  <span>{a._count?.submissions ?? 0} submissions</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
