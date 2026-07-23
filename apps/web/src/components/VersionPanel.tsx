import { useState, useEffect } from "react";
import { api } from "../lib/api";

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
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 className="font-display font-semibold text-gray-800">Version History</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>

        <div className="p-5 max-h-96 overflow-y-auto">
          {loading ? (
            <div className="text-center text-gray-400 py-8">Loading...</div>
          ) : versions.length === 0 ? (
            <div className="text-center text-gray-400 py-8">
              <p className="text-lg mb-1">No previous versions</p>
              <p className="text-sm">Re-upload the same file to create a version</p>
            </div>
          ) : (
            <div className="space-y-2">
              {versions.map((v) => {
                const isCurrent = v.storageKey === currentStorageKey;
                return (
                  <div
                    key={v.id}
                    className={`flex items-center justify-between p-3 rounded-lg border ${
                      isCurrent ? "border-primary/30 bg-primary/5" : "border-gray-100"
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-800">v{v.versionNumber}</span>
                        {isCurrent && (
                          <span className="text-xs bg-primary/10 text-primary px-1.5 py-0.5 rounded">Current</span>
                        )}
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5">{formatDate(v.createdAt)}</p>
                    </div>
                    {!isCurrent && (
                      <button
                        onClick={() => handleRestore(v.versionNumber)}
                        disabled={restoring === v.versionNumber}
                        className="text-xs text-primary hover:text-primary-light font-medium disabled:opacity-50"
                      >
                        {restoring === v.versionNumber ? "Restoring..." : "Restore"}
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
