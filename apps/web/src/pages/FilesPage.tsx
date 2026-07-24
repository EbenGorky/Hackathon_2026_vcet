import { useState, useCallback } from "react";
import { useFiles, useSharedFiles } from "../features/files/useFiles";
import { useAuth } from "../lib/AuthContext";
import FolderTree from "../components/FolderTree";
import FileGrid from "../components/FileGrid";
import UploadButton from "../components/UploadButton";
import SearchBar from "../components/SearchBar";

export default function FilesPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<"files" | "shared">("files");
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const { files, loading, uploadFile, deleteFile, refetch } = useFiles(selectedFolderId, search);
  const { files: sharedFiles, loading: sharedLoading, refetch: refetchShared } = useSharedFiles();

  const handleSearch = useCallback((q: string) => setSearch(q), []);

  return (
    <div>
      <div className="flex gap-1 mb-6 bg-gray-100 p-1 rounded-lg w-fit">
        <button
          onClick={() => setTab("files")}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            tab === "files" ? "bg-white text-primary shadow-sm" : "text-gray-500 hover:text-gray-700"
          }`}
        >
          My Files
        </button>
        <button
          onClick={() => setTab("shared")}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            tab === "shared" ? "bg-white text-primary shadow-sm" : "text-gray-500 hover:text-gray-700"
          }`}
        >
          Shared with me
        </button>
      </div>

      {tab === "files" ? (
        <div className="flex gap-6 h-full">
          <aside className="w-56 flex-shrink-0">
            <FolderTree
              selectedFolderId={selectedFolderId}
              onSelectFolder={setSelectedFolderId}
            />
          </aside>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-4 mb-6">
              <div className="flex-1">
                <SearchBar onSearch={handleSearch} />
              </div>
              {selectedFolderId ? (
                <UploadButton
                  onUpload={(file) => uploadFile(file, selectedFolderId)}
                  folderId={selectedFolderId}
                />
              ) : (
                <span className="text-xs text-gray-400">Select a folder to upload</span>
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
        <div>
          <p className="text-sm text-gray-500 mb-6">Files shared publicly by other users</p>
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
