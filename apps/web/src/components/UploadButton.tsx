import { useState, useRef, DragEvent } from "react";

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
      className={`relative ${isDragging ? "ring-2 ring-primary/30 rounded-xl" : ""}`}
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
        className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-light transition-colors disabled:opacity-50"
      >
        {uploading ? (
          <>
            <span className="animate-spin">⟳</span>
            Uploading...
          </>
        ) : (
          <>
            <span>↑</span>
            Upload
          </>
        )}
      </button>

      {isDragging && (
        <div className="absolute inset-0 bg-primary/5 border-2 border-dashed border-primary/30 rounded-xl flex items-center justify-center pointer-events-none">
          <span className="text-primary font-medium">Drop files here</span>
        </div>
      )}
    </div>
  );
}
