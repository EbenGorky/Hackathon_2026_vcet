import { useState, useEffect } from "react";
import { api } from "../lib/api";
import { useAuth } from "../lib/AuthContext";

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
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-display font-bold text-gray-800">ERP</h1>
        <p className="text-gray-500 text-sm mt-1">Academic records and attendance</p>
      </div>

      <div className="flex gap-1 mb-6 bg-gray-100 p-1 rounded-lg w-fit">
        <button
          onClick={() => setTab("transcript")}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            tab === "transcript" ? "bg-white text-primary shadow-sm" : "text-gray-500 hover:text-gray-700"
          }`}
        >
          Transcript
        </button>
        <button
          onClick={() => setTab("attendance")}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            tab === "attendance" ? "bg-white text-primary shadow-sm" : "text-gray-500 hover:text-gray-700"
          }`}
        >
          Attendance
        </button>
      </div>

      {loading ? (
        <div className="text-gray-400 py-12 text-center">Loading...</div>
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
      <div className="flex flex-col items-center justify-center py-20 text-gray-400">
        <span className="text-5xl mb-4">📊</span>
        <p className="text-lg font-medium">No grades yet</p>
        <p className="text-sm mt-1">Your transcript will appear here</p>
      </div>
    );
  }

  return (
    <div>
      <div className="bg-white rounded-xl border border-gray-100 p-6 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Cumulative GPA</p>
            <p className="text-4xl font-bold text-primary">{data.gpa}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">Total Courses</p>
            <p className="text-2xl font-bold text-gray-800">{data.records.length}</p>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        {data.records.map((r) => (
          <div key={r.id} className="bg-white rounded-xl border border-gray-100 px-5 py-3 flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-800">{r.class.name}</p>
              <p className="text-sm text-gray-500">{r.class.subject} · {r.term}</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-800">{r.marks}</p>
                <p className="text-xs text-gray-400">marks</p>
              </div>
              <div className="w-16 text-center">
                <span className={`text-lg font-bold ${Number(r.gpaPoint) >= 3.0 ? "text-green-600" : Number(r.gpaPoint) >= 2.0 ? "text-accent" : "text-red-500"}`}>
                  {Number(r.gpaPoint).toFixed(1)}
                </span>
                <p className="text-xs text-gray-400">GPA</p>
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
      <div className="flex flex-col items-center justify-center py-20 text-gray-400">
        <span className="text-5xl mb-4">📅</span>
        <p className="text-lg font-medium">No attendance records</p>
        <p className="text-sm mt-1">Your attendance will appear here</p>
      </div>
    );
  }

  const statusColor = (status: string) => {
    switch (status) {
      case "PRESENT": return "bg-green-100 text-green-700";
      case "ABSENT": return "bg-red-100 text-red-600";
      case "LATE": return "bg-yellow-100 text-yellow-700";
      default: return "bg-gray-100 text-gray-500";
    }
  };

  return (
    <div>
      <div className="bg-white rounded-xl border border-gray-100 p-6 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Overall Attendance</p>
            <p className="text-4xl font-bold text-primary">{data.percentage}%</p>
          </div>
          <div className="flex gap-6 text-sm text-gray-500">
            <div className="text-center">
              <p className="text-lg font-bold text-green-600">{data.present}</p>
              <p>Present</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-bold text-gray-800">{data.total}</p>
              <p>Total</p>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        {data.records.slice(0, 20).map((r) => (
          <div key={r.id} className="bg-white rounded-xl border border-gray-100 px-5 py-3 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-800">{r.class.name}</p>
              <p className="text-xs text-gray-400">{new Date(r.date).toLocaleDateString()}</p>
            </div>
            <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusColor(r.status)}`}>
              {r.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
