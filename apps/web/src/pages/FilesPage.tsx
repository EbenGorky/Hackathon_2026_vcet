import { useState, useCallback } from "react";
import { useFiles } from "../features/files/useFiles";
import FolderTree from "../components/FolderTree";
import FileGrid from "../components/FileGrid";
import UploadButton from "../components/UploadButton";
import SearchBar from "../components/SearchBar";

export default function FilesPage() {
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const { files, loading, uploadFile, deleteFile, refetch } = useFiles(selectedFolderId, search);

  const handleSearch = useCallback((q: string) => setSearch(q), []);

  return (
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
          <UploadButton
            onUpload={(file) => uploadFile(file, selectedFolderId ?? undefined)}
            folderId={selectedFolderId}
          />
        </div>

        <FileGrid files={files} loading={loading} onDelete={deleteFile} onRefresh={refetch} />
      </div>
    </div>
  );
}
