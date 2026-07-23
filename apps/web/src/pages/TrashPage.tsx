import { useTrash } from "../features/files/useFiles";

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
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-display font-bold text-gray-800">Trash</h1>
        <p className="text-gray-500 text-sm mt-1">Files deleted in the last 30 days</p>
      </div>

      {loading ? (
        <div className="text-gray-400 py-12 text-center">Loading...</div>
      ) : files.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-400">
          <span className="text-5xl mb-4">🗑️</span>
          <p className="text-lg font-medium">Trash is empty</p>
          <p className="text-sm mt-1">Deleted files will appear here</p>
        </div>
      ) : (
        <div className="space-y-2">
          {files.map((file) => (
            <div
              key={file.id}
              className="flex items-center justify-between bg-white rounded-xl border border-gray-100 px-5 py-3"
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">{file.name}</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {formatSize(file.size)} · Deleted {new Date(file.deletedAt!).toLocaleDateString()}
                </p>
              </div>
              <div className="flex gap-2 ml-4">
                <button
                  onClick={() => restoreFile(file.id)}
                  className="text-xs text-primary hover:text-primary-light font-medium px-3 py-1.5 rounded-lg border border-primary/20 hover:bg-primary/5 transition-colors"
                >
                  Restore
                </button>
                <button
                  onClick={() => {
                    if (confirm("Permanently delete this file?")) permanentDelete(file.id);
                  }}
                  className="text-xs text-red-500 hover:text-red-600 font-medium px-3 py-1.5 rounded-lg border border-red-200 hover:bg-red-50 transition-colors"
                >
                  Delete forever
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
