import { Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config";
import { AuthRequest } from "../types";

/**
 * Express middleware that validates a Bearer JWT token.
 * On success, attaches `userId` to the request object.
 * On failure, terminates the request with 401 or 403.
 */
export function authenticate(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): void {
  const authHeader = req.headers["authorization"];
  const token = authHeader?.split(" ")[1];

  if (!token) {
    res.status(401).json({
      success: false,
      error: { code: "UNAUTHORIZED", message: "Missing token" },
    });
    return;
  }

  try {
    const decoded = jwt.verify(token, config.jwtSecret) as { userId: string };
    req.userId = decoded.userId;
    next();
  } catch {
    res.status(403).json({
      success: false,
      error: { code: "FORBIDDEN", message: "Invalid or expired token" },
    });
  }
}
