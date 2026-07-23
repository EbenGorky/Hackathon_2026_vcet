import { useState } from "react";
import { useFolders } from "../features/files/useFiles";

interface FolderTreeProps {
  selectedFolderId: string | null;
  onSelectFolder: (id: string | null) => void;
}

interface FolderNodeProps {
  folder: { id: string; name: string; _count?: { files: number; children: number } };
  level: number;
  selectedFolderId: string | null;
  onSelect: (id: string) => void;
}

function FolderNode({ folder, level, selectedFolderId, onSelect }: FolderNodeProps) {
  const { folders: subFolders, loading } = useFolders(folder.id);
  const [expanded, setExpanded] = useState(false);
  const isSelected = selectedFolderId === folder.id;
  const hasChildren = (folder._count?.children ?? 0) > 0;

  return (
    <div>
      <button
        onClick={() => {
          onSelect(folder.id);
          if (hasChildren) setExpanded(!expanded);
        }}
        className={`w-full flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg transition-colors ${
          isSelected ? "bg-primary/10 text-primary font-medium" : "text-gray-600 hover:bg-gray-50"
        }`}
        style={{ paddingLeft: `${12 + level * 16}px` }}
      >
        {hasChildren ? (
          <span className="text-xs w-4 text-gray-400">{expanded ? "▼" : "▶"}</span>
        ) : (
          <span className="w-4" />
        )}
        <span>📁</span>
        <span className="truncate">{folder.name}</span>
        {folder._count && folder._count.files > 0 && (
          <span className="ml-auto text-xs text-gray-400">{folder._count.files}</span>
        )}
      </button>
      {expanded && !loading && subFolders.map((sub) => (
        <FolderNode
          key={sub.id}
          folder={sub}
          level={level + 1}
          selectedFolderId={selectedFolderId}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}

export default function FolderTree({ selectedFolderId, onSelectFolder }: FolderTreeProps) {
  const { folders, loading } = useFolders(null);
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const { createFolder } = useFolders(null);

  async function handleCreateFolder() {
    if (!newFolderName.trim()) return;
    await createFolder(newFolderName.trim());
    setNewFolderName("");
    setShowNewFolder(false);
  }

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between px-3 mb-2">
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Folders</h3>
        <button
          onClick={() => setShowNewFolder(!showNewFolder)}
          className="text-gray-400 hover:text-primary text-lg leading-none"
          title="New folder"
        >
          +
        </button>
      </div>

      {showNewFolder && (
        <div className="px-3 mb-2">
          <input
            type="text"
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleCreateFolder()}
            placeholder="Folder name"
            className="w-full px-2 py-1 text-sm border border-gray-200 rounded focus:outline-none focus:ring-1 focus:ring-primary/30"
            autoFocus
          />
        </div>
      )}

      <button
        onClick={() => onSelectFolder(null)}
        className={`w-full flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg transition-colors ${
          selectedFolderId === null ? "bg-primary/10 text-primary font-medium" : "text-gray-600 hover:bg-gray-50"
        }`}
      >
        <span className="w-4" />
        <span>📂</span>
        <span>All Files</span>
      </button>

      {loading ? (
        <div className="px-3 py-2 text-xs text-gray-400">Loading...</div>
      ) : (
        folders.map((folder) => (
          <FolderNode
            key={folder.id}
            folder={folder}
            level={0}
            selectedFolderId={selectedFolderId}
            onSelect={onSelectFolder}
          />
        ))
      )}
    </div>
  );
}
