import { Router, Request, Response } from "express";

const router = Router();

router.get("/", (_req: Request, res: Response) => {
  res.json({
    message: "Welcome to PacePals API Gateway",
    version: "1.0.0",
  });
});

router.get("/api/v1/health", (_req: Request, res: Response) => {
  res.json({
    status: "ok",
    service: "pacepals-backend",
    timestamp: new Date().toISOString(),
  });
});

export default router;
