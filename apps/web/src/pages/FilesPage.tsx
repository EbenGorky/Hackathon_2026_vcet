import { useState, useCallback } from "react";
import { useFiles, useSharedFiles } from "../features/files/useFiles";
import { useAuth } from "../lib/AuthContext";
import FolderTree from "../components/FolderTree";
import FileGrid from "../components/FileGrid";
import UploadButton from "../components/UploadButton";
import SearchBar from "../components/SearchBar";
import { FolderKanban, Share2, Info, HardDrive } from "lucide-react";

export default function FilesPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<"files" | "shared">("files");
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const { files, loading, uploadFile, deleteFile, refetch } = useFiles(selectedFolderId, search);
  const { files: sharedFiles, loading: sharedLoading, refetch: refetchShared } = useSharedFiles();

  const handleSearch = useCallback((q: string) => setSearch(q), []);

  return (
    <div className="space-y-6 animate-fade-in font-body">
      {/* Top Bar Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 pb-5">
        <div className="flex gap-1.5 bg-slate-200/50 p-1 rounded-xl w-fit">
          <button
            onClick={() => setTab("files")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              tab === "files" 
                ? "bg-white text-indigo-600 shadow-sm" 
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/60"
            }`}
          >
            <FolderKanban className="w-4 h-4" />
            <span>My Personal Vault</span>
          </button>
          <button
            onClick={() => setTab("shared")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              tab === "shared" 
                ? "bg-white text-indigo-600 shadow-sm" 
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/60"
            }`}
          >
            <Share2 className="w-4 h-4" />
            <span>Shared Public Files</span>
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500 bg-white border border-slate-200/80 px-3 py-1.5 rounded-xl shadow-xs">
          <HardDrive className="w-4 h-4 text-indigo-500" />
          <span>Encrypted Cloud Storage • Unlimited Quota</span>
        </div>
      </div>

      {tab === "files" ? (
        <div className="flex flex-col md:flex-row gap-6">
          <aside className="w-full md:w-64 shrink-0 bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm h-fit">
            <FolderTree
              selectedFolderId={selectedFolderId}
              onSelectFolder={setSelectedFolderId}
            />
          </aside>

          <div className="flex-1 min-w-0 space-y-5">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <SearchBar onSearch={handleSearch} />
              
              {selectedFolderId ? (
                <UploadButton
                  onUpload={(file) => uploadFile(file, selectedFolderId)}
                  folderId={selectedFolderId}
                />
              ) : (
                <div className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-slate-100 border border-slate-200 text-slate-500 rounded-xl text-xs font-medium">
                  <Info className="w-4 h-4 text-slate-400" />
                  <span>Select directory folder to upload</span>
                </div>
              )}
            </div>

            <FileGrid
              files={files}
              loading={loading}
              onDelete={deleteFile}
              onRefresh={refetch}
              currentUserId={user?.id}
            />
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="p-4 bg-sky-50 border border-sky-100 rounded-2xl flex items-center gap-3 text-sky-800 text-xs">
            <Info className="w-4 h-4 text-sky-600 shrink-0" />
            <span>Public directory files shared across students and faculty members.</span>
          </div>

          <FileGrid
            files={sharedFiles}
            loading={sharedLoading}
            onDelete={() => {}}
            onRefresh={refetchShared}
            currentUserId={user?.id}
          />
        </div>
      )}
    </div>
  );
}

