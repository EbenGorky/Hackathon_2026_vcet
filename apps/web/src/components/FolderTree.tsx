import { useState } from "react";
import { useFolders } from "../features/files/useFiles";
import { useAuth } from "../lib/AuthContext";
import { 
  Folder, 
  FolderOpen, 
  ChevronRight, 
  ChevronDown, 
  Lock, 
  Globe, 
  Plus, 
  X,
  Layers
} from "lucide-react";

interface FolderTreeProps {
  selectedFolderId: string | null;
  onSelectFolder: (id: string | null) => void;
}

interface FolderNodeProps {
  folder: { id: string; name: string; visibility: string; ownerId: string; _count?: { files: number; children: number } };
  level: number;
  selectedFolderId: string | null;
  onSelect: (id: string) => void;
  currentUserId: string;
}

function FolderNode({ folder, level, selectedFolderId, onSelect, currentUserId }: FolderNodeProps) {
  const { folders: subFolders, loading } = useFolders(folder.id);
  const [expanded, setExpanded] = useState(false);
  const isSelected = selectedFolderId === folder.id;
  const hasChildren = (folder._count?.children ?? 0) > 0;
  const isPublic = folder.visibility === "public";

  return (
    <div>
      <button
        onClick={() => {
          onSelect(folder.id);
          if (hasChildren) setExpanded(!expanded);
        }}
        className={`w-full flex items-center gap-2 px-3 py-2 text-xs rounded-xl transition-all ${
          isSelected 
            ? "bg-indigo-50 text-indigo-600 font-semibold shadow-xs" 
            : "text-slate-600 hover:bg-slate-100/70 hover:text-slate-900"
        }`}
        style={{ paddingLeft: `${12 + level * 14}px` }}
      >
        {hasChildren ? (
          <span className="text-slate-400">
            {expanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </span>
        ) : (
          <span className="w-3.5" />
        )}
        
        {isPublic ? (
          <Globe className="w-3.5 h-3.5 text-sky-500 shrink-0" />
        ) : (
          <Lock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
        )}

        <span className="truncate flex-1 text-left">{folder.name}</span>
        
        {folder._count && folder._count.files > 0 && (
          <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.2 rounded-md font-mono">
            {folder._count.files}
          </span>
        )}
      </button>
      {expanded && !loading && subFolders.map((sub) => (
        <FolderNode
          key={sub.id}
          folder={sub}
          level={level + 1}
          selectedFolderId={selectedFolderId}
          onSelect={onSelect}
          currentUserId={currentUserId}
        />
      ))}
    </div>
  );
}

export default function FolderTree({ selectedFolderId, onSelectFolder }: FolderTreeProps) {
  const { user } = useAuth();
  const { folders, loading, createFolder } = useFolders(null);
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [newFolderVisibility, setNewFolderVisibility] = useState<"private" | "public">("private");
  const [creating, setCreating] = useState(false);

  async function handleCreateFolder() {
    if (!newFolderName.trim()) return;
    setCreating(true);
    try {
      await createFolder(newFolderName.trim(), undefined, newFolderVisibility);
      setNewFolderName("");
      setNewFolderVisibility("private");
      setShowNewFolder(false);
    } catch (err: any) {
      console.error("Failed to create folder", err);
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between px-3 mb-2">
        <h3 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Directory Vault</h3>
        <button
          onClick={() => {
            setShowNewFolder(!showNewFolder);
            if (showNewFolder) {
              setNewFolderName("");
              setNewFolderVisibility("private");
            }
          }}
          className="p-1 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
          title="New folder"
        >
          {showNewFolder ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
        </button>
      </div>

      {showNewFolder && (
        <div className="px-3 mb-3 p-3 bg-slate-50 border border-slate-200/80 rounded-xl space-y-2.5 animate-fade-in">
          <input
            type="text"
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleCreateFolder()}
            placeholder="Folder name"
            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            autoFocus
          />
          <div className="flex gap-1.5">
            <button
              onClick={() => setNewFolderVisibility("private")}
              className={`flex-1 text-[11px] px-2 py-1 rounded-lg border transition-all flex items-center justify-center gap-1 font-medium ${
                newFolderVisibility === "private"
                  ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Lock className="w-3 h-3" /> Private
            </button>
            <button
              onClick={() => setNewFolderVisibility("public")}
              className={`flex-1 text-[11px] px-2 py-1 rounded-lg border transition-all flex items-center justify-center gap-1 font-medium ${
                newFolderVisibility === "public"
                  ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Globe className="w-3 h-3" /> Public
            </button>
          </div>
          <button
            onClick={handleCreateFolder}
            disabled={!newFolderName.trim() || creating}
            className="w-full bg-indigo-600 text-white text-xs py-1.5 rounded-lg font-semibold hover:bg-indigo-500 disabled:opacity-50 transition-colors shadow-xs"
          >
            {creating ? "Creating..." : "Create Folder"}
          </button>
        </div>
      )}

      <button
        onClick={() => onSelectFolder(null)}
        className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs rounded-xl transition-all ${
          selectedFolderId === null 
            ? "bg-indigo-50 text-indigo-600 font-semibold shadow-xs" 
            : "text-slate-600 hover:bg-slate-100/70 hover:text-slate-900"
        }`}
      >
        <Layers className="w-4 h-4 text-indigo-500" />
        <span className="font-medium">All Vault Files</span>
      </button>

      {loading ? (
        <div className="px-3 py-2 text-xs text-slate-400">Loading directories...</div>
      ) : (
        folders.map((folder) => (
          <FolderNode
            key={folder.id}
            folder={folder}
            level={0}
            selectedFolderId={selectedFolderId}
            onSelect={onSelectFolder}
            currentUserId={user?.id || ""}
          />
        ))
      )}
    </div>
  );
}

