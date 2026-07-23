import { Request, Response } from "express";
import { RegisterSchema, LoginSchema, RefreshSchema } from "./auth.types.js";
import * as authService from "./auth.service.js";

export async function register(req: Request, res: Response) {
  try {
    const input = RegisterSchema.parse(req.body);
    const result = await authService.register(input);
    res.status(201).json(result);
  } catch (error: any) {
    if (error.name === "ZodError") {
      res.status(400).json({ error: "Validation failed", details: error.errors });
      return;
    }
    if (error.message === "Email already registered") {
      res.status(409).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: "Internal server error" });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const input = LoginSchema.parse(req.body);
    const result = await authService.login(input);
    res.json(result);
  } catch (error: any) {
    if (error.name === "ZodError") {
      res.status(400).json({ error: "Validation failed", details: error.errors });
      return;
    }
    if (error.message === "Invalid email or password") {
      res.status(401).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: "Internal server error" });
  }
}

export async function refresh(req: Request, res: Response) {
  try {
    const input = RefreshSchema.parse(req.body);
    const tokens = authService.refreshTokens(input.refreshToken);
    res.json(tokens);
  } catch (error: any) {
    if (error.name === "ZodError") {
      res.status(400).json({ error: "Validation failed", details: error.errors });
      return;
    }
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      res.status(401).json({ error: "Invalid or expired refresh token" });
      return;
    }
    res.status(500).json({ error: "Internal server error" });
  }
}
