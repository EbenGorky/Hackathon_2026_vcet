import { Request, Response } from "express";
import { FileQuerySchema, MoveFileSchema } from "./file.types.js";
import * as fileService from "./file.service.js";

export async function upload(req: Request, res: Response) {
  try {
    if (!req.file) {
      res.status(400).json({ error: "No file provided" });
      return;
    }

    const folderId = req.body.folderId || undefined;
    const tags = req.body.tags || undefined;

    const file = await fileService.uploadFile(req.user!.sub, req.file, folderId, tags);
    res.status(201).json(file);
  } catch (error: any) {
    res.status(500).json({ error: "Upload failed" });
  }
}

export async function list(req: Request, res: Response) {
  try {
    const query = FileQuerySchema.parse(req.query);
    const files = await fileService.listFiles(req.user!.sub, query);
    res.json(files);
  } catch (error: any) {
    res.status(500).json({ error: "Failed to list files" });
  }
}

export async function listShared(req: Request, res: Response) {
  try {
    const query = FileQuerySchema.parse(req.query);
    const files = await fileService.listSharedFiles(req.user!.sub, query);
    res.json(files);
  } catch (error: any) {
    res.status(500).json({ error: "Failed to list shared files" });
  }
}

export async function get(req: Request, res: Response) {
  try {
    const id = req.params.id as string;
    const file = await fileService.getFile(id, req.user!.sub);
    res.json(file);
  } catch (error: any) {
    if (error.message === "File not found") {
      res.status(404).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: "Failed to get file" });
  }
}

export async function download(req: Request, res: Response) {
  try {
    const id = req.params.id as string;
    const { file, buffer } = await fileService.downloadFile(id, req.user!.sub);
    res.setHeader("Content-Type", file.mimeType);
    res.setHeader("Content-Disposition", `attachment; filename="${file.name}"`);
    res.send(buffer);
  } catch (error: any) {
    if (error.message === "File not found") {
      res.status(404).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: "Download failed" });
  }
}

export async function move(req: Request, res: Response) {
  try {
    const id = req.params.id as string;
    const input = MoveFileSchema.parse(req.body);
    const file = await fileService.moveFile(id, req.user!.sub, input);
    res.json(file);
  } catch (error: any) {
    if (error.message === "File not found") {
      res.status(404).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: "Failed to move file" });
  }
}

export async function remove(req: Request, res: Response) {
  try {
    const id = req.params.id as string;
    const file = await fileService.softDeleteFile(id, req.user!.sub);
    res.json(file);
  } catch (error: any) {
    if (error.message === "File not found") {
      res.status(404).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: "Failed to delete file" });
  }
}

export async function trash(req: Request, res: Response) {
  try {
    const files = await fileService.listTrash(req.user!.sub);
    res.json(files);
  } catch (error: any) {
    res.status(500).json({ error: "Failed to list trash" });
  }
}

export async function restore(req: Request, res: Response) {
  try {
    const id = req.params.id as string;
    const file = await fileService.restoreFile(id, req.user!.sub);
    res.json(file);
  } catch (error: any) {
    if (error.message === "File not found in trash") {
      res.status(404).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: "Failed to restore file" });
  }
}

export async function permanentRemove(req: Request, res: Response) {
  try {
    const id = req.params.id as string;
    await fileService.permanentDeleteFile(id, req.user!.sub);
    res.status(204).send();
  } catch (error: any) {
    if (error.message === "File not found in trash") {
      res.status(404).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: "Failed to permanently delete file" });
  }
}

export async function versions(req: Request, res: Response) {
  try {
    const id = req.params.id as string;
    const fileVersions = await fileService.getVersions(id, req.user!.sub);
    res.json(fileVersions);
  } catch (error: any) {
    if (error.message === "File not found") {
      res.status(404).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: "Failed to get versions" });
  }
}

export async function restoreVersion(req: Request, res: Response) {
  try {
    const id = req.params.id as string;
    const version = parseInt(req.params.version as string, 10);
    const file = await fileService.restoreVersion(id, version, req.user!.sub);
    res.json(file);
  } catch (error: any) {
    if (error.message === "File not found" || error.message === "Version not found") {
      res.status(404).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: "Failed to restore version" });
  }
}
