import { useState, useEffect } from "react";
import { api } from "../lib/api";
import { useAuth } from "../lib/AuthContext";
import { BarChart3, Calendar, Award, CheckCircle2, TrendingUp, Sparkles, BookOpen } from "lucide-react";

interface GradeRecord {
  id: string;
  term: string;
  marks: number;
  gpaPoint: number;
  class: { id: string; name: string; subject: string };
}

interface Transcript {
  records: GradeRecord[];
  gpa: string;
}

interface AttendanceData {
  records: any[];
  total: number;
  present: number;
  percentage: number;
}

export default function ErpPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<"transcript" | "attendance">("transcript");
  const [transcript, setTranscript] = useState<Transcript | null>(null);
  const [attendance, setAttendance] = useState<AttendanceData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [tab]);

  async function loadData() {
    setLoading(true);
    try {
      if (tab === "transcript") {
        const data = await api<Transcript>("/grades/transcript");
        setTranscript(data);
      } else {
        const data = await api<AttendanceData>("/attendance/my");
        setAttendance(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6 animate-fade-in font-body">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 pb-5">
        <div>
          <h1 className="text-2xl font-display font-extrabold text-slate-900 tracking-tight">ERP & Academic Analytics</h1>
          <p className="text-slate-500 text-xs mt-0.5">Track your GPA performance, grade breakdown, and attendance record</p>
        </div>

        <div className="flex gap-1.5 bg-slate-200/50 p-1 rounded-xl w-fit">
          <button
            onClick={() => setTab("transcript")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              tab === "transcript" 
                ? "bg-white text-indigo-600 shadow-sm" 
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/60"
            }`}
          >
            <Award className="w-4 h-4" />
            <span>Academic Transcript</span>
          </button>
          <button
            onClick={() => setTab("attendance")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              tab === "attendance" 
                ? "bg-white text-indigo-600 shadow-sm" 
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/60"
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Attendance Log</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <div className="w-8 h-8 border-4 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin"></div>
          <p className="text-xs font-medium text-slate-400">Loading academic records...</p>
        </div>
      ) : tab === "transcript" ? (
        <TranscriptView data={transcript} />
      ) : (
        <AttendanceView data={attendance} />
      )}
    </div>
  );
}

function TranscriptView({ data }: { data: Transcript | null }) {
  if (!data || data.records.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-400 bg-white rounded-2xl border border-dashed border-slate-200">
        <Award className="w-12 h-12 text-slate-300 mb-3" />
        <p className="text-base font-display font-bold text-slate-700">No transcripts recorded</p>
        <p className="text-xs text-slate-400 mt-1">Grades evaluated by course faculty will be listed here</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-purple-900 text-white rounded-2xl p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-200 bg-white/10 px-2.5 py-0.5 rounded-md">
              Cumulative Standing
            </span>
            <div className="flex items-baseline gap-3 mt-2">
              <span className="text-4xl font-display font-extrabold">{data.gpa}</span>
              <span className="text-xs text-indigo-200">Cumulative GPA (out of 4.0)</span>
            </div>
          </div>
          <div className="text-right">
            <span className="text-xs text-indigo-200">Completed Courses</span>
            <p className="text-2xl font-bold text-white mt-1">{data.records.length}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-3">
        <h3 className="font-display font-bold text-slate-900 text-base mb-2">Course Grade Index</h3>
        {data.records.map((r) => (
          <div key={r.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200/60 flex items-center justify-between">
            <div>
              <p className="font-semibold text-slate-800 text-sm">{r.class.name}</p>
              <p className="text-xs text-slate-500 mt-0.5">{r.class.subject} • {r.term}</p>
            </div>
            <div className="flex items-center gap-6">
              <div className="text-right">
                <p className="text-sm font-bold text-slate-800">{r.marks}</p>
                <p className="text-[10px] uppercase text-slate-400 font-semibold">Marks</p>
              </div>
              <div className="px-3 py-1 bg-white rounded-lg border border-slate-200 text-center shadow-xs">
                <span className={`text-sm font-bold ${Number(r.gpaPoint) >= 3.0 ? "text-emerald-600" : Number(r.gpaPoint) >= 2.0 ? "text-amber-600" : "text-rose-600"}`}>
                  {Number(r.gpaPoint).toFixed(1)}
                </span>
                <p className="text-[9px] uppercase font-bold text-slate-400">GPA</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AttendanceView({ data }: { data: AttendanceData | null }) {
  if (!data || data.total === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-400 bg-white rounded-2xl border border-dashed border-slate-200">
        <Calendar className="w-12 h-12 text-slate-300 mb-3" />
        <p className="text-base font-display font-bold text-slate-700">No attendance records</p>
        <p className="text-xs text-slate-400 mt-1">Class attendance entries will appear here</p>
      </div>
    );
  }

  const statusColor = (status: string) => {
    switch (status) {
      case "PRESENT": return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "ABSENT": return "bg-rose-50 text-rose-700 border-rose-200";
      case "LATE": return "bg-amber-50 text-amber-700 border-amber-200";
      default: return "bg-slate-100 text-slate-600 border-slate-200";
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Attendance Percentage</span>
            <p className="text-4xl font-display font-extrabold text-indigo-600 mt-1">{data.percentage}%</p>
          </div>
          <div className="flex gap-6 text-xs text-slate-500 font-medium">
            <div className="text-center bg-slate-50 px-4 py-2 rounded-xl border border-slate-100">
              <p className="text-lg font-bold text-emerald-600">{data.present}</p>
              <p>Attended</p>
            </div>
            <div className="text-center bg-slate-50 px-4 py-2 rounded-xl border border-slate-100">
              <p className="text-lg font-bold text-slate-800">{data.total}</p>
              <p>Total Conducted</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-3">
        <h3 className="font-display font-bold text-slate-900 text-base mb-2">Class Session Logs</h3>
        {data.records.slice(0, 20).map((r) => (
          <div key={r.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-800">{r.class.name}</p>
              <p className="text-[11px] text-slate-400 mt-0.5">{new Date(r.date).toLocaleDateString()}</p>
            </div>
            <span className={`text-[10px] px-2.5 py-1 rounded-md font-bold uppercase border ${statusColor(r.status)}`}>
              {r.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

