import { Request, Response } from "express";
import { CreateClassSchema, JoinClassSchema } from "./class.types.js";
import * as classService from "./class.service.js";

export async function create(req: Request, res: Response) {
  try {
    const input = CreateClassSchema.parse(req.body);
    const cls = await classService.createClass(req.user!.sub, input);
    res.status(201).json(cls);
  } catch (error: any) {
    if (error.name === "ZodError") {
      res.status(400).json({ error: "Validation failed", details: error.errors });
      return;
    }
    res.status(500).json({ error: "Failed to create class" });
  }
}

export async function join(req: Request, res: Response) {
  try {
    const input = JoinClassSchema.parse(req.body);
    const cls = await classService.joinClass(req.user!.sub, input.joinCode);
    res.json(cls);
  } catch (error: any) {
    if (error.name === "ZodError") {
      res.status(400).json({ error: "Validation failed", details: error.errors });
      return;
    }
    if (error.message === "Invalid join code") {
      res.status(404).json({ error: error.message });
      return;
    }
    if (error.message === "Already enrolled in this class") {
      res.status(409).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: "Failed to join class" });
  }
}

export async function list(req: Request, res: Response) {
  try {
    const classes = await classService.listClasses(req.user!.sub, req.user!.role);
    res.json(classes);
  } catch (error: any) {
    res.status(500).json({ error: "Failed to list classes" });
  }
}

export async function get(req: Request, res: Response) {
  try {
    const id = req.params.id as string;
    const cls = await classService.getClass(id, req.user!.sub);
    res.json(cls);
  } catch (error: any) {
    if (error.message === "Class not found") {
      res.status(404).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: "Failed to get class" });
  }
}
