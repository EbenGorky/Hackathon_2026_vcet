import { useState } from "react";
import VersionPanel from "./VersionPanel";
import { 
  FileText, 
  Image as ImageIcon, 
  Video, 
  Music, 
  Archive, 
  FileSpreadsheet, 
  FileCode, 
  Folder, 
  History, 
  Trash2, 
  Globe, 
  User, 
  FolderOpen,
  Download
} from "lucide-react";

interface FileRecord {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  storageKey: string;
  tags: string | null;
  createdAt: string;
  folder?: { id: string; name: string; visibility: string; ownerId: string };
  owner?: { id: string; name: string };
}

interface FileGridProps {
  files: FileRecord[];
  loading: boolean;
  onDelete: (id: string) => void;
  onRefresh?: () => void;
  currentUserId?: string;
}

function formatSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
}

function renderFileIcon(mimeType: string) {
  if (mimeType.startsWith("image/")) return <ImageIcon className="w-6 h-6 text-sky-500" />;
  if (mimeType.startsWith("video/")) return <Video className="w-6 h-6 text-purple-500" />;
  if (mimeType.startsWith("audio/")) return <Music className="w-6 h-6 text-pink-500" />;
  if (mimeType.includes("pdf")) return <FileText className="w-6 h-6 text-rose-500" />;
  if (mimeType.includes("sheet") || mimeType.includes("excel")) return <FileSpreadsheet className="w-6 h-6 text-emerald-500" />;
  if (mimeType.includes("zip") || mimeType.includes("archive")) return <Archive className="w-6 h-6 text-amber-500" />;
  if (mimeType.includes("json") || mimeType.includes("javascript") || mimeType.includes("typescript") || mimeType.includes("html") || mimeType.includes("css")) return <FileCode className="w-6 h-6 text-indigo-500" />;
  return <FileText className="w-6 h-6 text-indigo-400" />;
}

export default function FileGrid({ files, loading, onDelete, onRefresh, currentUserId }: FileGridProps) {
  const [versionFile, setVersionFile] = useState<FileRecord | null>(null);

  if (loading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-200/80 p-5 animate-pulse">
            <div className="w-10 h-10 bg-slate-100 rounded-xl mb-4" />
            <div className="h-4 bg-slate-100 rounded-md w-3/4 mb-2" />
            <div className="h-3 bg-slate-100 rounded-md w-1/2" />
          </div>
        ))}
      </div>
    );
  }

  if (files.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-400 bg-white/60 border border-dashed border-slate-200 rounded-2xl">
        <div className="w-14 h-14 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-500 mb-3">
          <FolderOpen className="w-7 h-7" />
        </div>
        <p className="text-base font-display font-bold text-slate-700">No files in this view</p>
        <p className="text-xs text-slate-400 mt-1">Upload files or drop them here to start storing</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {files.map((file) => {
          const isOwn = file.owner?.id === currentUserId;
          const isPublic = file.folder?.visibility === "public";

          return (
            <div
              key={file.id}
              className={`group bg-white rounded-2xl border p-5 hover:shadow-md transition-all duration-200 relative flex flex-col justify-between ${
                !isOwn ? "border-indigo-200/80 bg-indigo-50/20" : "border-slate-200/80 hover:border-indigo-300"
              }`}
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 group-hover:scale-105 transition-transform">
                    {renderFileIcon(file.mimeType)}
                  </div>

                  <div className="flex gap-1 items-center">
                    {isPublic && (
                      <span className="inline-flex items-center gap-1 text-[10px] bg-sky-50 text-sky-600 border border-sky-100 px-2 py-0.5 rounded-full font-semibold">
                        <Globe className="w-3 h-3" />
                        <span>Public</span>
                      </span>
                    )}
                    {isOwn && (
                      <button
                        onClick={() => setVersionFile(file)}
                        className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        title="Version history"
                      >
                        <History className="w-4 h-4" />
                      </button>
                    )}
                    {isOwn && (
                      <button
                        onClick={() => onDelete(file.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <h3 className="mt-4 text-sm font-semibold text-slate-800 truncate" title={file.name}>
                  {file.name}
                </h3>

                <div className="flex items-center justify-between gap-2 mt-1 text-xs text-slate-400">
                  <span>{formatSize(file.size)}</span>
                  {!isOwn && file.owner && (
                    <span className="text-indigo-600 font-medium truncate">by {file.owner.name}</span>
                  )}
                </div>
              </div>

              {file.tags && (
                <div className="flex flex-wrap gap-1 mt-3 pt-3 border-t border-slate-100">
                  {file.tags.split(",").map((tag) => (
                    <span key={tag} className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-medium">
                      #{tag.trim()}
                    </span>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {versionFile && (
        <VersionPanel
          fileId={versionFile.id}
          currentStorageKey={versionFile.storageKey}
          onClose={() => setVersionFile(null)}
          onRestored={() => onRefresh?.()}
        />
      )}
    </>
  );
}

