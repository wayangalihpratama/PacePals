import { PrismaClient } from "@prisma/client";

// Singleton — reuse the same PrismaClient across the whole process lifetime
const prisma = new PrismaClient();

export default prisma;
