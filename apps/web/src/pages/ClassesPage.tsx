import { useState, useEffect } from "react";
import { api } from "../lib/api";
import { useAuth } from "../lib/AuthContext";
import { 
  GraduationCap, 
  Plus, 
  Users, 
  BookOpen, 
  ArrowLeft, 
  Calendar, 
  Award, 
  CheckCircle2, 
  Key, 
  FileText, 
  Send,
  X,
  Clock,
  Sparkles
} from "lucide-react";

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
    <div className="space-y-6 animate-fade-in font-body">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 pb-5">
        <div>
          <h1 className="text-2xl font-display font-extrabold text-slate-900 tracking-tight">Academic Classes</h1>
          <p className="text-slate-500 text-xs mt-0.5">{isTeacher ? "Manage course rosters and assignments" : "Enrolled courses & classroom materials"}</p>
        </div>
        <div>
          {isTeacher ? (
            <button 
              onClick={() => setShowCreate(true)} 
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 rounded-xl text-xs font-semibold shadow-md shadow-indigo-600/20 transition-all active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Class</span>
            </button>
          ) : (
            <button 
              onClick={() => setShowJoin(true)} 
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 rounded-xl text-xs font-semibold shadow-md shadow-indigo-600/20 transition-all active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Join Class via Code</span>
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-600 text-xs px-4 py-3 rounded-xl flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
          <span>{error}</span>
        </div>
      )}

      {/* Create Modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md border border-slate-200/80 p-6 animate-fade-in">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display font-bold text-slate-900 text-lg">Create New Course Class</h3>
              <button onClick={() => setShowCreate(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Class Title</label>
                <input type="text" placeholder="e.g. Advanced Software Engineering" value={createForm.name} onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })} required className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30" />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Subject Area</label>
                <input type="text" placeholder="e.g. Computer Science" value={createForm.subject} onChange={(e) => setCreateForm({ ...createForm, subject: e.target.value })} required className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30" />
              </div>
              <div className="flex gap-2 justify-end pt-2">
                <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 rounded-xl">Cancel</button>
                <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2 text-xs font-semibold rounded-xl shadow-sm">Create Class</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Join Modal */}
      {showJoin && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md border border-slate-200/80 p-6 animate-fade-in">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display font-bold text-slate-900 text-lg">Join Class Code</h3>
              <button onClick={() => setShowJoin(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleJoin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Enter 6-Character Join Code</label>
                <input type="text" placeholder="ABC123" value={joinCode} onChange={(e) => setJoinCode(e.target.value.toUpperCase())} maxLength={6} required className="w-full px-4 py-3 border border-slate-200 rounded-xl text-center text-xl tracking-widest font-mono uppercase bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500/30" />
              </div>
              <div className="flex gap-2 justify-end pt-2">
                <button type="button" onClick={() => setShowJoin(false)} className="px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 rounded-xl">Cancel</button>
                <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2 text-xs font-semibold rounded-xl shadow-sm">Join Class</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <div className="w-8 h-8 border-4 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin"></div>
          <p className="text-xs font-medium text-slate-400">Loading course catalog...</p>
        </div>
      ) : classes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400 bg-white rounded-2xl border border-dashed border-slate-200">
          <GraduationCap className="w-12 h-12 text-slate-300 mb-3" />
          <p className="text-base font-display font-bold text-slate-700">No classes enrolled</p>
          <p className="text-xs text-slate-400 mt-1">{isTeacher ? "Create your first course to invite students" : "Enter a join code provided by your instructor"}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {classes.map((cls) => (
            <div 
              key={cls.id} 
              onClick={() => setSelectedClass(cls)} 
              className="group bg-white rounded-2xl border border-slate-200/80 p-6 hover:shadow-md hover:border-indigo-200 transition-all cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">
                    {cls.subject}
                  </span>
                  {isTeacher && (
                    <span className="text-xs bg-slate-900 text-white font-mono px-2.5 py-1 rounded-lg shadow-xs">
                      {cls.joinCode}
                    </span>
                  )}
                </div>
                <h3 className="font-display font-bold text-slate-900 text-lg mt-3 group-hover:text-indigo-600 transition-colors">
                  {cls.name}
                </h3>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5 text-slate-400" /> {cls._count.enrollments} Students</span>
                  <span className="flex items-center gap-1"><BookOpen className="w-3.5 h-3.5 text-slate-400" /> {cls._count.assignments} Assignments</span>
                </div>
              </div>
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
    <div className="space-y-6 animate-fade-in font-body">
      <button onClick={onBack} className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Course Catalog
      </button>

      {/* Class Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-2xl p-7 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-300 bg-white/10 px-2.5 py-1 rounded-md">
              {classData.subject}
            </span>
            <h1 className="text-3xl font-display font-extrabold tracking-tight mt-2">{classData.name}</h1>
            {classDetail?.teacher && <p className="text-xs text-slate-300 mt-1">Instructor: {classDetail.teacher.name}</p>}
          </div>

          {isTeacher && classDetail && (
            <div className="bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-xl text-center border border-white/10">
              <p className="text-[10px] uppercase font-bold text-indigo-200">Class Join Code</p>
              <p className="text-xl font-mono font-extrabold tracking-wider text-white mt-0.5">{classDetail.joinCode}</p>
            </div>
          )}
        </div>
      </div>

      {/* Assignments Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-display font-bold text-slate-900">Course Assignments</h2>
        {isTeacher && (
          <button 
            onClick={() => setShowCreateAssignment(true)} 
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Create Assignment</span>
          </button>
        )}
      </div>

      {/* Create Assignment Modal */}
      {showCreateAssignment && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg border border-slate-200/80 p-6 animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-slate-900 text-lg">New Assignment</h3>
              <button onClick={() => setShowCreateAssignment(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateAssignment} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Title</label>
                <input type="text" placeholder="Assignment Title" value={assignmentForm.title} onChange={(e) => setAssignmentForm({ ...assignmentForm, title: e.target.value })} required className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30" />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Instructions / Description</label>
                <textarea placeholder="Provide instructions..." value={assignmentForm.description} onChange={(e) => setAssignmentForm({ ...assignmentForm, description: e.target.value })} rows={3} className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30 resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Due Date</label>
                  <input type="datetime-local" value={assignmentForm.dueDate} onChange={(e) => setAssignmentForm({ ...assignmentForm, dueDate: e.target.value })} required className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30" />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Max Score</label>
                  <input type="number" value={assignmentForm.maxScore} onChange={(e) => setAssignmentForm({ ...assignmentForm, maxScore: parseInt(e.target.value) || 100 })} min={1} required className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30" />
                </div>
              </div>
              <div className="flex gap-2 justify-end pt-2">
                <button type="button" onClick={() => setShowCreateAssignment(false)} className="px-4 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 rounded-xl">Cancel</button>
                <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2 text-xs font-semibold rounded-xl shadow-sm">Publish Assignment</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-slate-400 py-8 text-center text-xs font-medium">Loading assignments...</div>
      ) : assignments.length === 0 ? (
        <div className="text-slate-400 py-12 text-center bg-white rounded-2xl border border-dashed border-slate-200 text-xs font-medium">No assignments created yet</div>
      ) : (
        <div className="space-y-3">
          {assignments.map((a) => {
            const due = new Date(a.dueDate); const now = new Date(); const hrs = (due.getTime() - now.getTime()) / 3600000;
            return (
              <div key={a.id} onClick={() => setSelectedAssignment(a)} className="group bg-white rounded-2xl border border-slate-200/80 p-5 hover:shadow-md hover:border-indigo-200 transition-all cursor-pointer flex items-center justify-between">
                <div className="flex-1 min-w-0 pr-4">
                  <h3 className="font-semibold text-slate-800 text-sm group-hover:text-indigo-600 transition-colors">{a.title}</h3>
                  {a.description && <p className="text-xs text-slate-500 truncate mt-0.5">{a.description}</p>}
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <span className={`text-xs px-3 py-1 rounded-xl font-semibold border ${
                    hrs < 0 ? "bg-rose-50 text-rose-600 border-rose-200" : hrs <= 48 ? "bg-amber-50 text-amber-600 border-amber-200" : "bg-slate-100 text-slate-600 border-slate-200"
                  }`}>
                    {hrs < 0 ? "Expired" : hrs <= 48 ? `Due in ${Math.round(hrs)}h` : `Due ${due.toLocaleDateString()}`}
                  </span>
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
      alert("Submission uploaded successfully!");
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
    <div className="space-y-6 animate-fade-in font-body">
      <button onClick={onBack} className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Assignments
      </button>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
        <h1 className="text-xl font-display font-bold text-slate-900">{assignment.title}</h1>
        {assignment.description && <p className="text-slate-600 text-sm mt-2">{assignment.description}</p>}
        <div className="flex gap-4 mt-4 pt-3 border-t border-slate-100 text-xs text-slate-400 font-medium">
          <span>Max Score: <strong>{assignment.maxScore} pts</strong></span>
          <span>Due: <strong>{new Date(assignment.dueDate).toLocaleString()}</strong></span>
        </div>
      </div>

      {isTeacher ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-display font-bold text-slate-900">Student Submissions</h2>
          {loading ? <div className="text-slate-400 py-8 text-center text-xs font-medium">Loading submissions...</div> : submissions.length === 0 ? <div className="text-slate-400 py-8 text-center text-xs font-medium">No submissions yet</div> : (
            <div className="space-y-3">
              {submissions.map((s) => (
                <div key={s.id} className="bg-slate-50 border border-slate-200/60 rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-slate-800 text-sm">{s.student.name}</p>
                      <p className="text-xs text-slate-400">{s.file.name} · Submitted {new Date(s.submittedAt).toLocaleString()}</p>
                    </div>
                    {s.status === "graded" ? (
                      <span className="text-xs font-bold bg-emerald-50 text-emerald-600 border border-emerald-100 px-3 py-1 rounded-lg">Graded: {s.grade}/{assignment.maxScore}</span>
                    ) : null}
                  </div>
                  {s.status !== "graded" && (
                    <div className="flex gap-2 mt-2">
                      <input type="number" placeholder="Score" min={0} max={assignment.maxScore} value={gradeForm[s.id]?.grade || ""} onChange={(e) => setGradeForm({ ...gradeForm, [s.id]: { ...gradeForm[s.id], grade: e.target.value, feedback: gradeForm[s.id]?.feedback || "" } })} className="w-24 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/30" />
                      <input type="text" placeholder="Optional feedback..." value={gradeForm[s.id]?.feedback || ""} onChange={(e) => setGradeForm({ ...gradeForm, [s.id]: { ...gradeForm[s.id], feedback: e.target.value, grade: gradeForm[s.id]?.grade || "" } })} className="flex-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/30" />
                      <button onClick={() => handleGrade(s.id)} className="bg-indigo-600 text-white px-4 py-1.5 rounded-lg text-xs font-semibold hover:bg-indigo-500">Grade</button>
                    </div>
                  )}
                  {s.feedback && <p className="text-xs text-slate-500">Feedback: {s.feedback}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-display font-bold text-slate-900">Submit Work</h2>
          <p className="text-xs text-slate-500">Select a file stored in your Drive vault to submit for evaluation:</p>
          {loading ? <div className="text-slate-400 text-xs">Loading vault files...</div> : (
            <div className="space-y-3">
              <select value={selectedFileId} onChange={(e) => setSelectedFileId(e.target.value)} className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/30">
                <option value="">Select a file from drive...</option>
                {myFiles.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
              <button onClick={handleSubmit} disabled={!selectedFileId || submitting} className="inline-flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-xs font-semibold hover:bg-indigo-500 disabled:opacity-50 shadow-sm transition-all">
                <Send className="w-3.5 h-3.5" />
                <span>{submitting ? "Submitting..." : "Submit File"}</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

