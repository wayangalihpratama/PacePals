import { Router, Response } from "express";
import prisma from "../db/prisma";
import { authenticate } from "../middleware/authenticate";
import { AuthRequest, SyncActivity } from "../types";

const router = Router();

/**
 * POST /api/v1/sync
 * Protected: requires Bearer JWT.
 * Accepts a batch of activities and upserts them into PostgreSQL in a single transaction.
 * Returns the IDs of successfully synced records.
 */
router.post("/", authenticate, async (req: AuthRequest, res: Response) => {
  const { activities } = req.body as { activities?: SyncActivity[] };

  if (!activities || !Array.isArray(activities)) {
    res.status(400).json({
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "activities array is required",
      },
    });
    return;
  }

  const syncedIds: string[] = [];

  try {
    await prisma.$transaction(async (tx) => {
      for (const act of activities) {
        await tx.activity.upsert({
          where: { id: act.id },
          update: {},
          create: {
            id: act.id,
            type: act.type,
            distance: act.distance,
            duration: act.duration,
            avgPace: act.avgPace,
            calories: act.calories,
            startedAt: act.startedAt ? new Date(act.startedAt) : null,
            routeData: act.route || undefined,
            user: { connect: { id: req.userId! } },
          },
        });
        syncedIds.push(act.id);
      }
    });

    res.json({ success: true, syncedIds });
  } catch (err) {
    console.error("Sync error:", err);
    res.status(500).json({
      success: false,
      error: { code: "SYNC_ERROR", message: "Sync failed" },
    });
  }
});

export default router;
