import { useState, useRef, DragEvent } from "react";
import { UploadCloud, Loader2 } from "lucide-react";

interface UploadButtonProps {
  onUpload: (file: File) => Promise<void>;
  folderId?: string | null;
}

export default function UploadButton({ onUpload, folderId }: UploadButtonProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        await onUpload(file);
      }
    } finally {
      setUploading(false);
    }
  }

  function handleDragOver(e: DragEvent) {
    e.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave(e: DragEvent) {
    e.preventDefault();
    setIsDragging(false);
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`relative ${isDragging ? "ring-2 ring-indigo-500 rounded-xl" : ""}`}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        onChange={(e) => handleFiles(e.target.files)}
        className="hidden"
      />

      <button
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 rounded-xl text-xs font-semibold shadow-md shadow-indigo-600/20 transition-all active:scale-95 disabled:opacity-50"
      >
        {uploading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Uploading...</span>
          </>
        ) : (
          <>
            <UploadCloud className="w-4 h-4" />
            <span>Upload Document</span>
          </>
        )}
      </button>

      {isDragging && (
        <div className="absolute inset-0 bg-indigo-600/10 border-2 border-dashed border-indigo-500 rounded-xl flex items-center justify-center pointer-events-none z-20 backdrop-blur-xs">
          <span className="text-indigo-700 font-semibold text-xs bg-white px-3 py-1 rounded-full shadow-md">
            Drop files to upload
          </span>
        </div>
      )}
    </div>
  );
}

