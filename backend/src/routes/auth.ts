import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../db/prisma";
import { config } from "../config";

const router = Router();

/**
 * POST /api/v1/auth/register
 * Creates a new user account with a bcrypt-hashed password.
 */
router.post("/register", async (req: Request, res: Response) => {
  const { email, password } = req.body as { email?: string; password?: string };

  if (!email || !password) {
    res.status(400).json({
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Email and password are required",
      },
    });
    return;
  }

  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      res.status(409).json({
        success: false,
        error: { code: "EMAIL_TAKEN", message: "Email already registered" },
      });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({ data: { email, passwordHash } });

    const token = jwt.sign({ userId: user.id }, config.jwtSecret, {
      expiresIn: "30d",
    });

    res
      .status(201)
      .json({ success: true, message: "User registered successfully", token });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({
      success: false,
      error: { code: "INTERNAL_ERROR", message: "Registration failed" },
    });
  }
});

/**
 * POST /api/v1/auth/login
 * Validates credentials and returns a signed JWT token.
 */
router.post("/login", async (req: Request, res: Response) => {
  const { email, password } = req.body as { email?: string; password?: string };

  if (!email || !password) {
    res.status(400).json({
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Email and password are required",
      },
    });
    return;
  }

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    const valid = user && (await bcrypt.compare(password, user.passwordHash));

    if (!valid) {
      res.status(401).json({
        success: false,
        error: {
          code: "INVALID_CREDENTIALS",
          message: "Invalid email or password",
        },
      });
      return;
    }

    const token = jwt.sign({ userId: user!.id }, config.jwtSecret, {
      expiresIn: "30d",
    });
    res.json({ success: true, token });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({
      success: false,
      error: { code: "INTERNAL_ERROR", message: "Login failed" },
    });
  }
});

export default router;
