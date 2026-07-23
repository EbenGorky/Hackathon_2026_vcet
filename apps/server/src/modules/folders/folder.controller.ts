import { Request, Response } from "express";
import { CreateFolderSchema, RenameFolderSchema } from "../files/file.types.js";
import * as folderService from "./folder.service.js";

export async function create(req: Request, res: Response) {
  try {
    const input = CreateFolderSchema.parse(req.body);
    const folder = await folderService.createFolder(req.user!.sub, input);
    res.status(201).json(folder);
  } catch (error: any) {
    if (error.name === "ZodError") {
      res.status(400).json({ error: "Validation failed", details: error.errors });
      return;
    }
    if (error.message === "Parent folder not found") {
      res.status(404).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: "Failed to create folder" });
  }
}

export async function list(req: Request, res: Response) {
  try {
    const parentId = req.query.parentId as string | undefined;
    const folders = await folderService.listFolders(req.user!.sub, parentId);
    res.json(folders);
  } catch (error: any) {
    res.status(500).json({ error: "Failed to list folders" });
  }
}

export async function get(req: Request, res: Response) {
  try {
    const id = req.params.id as string;
    const folder = await folderService.getFolder(id, req.user!.sub);
    res.json(folder);
  } catch (error: any) {
    if (error.message === "Folder not found") {
      res.status(404).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: "Failed to get folder" });
  }
}

export async function rename(req: Request, res: Response) {
  try {
    const id = req.params.id as string;
    const input = RenameFolderSchema.parse(req.body);
    const folder = await folderService.renameFolder(id, req.user!.sub, input);
    res.json(folder);
  } catch (error: any) {
    if (error.name === "ZodError") {
      res.status(400).json({ error: "Validation failed", details: error.errors });
      return;
    }
    if (error.message === "Folder not found") {
      res.status(404).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: "Failed to rename folder" });
  }
}

export async function remove(req: Request, res: Response) {
  try {
    const id = req.params.id as string;
    await folderService.deleteFolder(id, req.user!.sub);
    res.status(204).send();
  } catch (error: any) {
    if (error.message === "Folder not found") {
      res.status(404).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: "Failed to delete folder" });
  }
}
