import { useState, useEffect, useCallback } from "react";
import { api, getAccessToken } from "../../lib/api";

interface FileRecord {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  storageKey: string;
  folderId: string | null;
  tags: string | null;
  deletedAt: string | null;
  createdAt: string;
  folder?: { id: string; name: string; visibility: string; ownerId: string };
  owner?: { id: string; name: string };
}

interface FolderRecord {
  id: string;
  name: string;
  parentId: string | null;
  subjectTag: string | null;
  visibility: string;
  createdAt: string;
  ownerId: string;
  owner?: { id: string; name: string };
  _count?: { files: number; children: number };
}

export function useFiles(folderId?: string | null, search?: string) {
  const [files, setFiles] = useState<FileRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFiles = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (folderId) params.set("folderId", folderId);
      if (search) params.set("search", search);
      const data = await api<FileRecord[]>(`/files?${params.toString()}`);
      setFiles(data);
    } catch (err) {
      console.error("Failed to fetch files", err);
    } finally {
      setLoading(false);
    }
  }, [folderId, search]);

  useEffect(() => {
    fetchFiles();
  }, [fetchFiles]);

  async function uploadFile(file: File, targetFolderId?: string) {
    const formData = new FormData();
    formData.append("file", file);
    if (targetFolderId) formData.set("folderId", targetFolderId);

    const res = await fetch("/api/files", {
      method: "POST",
      headers: { Authorization: `Bearer ${getAccessToken()}` },
      body: formData,
    });

    if (!res.ok) throw new Error("Upload failed");
    const uploaded = await res.json();
    setFiles((prev) => [uploaded, ...prev]);
    return uploaded;
  }

  async function deleteFile(id: string) {
    await api(`/files/${id}`, { method: "DELETE" });
    setFiles((prev) => prev.filter((f) => f.id !== id));
  }

  async function moveFile(id: string, folderId: string | null) {
    const updated = await api<FileRecord>(`/files/${id}/move`, {
      method: "PATCH",
      body: { folderId },
    });
    setFiles((prev) => prev.filter((f) => f.id !== id));
    return updated;
  }

  return { files, loading, uploadFile, deleteFile, moveFile, refetch: fetchFiles };
}

export function useSharedFiles() {
  const [files, setFiles] = useState<FileRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchShared = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api<FileRecord[]>("/files/shared");
      setFiles(data);
    } catch (err) {
      console.error("Failed to fetch shared files", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchShared();
  }, [fetchShared]);

  return { files, loading, refetch: fetchShared };
}

export function useFolders(parentId?: string | null) {
  const [folders, setFolders] = useState<FolderRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFolders = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (parentId) params.set("parentId", parentId);
      const data = await api<FolderRecord[]>(`/folders?${params.toString()}`);
      setFolders(data);
    } catch (err) {
      console.error("Failed to fetch folders", err);
    } finally {
      setLoading(false);
    }
  }, [parentId]);

  useEffect(() => {
    fetchFolders();
  }, [fetchFolders]);

  async function createFolder(name: string, subjectTag?: string, visibility?: string) {
    const folder = await api<FolderRecord>("/folders", {
      method: "POST",
      body: { name, parentId: parentId || undefined, subjectTag, visibility: visibility || "private" },
    });
    setFolders((prev) => [...prev, folder]);
    return folder;
  }

  async function renameFolder(id: string, name: string) {
    const updated = await api<FolderRecord>(`/folders/${id}/rename`, {
      method: "PATCH",
      body: { name },
    });
    setFolders((prev) => prev.map((f) => (f.id === id ? updated : f)));
    return updated;
  }

  async function deleteFolder(id: string) {
    await api(`/folders/${id}`, { method: "DELETE" });
    setFolders((prev) => prev.filter((f) => f.id !== id));
  }

  return { folders, loading, createFolder, renameFolder, deleteFolder, refetch: fetchFolders };
}

export function useTrash() {
  const [files, setFiles] = useState<FileRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTrash = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api<FileRecord[]>("/files/trash");
      setFiles(data);
    } catch (err) {
      console.error("Failed to fetch trash", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTrash();
  }, [fetchTrash]);

  async function restoreFile(id: string) {
    await api(`/files/${id}/restore`, { method: "POST" });
    setFiles((prev) => prev.filter((f) => f.id !== id));
  }

  async function permanentDelete(id: string) {
    await api(`/files/${id}/permanent`, { method: "DELETE" });
    setFiles((prev) => prev.filter((f) => f.id !== id));
  }

  return { files, loading, restoreFile, permanentDelete, refetch: fetchTrash };
}
