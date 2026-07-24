import { useState, useEffect } from "react";
import { api } from "../lib/api";
import { History, X, RotateCcw, CheckCircle2 } from "lucide-react";

interface FileVersion {
  id: string;
  fileId: string;
  versionNumber: number;
  storageKey: string;
  createdAt: string;
}

interface VersionPanelProps {
  fileId: string;
  currentStorageKey: string;
  onClose: () => void;
  onRestored: () => void;
}

export default function VersionPanel({ fileId, currentStorageKey, onClose, onRestored }: VersionPanelProps) {
  const [versions, setVersions] = useState<FileVersion[]>([]);
  const [loading, setLoading] = useState(true);
  const [restoring, setRestoring] = useState<number | null>(null);

  useEffect(() => {
    async function fetchVersions() {
      try {
        const data = await api<FileVersion[]>(`/files/${fileId}/versions`);
        setVersions(data);
      } catch (err) {
        console.error("Failed to fetch versions", err);
      } finally {
        setLoading(false);
      }
    }
    fetchVersions();
  }, [fileId]);

  async function handleRestore(versionNumber: number) {
    setRestoring(versionNumber);
    try {
      await api(`/files/${fileId}/versions/${versionNumber}/restore`, { method: "POST" });
      onRestored();
      onClose();
    } catch (err) {
      console.error("Failed to restore version", err);
    } finally {
      setRestoring(null);
    }
  }

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleString();
  }

  return (
    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in font-body">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md border border-slate-200/80 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-indigo-600" />
            <h3 className="font-display font-bold text-slate-900 text-base">Version History Timeline</h3>
          </div>
          <button 
            onClick={onClose} 
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-200/50 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 max-h-96 overflow-y-auto">
          {loading ? (
            <div className="text-center text-slate-400 py-8 text-xs font-medium">Loading version timeline...</div>
          ) : versions.length === 0 ? (
            <div className="text-center text-slate-400 py-8">
              <History className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-700">No previous versions</p>
              <p className="text-xs text-slate-400 mt-1">Re-uploading the file creates automated version snapshots</p>
            </div>
          ) : (
            <div className="space-y-3">
              {versions.map((v) => {
                const isCurrent = v.storageKey === currentStorageKey;
                return (
                  <div
                    key={v.id}
                    className={`flex items-center justify-between p-3.5 rounded-xl border transition-all ${
                      isCurrent 
                        ? "border-indigo-200 bg-indigo-50/40 shadow-xs" 
                        : "border-slate-100 bg-slate-50/40 hover:bg-white hover:border-slate-200"
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold font-mono bg-slate-900 text-white px-2 py-0.5 rounded-md">
                          v{v.versionNumber}
                        </span>
                        {isCurrent && (
                          <span className="inline-flex items-center gap-1 text-[10px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-md font-bold">
                            <CheckCircle2 className="w-3 h-3 text-indigo-600" />
                            Active Version
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1.5">{formatDate(v.createdAt)}</p>
                    </div>

                    {!isCurrent && (
                      <button
                        onClick={() => handleRestore(v.versionNumber)}
                        disabled={restoring === v.versionNumber}
                        className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 px-3 py-1.5 rounded-lg font-semibold transition-colors disabled:opacity-50"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{restoring === v.versionNumber ? "Restoring..." : "Restore"}</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

