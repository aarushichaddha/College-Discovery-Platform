import { successResponse, errorResponse } from "@/lib/api-helpers";
import prisma from "@/lib/prisma";

/**
 * GET /api/health
 *
 * Health check endpoint — verifies the API is running and the database is reachable.
 */
export async function GET() {
  try {
    await prisma.$queryRawUnsafe("SELECT 1");
    return successResponse({
      status: "healthy",
      timestamp: new Date().toISOString(),
      database: "connected",
    });
  } catch {
    return errorResponse("Database connection failed", 503);
  }
}
