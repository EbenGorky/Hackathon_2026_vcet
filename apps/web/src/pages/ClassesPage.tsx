import { useState, useEffect } from "react";
import { api, getAccessToken } from "../lib/api";
import { useAuth } from "../lib/AuthContext";

interface ClassRecord {
  id: string;
  name: string;
  subject: string;
  joinCode: string;
  teacher?: { id: string; name: string };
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

  useEffect(() => { fetchClasses(); }, []);

  async function fetchClasses() {
    setLoading(true);
    try {
      const data = await api<ClassRecord[]>("/classes");
      setClasses(data);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault(); setError("");
    try {
      const cls = await api<ClassRecord>("/classes", { method: "POST", body: createForm });
      setClasses((prev) => [cls, ...prev]);
      setShowCreate(false); setCreateForm({ name: "", subject: "" });
    } catch (err: any) { setError(err.message); }
  }

  async function handleJoin(e: React.FormEvent) {
    e.preventDefault(); setError("");
    try {
      const cls = await api<ClassRecord>("/classes/join", { method: "POST", body: { joinCode } });
      setClasses((prev) => [...prev, cls]);
      setShowJoin(false); setJoinCode("");
    } catch (err: any) { setError(err.message); }
  }

  if (selectedClass) {
    return <ClassDetail classData={selectedClass} onBack={() => setSelectedClass(null)} isTeacher={isTeacher} />;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-800">Classes</h1>
          <p className="text-gray-500 text-sm mt-1">{isTeacher ? "Manage your classes" : "Your enrolled classes"}</p>
        </div>
        <div className="flex gap-2">
          {isTeacher ? (
            <button onClick={() => setShowCreate(true)} className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-light transition-colors">+ Create Class</button>
          ) : (
            <button onClick={() => setShowJoin(true)} className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-light transition-colors">+ Join Class</button>
          )}
        </div>
      </div>

      {error && <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-lg mb-4">{error}</div>}

      {showCreate && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 p-6">
            <h3 className="font-display font-semibold text-gray-800 mb-4">Create Class</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <input type="text" placeholder="Class name" value={createForm.name} onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })} required className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" />
              <input type="text" placeholder="Subject" value={createForm.subject} onChange={(e) => setCreateForm({ ...createForm, subject: e.target.value })} required className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" />
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 text-sm text-gray-500">Cancel</button>
                <button type="submit" className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-light">Create</button>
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
              <input type="text" placeholder="6-character code" value={joinCode} onChange={(e) => setJoinCode(e.target.value.toUpperCase())} maxLength={6} required className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-center text-lg tracking-widest font-mono focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary uppercase" />
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={() => setShowJoin(false)} className="px-4 py-2 text-sm text-gray-500">Cancel</button>
                <button type="submit" className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-light">Join</button>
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
            <div key={cls.id} onClick={() => setSelectedClass(cls)} className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-display font-semibold text-gray-800">{cls.name}</h3>
                  <p className="text-sm text-primary mt-0.5">{cls.subject}</p>
                </div>
                {isTeacher && <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded font-mono">{cls.joinCode}</span>}
              </div>
              <div className="flex gap-4 mt-4 text-xs text-gray-400">
                <span>{cls._count.enrollments} students</span>
                <span>{cls._count.assignments} assignments</span>
              </div>
              {!isTeacher && cls.teacher && <p className="text-xs text-gray-400 mt-2">Teacher: {cls.teacher.name}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ClassDetail({ classData, onBack, isTeacher }: { classData: ClassRecord; onBack: () => void; isTeacher: boolean }) {
  const [assignments, setAssignments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateAssignment, setShowCreateAssignment] = useState(false);
  const [assignmentForm, setAssignmentForm] = useState({ title: "", description: "", dueDate: "", maxScore: 100 });
  const [classDetail, setClassDetail] = useState<any>(null);
  const [selectedAssignment, setSelectedAssignment] = useState<any>(null);

  useEffect(() => { load(); }, [classData.id]);

  async function load() {
    setLoading(true);
    try {
      const [a, c] = await Promise.all([api<any[]>(`/classes/${classData.id}/assignments`), api<any>(`/classes/${classData.id}`)]);
      setAssignments(a); setClassDetail(c);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  }

  async function handleCreateAssignment(e: React.FormEvent) {
    e.preventDefault();
    try {
      const a = await api<any>(`/classes/${classData.id}/assignments`, { method: "POST", body: { ...assignmentForm, dueDate: new Date(assignmentForm.dueDate).toISOString() } });
      setAssignments((prev) => [...prev, a]);
      setShowCreateAssignment(false); setAssignmentForm({ title: "", description: "", dueDate: "", maxScore: 100 });
    } catch (err: any) { alert(err.message); }
  }

  if (selectedAssignment) {
    return <AssignmentDetail assignment={selectedAssignment} onBack={() => setSelectedAssignment(null)} isTeacher={isTeacher} classId={classData.id} />;
  }

  return (
    <div>
      <button onClick={onBack} className="text-sm text-gray-500 hover:text-primary mb-4">← Back to classes</button>
      <div className="bg-white rounded-xl border border-gray-100 p-6 mb-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold text-gray-800">{classData.name}</h1>
            <p className="text-primary mt-1">{classData.subject}</p>
            {classDetail?.teacher && <p className="text-sm text-gray-400 mt-1">Teacher: {classDetail.teacher.name}</p>}
          </div>
          {isTeacher && classDetail && <div className="text-right"><p className="text-xs text-gray-400">Join Code</p><p className="text-lg font-mono font-bold text-primary">{classDetail.joinCode}</p></div>}
        </div>
        <div className="flex gap-6 mt-4 text-sm text-gray-500">
          <span>{classData._count.enrollments} students</span>
          <span>{assignments.length} assignments</span>
        </div>
      </div>

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-display font-semibold text-gray-800">Assignments</h2>
        {isTeacher && <button onClick={() => setShowCreateAssignment(true)} className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-light transition-colors">+ New Assignment</button>}
      </div>

      {showCreateAssignment && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg mx-4 p-6">
            <h3 className="font-display font-semibold text-gray-800 mb-4">Create Assignment</h3>
            <form onSubmit={handleCreateAssignment} className="space-y-4">
              <input type="text" placeholder="Title" value={assignmentForm.title} onChange={(e) => setAssignmentForm({ ...assignmentForm, title: e.target.value })} required className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" />
              <textarea placeholder="Description (optional)" value={assignmentForm.description} onChange={(e) => setAssignmentForm({ ...assignmentForm, description: e.target.value })} rows={3} className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none" />
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label><input type="datetime-local" value={assignmentForm.dueDate} onChange={(e) => setAssignmentForm({ ...assignmentForm, dueDate: e.target.value })} required className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Max Score</label><input type="number" value={assignmentForm.maxScore} onChange={(e) => setAssignmentForm({ ...assignmentForm, maxScore: parseInt(e.target.value) || 100 })} min={1} required className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" /></div>
              </div>
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={() => setShowCreateAssignment(false)} className="px-4 py-2 text-sm text-gray-500">Cancel</button>
                <button type="submit" className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-light">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? <div className="text-gray-400 py-8 text-center">Loading...</div> : assignments.length === 0 ? <div className="text-gray-400 py-8 text-center">No assignments yet</div> : (
        <div className="space-y-3">
          {assignments.map((a) => {
            const due = new Date(a.dueDate); const now = new Date(); const hrs = (due.getTime() - now.getTime()) / 3600000;
            return (
              <div key={a.id} onClick={() => setSelectedAssignment(a)} className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-md transition-shadow cursor-pointer">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-800">{a.title}</h3>
                    {a.description && <p className="text-sm text-gray-500 mt-1">{a.description}</p>}
                  </div>
                  <span className={`text-xs px-3 py-1.5 rounded-lg font-medium ml-4 flex-shrink-0 ${hrs < 0 ? "bg-red-50 text-red-500" : hrs <= 48 ? "bg-accent/10 text-accent" : "bg-gray-50 text-gray-500"}`}>
                    {hrs < 0 ? "Overdue" : hrs <= 48 ? `Due in ${Math.round(hrs)}h` : `Due ${due.toLocaleDateString()}`}
                  </span>
                </div>
                <div className="flex gap-4 mt-3 text-xs text-gray-400">
                  <span>Max: {a.maxScore}</span>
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

function AssignmentDetail({ assignment, onBack, isTeacher, classId }: { assignment: any; onBack: () => void; isTeacher: boolean; classId: string }) {
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [myFiles, setMyFiles] = useState<any[]>([]);
  const [selectedFileId, setSelectedFileId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [gradeForm, setGradeForm] = useState<{ [key: string]: { grade: string; feedback: string } }>({});

  useEffect(() => { load(); }, [assignment.id]);

  async function load() {
    setLoading(true);
    try {
      if (isTeacher) {
        const data = await api<any[]>(`/assignments/${assignment.id}/submissions`);
        setSubmissions(data);
      } else {
        const files = await api<any[]>("/files");
        setMyFiles(files);
      }
    } catch (err) { console.error(err); } finally { setLoading(false); }
  }

  async function handleSubmit() {
    if (!selectedFileId) return;
    setSubmitting(true);
    try {
      await api(`/assignments/${assignment.id}/submissions`, { method: "POST", body: { fileId: selectedFileId } });
      alert("Submitted!");
      setSelectedFileId("");
    } catch (err: any) { alert(err.message); } finally { setSubmitting(false); }
  }

  async function handleGrade(submissionId: string) {
    const f = gradeForm[submissionId];
    if (!f || !f.grade) return;
    try {
      await api(`/submissions/${submissionId}/grade`, { method: "POST", body: { grade: parseInt(f.grade), feedback: f.feedback || undefined } });
      setSubmissions((prev) => prev.map((s) => s.id === submissionId ? { ...s, grade: parseInt(f.grade), feedback: f.feedback, status: "graded" } : s));
    } catch (err: any) { alert(err.message); }
  }

  return (
    <div>
      <button onClick={onBack} className="text-sm text-gray-500 hover:text-primary mb-4">← Back to assignments</button>
      <div className="bg-white rounded-xl border border-gray-100 p-6 mb-6">
        <h1 className="text-xl font-display font-bold text-gray-800">{assignment.title}</h1>
        {assignment.description && <p className="text-gray-500 mt-2">{assignment.description}</p>}
        <div className="flex gap-4 mt-3 text-sm text-gray-400">
          <span>Max: {assignment.maxScore}</span>
          <span>Due: {new Date(assignment.dueDate).toLocaleString()}</span>
        </div>
      </div>

      {isTeacher ? (
        <div>
          <h2 className="text-lg font-display font-semibold text-gray-800 mb-4">Submissions</h2>
          {loading ? <div className="text-gray-400 py-8 text-center">Loading...</div> : submissions.length === 0 ? <div className="text-gray-400 py-8 text-center">No submissions yet</div> : (
            <div className="space-y-3">
              {submissions.map((s) => (
                <div key={s.id} className="bg-white rounded-xl border border-gray-100 p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-800">{s.student.name}</p>
                      <p className="text-xs text-gray-400">{s.file.name} · Submitted {new Date(s.submittedAt).toLocaleString()}</p>
                    </div>
                    {s.status === "graded" ? (
                      <span className="text-sm font-bold text-green-600">{s.grade}/{assignment.maxScore}</span>
                    ) : null}
                  </div>
                  {s.status !== "graded" && (
                    <div className="flex gap-2 mt-3 items-end">
                      <input type="number" placeholder="Score" min={0} max={assignment.maxScore} value={gradeForm[s.id]?.grade || ""} onChange={(e) => setGradeForm({ ...gradeForm, [s.id]: { ...gradeForm[s.id], grade: e.target.value, feedback: gradeForm[s.id]?.feedback || "" } })} className="w-24 px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-primary/30" />
                      <input type="text" placeholder="Feedback (optional)" value={gradeForm[s.id]?.feedback || ""} onChange={(e) => setGradeForm({ ...gradeForm, [s.id]: { ...gradeForm[s.id], feedback: e.target.value, grade: gradeForm[s.id]?.grade || "" } })} className="flex-1 px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-primary/30" />
                      <button onClick={() => handleGrade(s.id)} className="bg-primary text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-primary-light">Grade</button>
                    </div>
                  )}
                  {s.feedback && <p className="text-xs text-gray-500 mt-2">Feedback: {s.feedback}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div>
          <h2 className="text-lg font-display font-semibold text-gray-800 mb-4">Submit Your Work</h2>
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <p className="text-sm text-gray-500 mb-3">Select a file from your drive to submit:</p>
            {loading ? <div className="text-gray-400">Loading files...</div> : (
              <div className="space-y-3">
                <select value={selectedFileId} onChange={(e) => setSelectedFileId(e.target.value)} className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary">
                  <option value="">Select a file...</option>
                  {myFiles.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                </select>
                <button onClick={handleSubmit} disabled={!selectedFileId || submitting} className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-light disabled:opacity-50 transition-colors">
                  {submitting ? "Submitting..." : "Submit"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
