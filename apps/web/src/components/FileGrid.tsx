import { useState } from "react";
import VersionPanel from "./VersionPanel";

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

function getFileIcon(mimeType: string): string {
  if (mimeType.startsWith("image/")) return "🖼️";
  if (mimeType.startsWith("video/")) return "🎬";
  if (mimeType.startsWith("audio/")) return "🎵";
  if (mimeType.includes("pdf")) return "📄";
  if (mimeType.includes("word") || mimeType.includes("document")) return "📝";
  if (mimeType.includes("sheet") || mimeType.includes("excel")) return "📊";
  if (mimeType.includes("presentation")) return "📽️";
  if (mimeType.includes("zip") || mimeType.includes("archive")) return "📦";
  if (mimeType.startsWith("text/")) return "📃";
  return "📁";
}

export default function FileGrid({ files, loading, onDelete, onRefresh, currentUserId }: FileGridProps) {
  const [versionFile, setVersionFile] = useState<FileRecord | null>(null);

  if (loading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-100 p-4 animate-pulse">
            <div className="w-10 h-10 bg-gray-100 rounded-lg mb-3" />
            <div className="h-4 bg-gray-100 rounded w-3/4 mb-2" />
            <div className="h-3 bg-gray-100 rounded w-1/2" />
          </div>
        ))}
      </div>
    );
  }

  if (files.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-400">
        <span className="text-5xl mb-4">📂</span>
        <p className="text-lg font-medium">No files here</p>
        <p className="text-sm mt-1">Upload files or drop them here</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {files.map((file) => {
          const isOwn = file.owner?.id === currentUserId;
          const isPublic = file.folder?.visibility === "public";

          return (
            <div
              key={file.id}
              className={`group bg-white rounded-xl border p-4 hover:shadow-md transition-shadow relative ${
                !isOwn ? "border-blue-200 bg-blue-50/30" : "border-gray-100"
              }`}
            >
              <div className="flex items-start justify-between">
                <span className="text-3xl">{getFileIcon(file.mimeType)}</span>
                <div className="flex gap-1 items-center">
                  {isPublic && (
                    <span className="text-[10px] bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded font-medium">Public</span>
                  )}
                  {isOwn && (
                    <button
                      onClick={() => setVersionFile(file)}
                      className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-primary text-sm transition-opacity"
                      title="Version history"
                    >
                      🕐
                    </button>
                  )}
                  {isOwn && (
                    <button
                      onClick={() => onDelete(file.id)}
                      className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 text-sm transition-opacity"
                      title="Delete"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
              <p className="mt-3 text-sm font-medium text-gray-800 truncate" title={file.name}>
                {file.name}
              </p>
              <div className="flex items-center gap-2 mt-1">
                <p className="text-xs text-gray-400">{formatSize(file.size)}</p>
                {!isOwn && file.owner && (
                  <p className="text-xs text-blue-500">by {file.owner.name}</p>
                )}
              </div>
              {file.tags && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {file.tags.split(",").map((tag) => (
                    <span key={tag} className="text-xs bg-primary/5 text-primary/70 px-1.5 py-0.5 rounded">
                      {tag.trim()}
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
