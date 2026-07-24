import { z } from "zod";

export const CreateFolderSchema = z.object({
  name: z.string().min(1).max(255),
  parentId: z.string().uuid().optional(),
  subjectTag: z.string().max(100).optional(),
  visibility: z.enum(["public", "private"]).optional(),
});

export const RenameFolderSchema = z.object({
  name: z.string().min(1).max(255),
});

export const MoveFileSchema = z.object({
  folderId: z.string().uuid().nullable(),
});

export const FileQuerySchema = z.object({
  folderId: z.string().uuid().optional(),
  search: z.string().optional(),
  tags: z.string().optional(),
});

export type CreateFolderInput = z.infer<typeof CreateFolderSchema>;
export type RenameFolderInput = z.infer<typeof RenameFolderSchema>;
export type MoveFileInput = z.infer<typeof MoveFileSchema>;
export type FileQuery = z.infer<typeof FileQuerySchema>;
