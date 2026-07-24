import { useTrash } from "../features/files/useFiles";
import { Trash2, RotateCcw, XCircle, AlertTriangle, Sparkles } from "lucide-react";

export default function TrashPage() {
  const { files, loading, restoreFile, permanentDelete } = useTrash();

  function formatSize(bytes: number): string {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  }

  return (
    <div className="space-y-6 animate-fade-in font-body">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 pb-5">
        <div>
          <h1 className="text-2xl font-display font-extrabold text-slate-900 tracking-tight">Trash Repository</h1>
          <p className="text-slate-500 text-xs mt-0.5">Soft-deleted files retained for automated 30-day recovery</p>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <div className="w-8 h-8 border-4 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin"></div>
          <p className="text-xs font-medium text-slate-400">Loading trash contents...</p>
        </div>
      ) : files.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400 bg-white rounded-2xl border border-dashed border-slate-200">
          <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 mb-3">
            <Trash2 className="w-7 h-7" />
          </div>
          <p className="text-base font-display font-bold text-slate-700">Trash Bin is Empty</p>
          <p className="text-xs text-slate-400 mt-1">Deleted items will be staged here prior to permanent cleanup</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-3">
          {files.map((file) => (
            <div
              key={file.id}
              className="flex items-center justify-between bg-slate-50/60 hover:bg-slate-50 border border-slate-200/60 rounded-xl p-4 transition-all"
            >
              <div className="flex-1 min-w-0 pr-4">
                <p className="text-sm font-semibold text-slate-800 truncate">{file.name}</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {formatSize(file.size)} • Deleted {new Date(file.deletedAt!).toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => restoreFile(file.id)}
                  className="inline-flex items-center gap-1.5 text-xs text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-3 py-1.5 rounded-lg font-semibold transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restore</span>
                </button>
                <button
                  onClick={() => {
                    if (confirm("Permanently purge this file from storage?")) permanentDelete(file.id);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-3 py-1.5 rounded-lg font-semibold transition-colors"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Purge</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

